from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..services.analytics import records
from ..services.data import load_prices

router = APIRouter(prefix="/api/prices", tags=["Prices"])


@router.get("")
def price_series(
    commodity: str = Query(..., description="Commodity name, e.g. Rice"),
    market: str | None = Query(None, description="Market name. Omit to average all markets"),
    country: str | None = None,
    start: date | None = None,
    end: date | None = None,
    db: Session = Depends(get_db),
):
    """Historical monthly price series for one commodity."""
    df = load_prices(db, commodity=commodity, market=market, country=country, start=start, end=end,
                     with_context=False)
    if df.empty:
        raise HTTPException(404, "No prices found for these filters")
    series = (df.groupby("date", as_index=False)
                .agg(price=("price", "mean"), usd_price=("usd_price", "mean"), markets=("market", "nunique"))
                .sort_values("date"))
    series["change_pct"] = series["price"].pct_change() * 100
    first, last = series["price"].iloc[0], series["price"].iloc[-1]
    return {
        "commodity": commodity,
        "market": market,
        "country": country,
        "unit": df["unit"].iloc[0],
        "currency": df["currency"].iloc[0] if df["currency"].nunique() == 1 else "mixed",
        "stats": {
            "min": round(float(series["price"].min()), 2),
            "max": round(float(series["price"].max()), 2),
            "mean": round(float(series["price"].mean()), 2),
            "latest": round(float(last), 2),
            "total_change_pct": round(float(last / first * 100 - 100), 2),
        },
        "series": records(series),
    }


@router.get("/latest")
def latest_prices(country: str | None = None, market: str | None = None, db: Session = Depends(get_db)):
    """Latest price of every commodity (optionally filtered), with month-over-month change."""
    df = load_prices(db, country=country, market=market, with_context=False)
    if df.empty:
        raise HTTPException(404, "No prices found")
    g = df.groupby(["commodity", "category", "unit", "currency", "date"], as_index=False)["price"].mean()
    g = g.sort_values("date")
    g["prev"] = g.groupby(["commodity", "currency"])["price"].shift(1)
    last = g.groupby(["commodity", "currency"]).tail(1).copy()
    last["change_pct"] = (last["price"] / last["prev"] - 1) * 100
    return records(last.drop(columns="prev").sort_values(["category", "commodity"]))
