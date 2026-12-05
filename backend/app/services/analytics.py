"""Analytics computed from the price DataFrame (pandas)."""
from __future__ import annotations

import numpy as np
import pandas as pd


def _clean(v):
    if v is None:
        return None
    if isinstance(v, (float, np.floating)):
        return None if not np.isfinite(v) else round(float(v), 4)
    if isinstance(v, (np.integer,)):
        return int(v)
    if isinstance(v, pd.Timestamp):
        return v.strftime("%Y-%m-%d")
    return v


def records(df: pd.DataFrame) -> list[dict]:
    return [{k: _clean(v) for k, v in row.items()} for row in df.to_dict("records")]


def commodity_index(df: pd.DataFrame) -> pd.DataFrame:
    """Monthly mean price per commodity (across markets) + change vs first month."""
    return df.groupby(["commodity", "date"], as_index=False)["price"].mean()


def summary(df: pd.DataFrame) -> dict:
    latest = df["date"].max()
    prev = latest - pd.DateOffset(months=1)
    year_ago = latest - pd.DateOffset(months=12)
    idx = commodity_index(df).pivot(index="date", columns="commodity", values="price")

    def basket_change(ref) -> float | None:
        if ref not in idx.index:
            return None
        common = idx.loc[[ref, latest]].dropna(axis=1)
        if common.empty:
            return None
        return float((common.loc[latest] / common.loc[ref]).mean() * 100 - 100)

    return {
        "latest_date": latest.strftime("%Y-%m-%d"),
        "first_date": df["date"].min().strftime("%Y-%m-%d"),
        "observations": int(len(df)),
        "commodities": int(df["commodity"].nunique()),
        "markets": int(df["market"].nunique()),
        "countries": int(df["country"].nunique()),
        "mom_change_pct": _clean(basket_change(prev)),
        "yoy_change_pct": _clean(basket_change(year_ago)),
        "latest_inflation": _clean(df.loc[df["date"] == latest, "inflation_rate"].mean())
        if "inflation_rate" in df else None,
    }


def top_movers(df: pd.DataFrame, months: int = 12, limit: int = 5) -> dict:
    latest = df["date"].max()
    ref = latest - pd.DateOffset(months=months)
    idx = commodity_index(df)
    now = idx[idx["date"] == latest].set_index("commodity")["price"]
    then = idx[idx["date"] == ref].set_index("commodity")["price"]
    change = ((now / then - 1) * 100).dropna().sort_values(ascending=False)
    rows = pd.DataFrame({"commodity": change.index, "change_pct": change.values,
                         "price_now": now.reindex(change.index).values,
                         "price_then": then.reindex(change.index).values})
    return {
        "from": ref.strftime("%Y-%m-%d"), "to": latest.strftime("%Y-%m-%d"),
        "risers": records(rows.head(limit)),
        "fallers": records(rows.tail(limit).iloc[::-1]),
        "all": records(rows),
    }


def volatility(df: pd.DataFrame) -> list[dict]:
    df = df.sort_values("date").copy()
    df["ret"] = df.groupby(["market", "commodity"])["price"].pct_change()
    out = (df.groupby(["market", "country"])["ret"]
             .agg(volatility="std", avg_monthly_change="mean", observations="count")
             .reset_index())
    out["volatility"] *= 100
    out["avg_monthly_change"] *= 100
    return records(out.sort_values("volatility", ascending=False))


def correlation(df: pd.DataFrame) -> dict:
    """Correlation between monthly food price changes and economic/weather drivers."""
    cols = [c for c in ("inflation_rate", "exchange_rate", "avg_temp", "rainfall_mm") if c in df]
    monthly = df.groupby("date").agg(
        price=("price", "mean"), **{c: (c, "mean") for c in cols}
    ).sort_index()
    # use % changes for price and exchange rate (levels are trending), levels for the rest
    monthly["price_change"] = monthly["price"].pct_change() * 100
    if "exchange_rate" in monthly:
        monthly["exchange_rate_change"] = monthly["exchange_rate"].pct_change() * 100
    variables = ["price_change"] + [c for c in ("inflation_rate", "exchange_rate_change", "avg_temp", "rainfall_mm")
                                    if c in monthly]
    corr = monthly[variables].corr()
    return {
        "variables": variables,
        "matrix": [[_clean(v) for v in row] for row in corr.to_numpy()],
        "with_price": {v: _clean(corr.at["price_change", v]) for v in variables if v != "price_change"},
        "series": records(monthly.reset_index()[["date", "price"] + cols]),
    }


def seasonality(df: pd.DataFrame) -> list[dict]:
    d = df.copy()
    d["year"] = d["date"].dt.year
    d["month"] = d["date"].dt.month
    yearly = d.groupby(["commodity", "market", "year"])["price"].transform("mean")
    d["ratio"] = d["price"] / yearly * 100 - 100
    out = d.groupby("month")["ratio"].agg(["mean", "std"]).reset_index()
    out.columns = ["month", "avg_deviation_pct", "std"]
    return records(out)


def compare_markets(df: pd.DataFrame) -> dict:
    latest = df["date"].max()
    series = df.groupby(["market", "date"], as_index=False)["price"].mean()
    last = df[df["date"] == latest].groupby(["market", "country"], as_index=False)["price"].mean()
    return {
        "latest_date": latest.strftime("%Y-%m-%d"),
        "latest": records(last.sort_values("price", ascending=False)),
        "series": {m: records(g[["date", "price"]]) for m, g in series.groupby("market")},
    }
