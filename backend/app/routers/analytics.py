from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..services import analytics
from ..services.data import load_prices

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


def _df(db, **filters):
    df = load_prices(db, **filters)
    if df.empty:
        raise HTTPException(404, "No data for these filters")
    return df


@router.get("/summary")
def summary(country: str | None = None, db: Session = Depends(get_db)):
    """KPIs for the dashboard."""
    return analytics.summary(_df(db, country=country))


@router.get("/top-movers")
def top_movers(country: str | None = None, months: int = Query(12, ge=1, le=60),
               limit: int = Query(5, ge=1, le=50), db: Session = Depends(get_db)):
    """Commodities with the biggest price increase / decrease over the last N months."""
    return analytics.top_movers(_df(db, country=country, with_context=False), months, limit)


@router.get("/volatility")
def volatility(country: str | None = None, commodity: str | None = None, db: Session = Depends(get_db)):
    """Markets ranked by price volatility (std of monthly % change)."""
    return analytics.volatility(_df(db, country=country, commodity=commodity, with_context=False))


@router.get("/correlation")
def correlation(country: str = Query(..., description="Correlation needs a single country"),
                commodity: str | None = None, db: Session = Depends(get_db)):
    """Correlation between food prices and inflation, exchange rate and weather."""
    return analytics.correlation(_df(db, country=country, commodity=commodity))


@router.get("/seasonality")
def seasonality(commodity: str, country: str | None = None, db: Session = Depends(get_db)):
    """Average deviation from the yearly mean, per calendar month."""
    return analytics.seasonality(_df(db, commodity=commodity, country=country, with_context=False))


@router.get("/compare-markets")
def compare_markets(commodity: str, country: str | None = None, db: Session = Depends(get_db)):
    """Price of one commodity across markets."""
    return analytics.compare_markets(_df(db, commodity=commodity, country=country, with_context=False))
