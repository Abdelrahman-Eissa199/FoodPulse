from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database import get_db
from ..ml.features import add_series_features
from ..ml.registry import registry
from ..services.analytics import records
from ..services.data import load_prices
from ..services.forecasting import forecast, latest_trends

router = APIRouter(prefix="/api", tags=["Predictions"])


class ForecastRequest(BaseModel):
    commodity: str = Field(examples=["Rice"])
    market: str = Field(examples=["Cairo"])
    horizon: int = Field(3, ge=1, le=12, description="Months ahead")


class TrendRequest(BaseModel):
    commodity: str = Field(examples=["Rice"])
    market: str = Field(examples=["Cairo"])


def _series(db: Session, commodity: str, market: str):
    df = load_prices(db, commodity=commodity, market=market)
    if len(df) < 4:
        raise HTTPException(404, "Not enough history for this commodity and market (need 4+ months)")
    return df.sort_values("date")


def _model_error(exc: Exception):
    raise HTTPException(503, f"Model unavailable: {exc}")


@router.post("/predict/price")
def predict_price(req: ForecastRequest, db: Session = Depends(get_db)):
    """Forecast the price for the next `horizon` months (computed in real time)."""
    hist = _series(db, req.commodity, req.market)
    try:
        points = forecast(hist, req.horizon)
        feats = add_series_features(hist.copy()).iloc[[-1]]
        labels, probs = registry.predict_trend(feats)
    except (RuntimeError, ValueError) as exc:
        _model_error(exc)
    last = hist.iloc[-1]
    return {
        "commodity": req.commodity,
        "market": req.market,
        "country": last["country"],
        "currency": last["currency"],
        "unit": last["unit"],
        "last_date": last["date"].strftime("%Y-%m-%d"),
        "last_price": round(float(last["price"]), 2),
        "forecast": points,
        "expected_change_pct": round((points[-1]["price"] / float(last["price"]) - 1) * 100, 2),
        "trend": {"label": labels[0], "probabilities": probs[0] if probs else None},
        "history": records(hist[["date", "price"]].tail(36)),
        "model_version": registry.meta.get("version"),
    }


@router.post("/predict/trend")
def predict_trend(req: TrendRequest, db: Session = Depends(get_db)):
    """Classify next month's direction: up / stable / down."""
    hist = _series(db, req.commodity, req.market)
    try:
        feats = add_series_features(hist.copy()).iloc[[-1]]
        labels, probs = registry.predict_trend(feats)
    except (RuntimeError, ValueError) as exc:
        _model_error(exc)
    return {"commodity": req.commodity, "market": req.market,
            "last_date": hist["date"].iloc[-1].strftime("%Y-%m-%d"),
            "trend": labels[0], "probabilities": probs[0] if probs else None}


@router.get("/trends")
def trends(country: str | None = None, market: str | None = None, db: Session = Depends(get_db)):
    """Predicted direction for every commodity x market (latest month)."""
    df = load_prices(db, country=country, market=market)
    if df.empty:
        raise HTTPException(404, "No data")
    try:
        out = latest_trends(df)
    except (RuntimeError, ValueError) as exc:
        _model_error(exc)
    cols = ["commodity", "market", "country", "date", "price", "currency", "pct_change_1", "trend"]
    if "confidence" in out:
        cols.append("confidence")
    out = out[cols].assign(pct_change_1=out["pct_change_1"] * 100)
    counts = out["trend"].value_counts().to_dict()
    return {"counts": {k: int(v) for k, v in counts.items()}, "items": records(out)}


@router.get("/anomalies")
def anomalies(country: str | None = None, commodity: str | None = None, market: str | None = None,
              limit: int = Query(50, ge=1, le=500), include_series: bool = False,
              db: Session = Depends(get_db)):
    """Unusual / sudden price changes detected by the anomaly model."""
    df = load_prices(db, country=country, commodity=commodity, market=market, with_context=False)
    if df.empty:
        raise HTTPException(404, "No data")
    feats = add_series_features(df).dropna(subset=["price_lag_1"])
    try:
        flags, scores = registry.detect_anomalies(feats)
    except (RuntimeError, ValueError) as exc:
        _model_error(exc)
    feats = feats.assign(is_anomaly=flags, score=scores, change_pct=feats["pct_change_1"] * 100)
    cols = ["date", "commodity", "market", "country", "price", "price_lag_1", "change_pct", "score"]
    found = feats[feats["is_anomaly"]].sort_values("score", ascending=False)
    result = {
        "total_checked": int(len(feats)),
        "total_anomalies": int(len(found)),
        "items": records(found[cols].head(limit)),
    }
    if include_series and commodity and market:
        result["series"] = records(feats[["date", "price", "is_anomaly", "score"]].sort_values("date"))
    return result
