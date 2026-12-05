from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..ml.registry import registry
from ..models import Category, Commodity, Country, Market, Price

router = APIRouter(prefix="/api", tags=["Metadata"])


@router.get("/health")
def health(db: Session = Depends(get_db)):
    return {
        "status": "ok",
        "database": db.get_bind().dialect.name,
        "prices": db.scalar(select(func.count(Price.id))),
        "models": registry.status(),
    }


@router.get("/countries")
def countries(db: Session = Depends(get_db)):
    rows = db.execute(select(Country.id, Country.name, Country.iso3, Country.currency).order_by(Country.name))
    return [dict(r._mapping) for r in rows]


@router.get("/markets")
def markets(country: str | None = None, db: Session = Depends(get_db)):
    stmt = (select(Market.id, Market.name, Market.admin1, Market.latitude, Market.longitude,
                   Country.name.label("country"), Country.currency)
            .join(Country).order_by(Country.name, Market.name))
    if country:
        stmt = stmt.where(Country.name == country)
    return [dict(r._mapping) for r in db.execute(stmt)]


@router.get("/commodities")
def commodities(country: str | None = None, market: str | None = None, db: Session = Depends(get_db)):
    stmt = (select(Commodity.id, Commodity.name, Commodity.unit, Category.name.label("category"))
            .outerjoin(Category).order_by(Category.name, Commodity.name))
    if country or market:
        sub = select(Price.commodity_id).join(Market).join(Country)
        if country:
            sub = sub.where(Country.name == country)
        if market:
            sub = sub.where(Market.name == market)
        stmt = stmt.where(Commodity.id.in_(sub.distinct()))
    return [dict(r._mapping) for r in db.execute(stmt)]


@router.get("/models/status", tags=["Models"])
def models_status():
    return registry.status()


@router.post("/models/reload", tags=["Models"])
def models_reload():
    """Reload models from ml_models/ after Person 3 drops new files."""
    registry.load(settings.models_dir)
    return registry.status()
