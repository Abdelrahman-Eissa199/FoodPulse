renderLayout("insights");

const $ = (id) => document.getElementById(id);
const $country = $("country"), $commodity = $("commodity");

async function refreshCommodities() {
  const list = await api.commodities($country.value);
  fillSelect($commodity, list, { selected: Prefs.get("commodity", "Tomatoes") });
}

async function load() {
  const country = $country.value, commodity = $commodity.value;
  Prefs.set("commodity", commodity);
  await withLoading($("main"), async () => {
    const [corr, season, markets, vol] = await Promise.allSettled([
      api.correlation(country, commodity), api.seasonality(commodity, country),
      api.compareMarkets(commodity, country), api.volatility(country),
    ]);
    corr.value ? renderCorrelation(corr.value) : showError($("corrTable"), corr.reason);
    if (season.value) renderSeasonality(season.value);
    if (markets.value) renderMarkets(markets.value);
    if (vol.value) renderVolatility(vol.value);
  });
}

// diverging blue <-> red with neutral gray midpoint
function corrColor(v) {
  if (v == null) return "#f4f5f7";
  const a = Math.min(Math.abs(v), 1);
  const [r, g, b] = v >= 0 ? [220, 60, 61] : [37, 125, 224];
  return `rgba(${r},${g},${b},${0.08 + a * 0.8})`;
}
function corrWord(v) {
  if (v >= 0.6) return t("corrStrongPos");
  if (v >= 0.2) return t("corrPos");
  if (v <= -0.6) return t("corrStrongNeg");
  if (v <= -0.2) return t("corrNeg");
  return t("corrWeak");
}

function renderCorrelation(c) {
  const vars = c.variables;
  $("corrTable").innerHTML = `
    <thead><tr><th></th>${vars.map((v) => `<th style="text-align:center">${t(v)}</th>`).join("")}</tr></thead>
    <tbody>${c.matrix.map((row, i) => `<tr><th>${t(vars[i])}</th>${row.map((v, j) =>
      `<td style="background:${corrColor(v)};color:${Math.abs(v) > 0.55 ? "#fff" : COLORS.text}"
           title="${t(vars[i])} × ${esc(t(vars[j]))}">${fmtNum(v, 2)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  $("corrNotes").innerHTML = Object.entries(c.with_price).map(([k, v]) =>
    `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--grid)">
      <span>${t("price_change")} ↔ ${t(k)}</span><b>${fmtNum(v, 2)} · ${corrWord(v)}</b></div>`).join("");
}

function renderSeasonality(rows) {
  const months = t("months");
  drawChart("seasonChart", {
    type: "bar",
    data: {
      labels: rows.map((r) => months[r.month - 1]),
      datasets: [{ label: t("seasonality"), data: rows.map((r) => r.avg_deviation_pct),
        backgroundColor: rows.map((r) => (r.avg_deviation_pct >= 0 ? COLORS.up : COLORS.down)) }],
    },
    options: {
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmtPct(c.raw)}` } } },
      scales: { x: timeScale(), y: valueScale({ ticks: { callback: (v) => fmtPct(v, 0) } }) },
    },
  });
}

function renderMarkets(m) {
  const names = Object.keys(m.series).sort();
  const dates = [...new Set(names.flatMap((n) => m.series[n].map((p) => p.date)))].sort();
  drawChart("marketsChart", {
    type: "line",
    data: {
      labels: dates.map((d) => fmtDate(d)),
      datasets: names.slice(0, 8).map((n, i) => {
        const map = Object.fromEntries(m.series[n].map((p) => [p.date, p.price]));
        return { label: tn(n), data: dates.map((d) => map[d] ?? null), borderColor: COLORS.series[i],
          backgroundColor: COLORS.series[i], spanGaps: true };
      }),
    },
    options: {
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmtNum(c.raw)}` } } },
      scales: { x: timeScale(), y: valueScale() },
    },
  });
}

function renderVolatility(rows) {
  const top = rows.slice(0, 10);
  drawChart("volChart", {
    type: "bar",
    data: {
      labels: top.map((r) => tn(r.market)),
      datasets: [{ label: t("volatility"), data: top.map((r) => r.volatility), backgroundColor: COLORS.series[0], barPercentage: 0.6 }],
    },
    options: {
      indexAxis: "y",
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmtNum(c.raw, 1)}%` } } },
      scales: {
        x: { reverse: Lang.isRTL, grid: { color: COLORS.grid }, ticks: { callback: (v) => `${fmtNum(v, 0)}%` } },
        y: { position: Lang.isRTL ? "right" : "left", grid: { display: false } },
      },
    },
  });
}

(async () => {
  await setupCountrySelect($country, { allowAll: false });
  await refreshCommodities();
  $country.addEventListener("change", async () => { await refreshCommodities(); load(); });
  $commodity.addEventListener("change", load);
  load();
})();
