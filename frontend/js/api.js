// Thin wrapper around the FastAPI backend.
// Frontend is served by the same server, so relative URLs work.
// To point at another server set: localStorage.setItem("fp-api", "http://host:8000")
const API_BASE = localStorage.getItem("fp-api") || "";

async function apiRequest(path, { method = "GET", params, body } = {}) {
  const url = new URL(API_BASE + path, location.origin);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    }
  }
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try { detail = (await res.json()).detail || detail; } catch (_) { /* not json */ }
    const err = new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
    err.status = res.status;
    throw err;
  }
  return res.json();
}

const api = {
  health: () => apiRequest("/api/health"),
  countries: () => apiRequest("/api/countries"),
  markets: (country) => apiRequest("/api/markets", { params: { country } }),
  commodities: (country, market) => apiRequest("/api/commodities", { params: { country, market } }),
  prices: (params) => apiRequest("/api/prices", { params }),
  latestPrices: (country) => apiRequest("/api/prices/latest", { params: { country } }),
  summary: (country) => apiRequest("/api/analytics/summary", { params: { country } }),
  topMovers: (country, months = 12, limit = 5) => apiRequest("/api/analytics/top-movers", { params: { country, months, limit } }),
  volatility: (country) => apiRequest("/api/analytics/volatility", { params: { country } }),
  correlation: (country, commodity) => apiRequest("/api/analytics/correlation", { params: { country, commodity } }),
  seasonality: (commodity, country) => apiRequest("/api/analytics/seasonality", { params: { commodity, country } }),
  compareMarkets: (commodity, country) => apiRequest("/api/analytics/compare-markets", { params: { commodity, country } }),
  forecast: (commodity, market, horizon) => apiRequest("/api/predict/price", { method: "POST", body: { commodity, market, horizon } }),
  trends: (country) => apiRequest("/api/trends", { params: { country } }),
  anomalies: (params) => apiRequest("/api/anomalies", { params }),
};
