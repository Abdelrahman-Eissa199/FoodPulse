renderLayout("dashboard");

const $country = document.getElementById("country");

function kpi(label, value, note = "") {
  return `<div class="card"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-note">${note}</div></div>`;
}

async function load() {
  const country = $country.value || undefined;
  const main = document.getElementById("main");
  await withLoading(main, async () => {
    const [summary, movers, trends, anomalies, latest] = await Promise.allSettled([
      api.summary(country), api.topMovers(country, 12, 6), api.trends(country),
      api.anomalies({ country, limit: 1 }), api.latestPrices(country),
    ]);
    renderKpis(summary.value, anomalies.value);
    if (movers.value) renderMovers(movers.value);
    if (trends.value) renderTrends(trends.value);
    else showError(document.getElementById("trendTable"), trends.reason);
    if (latest.value) renderLatest(latest.value);
  });
}

function renderKpis(s, a) {
  const el = document.getElementById("kpis");
  if (!s) { el.innerHTML = `<div class="card empty">${t("noData")}</div>`; return; }
  el.innerHTML = [
    kpi(t("kpiYoy"), deltaHtml(s.yoy_change_pct), `${fmtDate(s.latest_date)}`),
    kpi(t("kpiMom"), deltaHtml(s.mom_change_pct), `${fmtDate(s.latest_date)}`),
    kpi(t("kpiInflation"), s.latest_inflation != null && s.countries === 1 ? `${fmtNum(s.latest_inflation, 1)}%` : "—",
      s.countries === 1 ? fmtDate(s.latest_date) : t("allCountries")),
    kpi(t("kpiAnomalies"), a ? fmtNum(a.total_anomalies, 0) : "—",
      t("kpiCoverage", { c: s.commodities, m: s.markets })),
  ].join("");
}

function renderMovers(m) {
  const rows = m.all;
  drawChart("moversChart", {
    type: "bar",
    data: {
      labels: rows.map((r) => tn(r.commodity)),
      datasets: [{
        label: t("change"),
        data: rows.map((r) => r.change_pct),
        backgroundColor: rows.map((r) => (r.change_pct >= 0 ? COLORS.up : COLORS.down)),
        borderSkipped: false, barPercentage: 0.7,
      }],
    },
    options: {
      indexAxis: "y",
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => ` ${fmtPct(c.raw)}` } },
      },
      scales: {
        x: { reverse: Lang.isRTL, grid: { color: COLORS.grid }, ticks: { callback: (v) => fmtPct(v, 0) } },
        y: { position: Lang.isRTL ? "right" : "left", grid: { display: false } },
      },
    },
  });
}

function renderTrends(tr) {
  document.getElementById("trendCounts").innerHTML = ["up", "stable", "down"].map((k) => `
    <div class="card" style="padding:12px;text-align:center">
      <div class="kpi-value delta ${k}" style="font-size:22px">${fmtNum(tr.counts[k] || 0, 0)}</div>
      <div class="kpi-note">${trendBadge(k)}</div>
    </div>`).join("");
  const items = [...tr.items].sort((a, b) =>
    (a.trend === "up" ? 0 : a.trend === "down" ? 1 : 2) - (b.trend === "up" ? 0 : b.trend === "down" ? 1 : 2)
    || (b.confidence || 0) - (a.confidence || 0));
  document.getElementById("trendTable").innerHTML = `
    <thead><tr><th>${t("commodity")}</th><th>${t("market")}</th><th class="num">${t("price")}</th>
      <th>${t("nextTrend")}</th><th class="num">%</th></tr></thead>
    <tbody>${items.map((r) => `<tr>
      <td>${esc(tn(r.commodity))}</td><td>${esc(tn(r.market))}</td>
      <td class="num">${fmtNum(r.price)} <span class="card-sub">${esc(r.currency)}</span></td>
      <td>${trendBadge(r.trend)}</td>
      <td class="num">${r.confidence != null ? fmtNum(r.confidence * 100, 0) + "%" : "—"}</td></tr>`).join("")}</tbody>`;
}

function renderLatest(rows) {
  document.getElementById("latestTable").innerHTML = `
    <thead><tr><th>${t("commodity")}</th><th>${t("category")}</th><th class="num">${t("price")}</th>
      <th>${t("unit")}</th><th class="num">${t("change")}</th><th>${t("date")}</th></tr></thead>
    <tbody>${rows.map((r) => `<tr>
      <td><b>${esc(tn(r.commodity))}</b></td><td>${esc(tn(r.category))}</td>
      <td class="num">${fmtNum(r.price)} <span class="card-sub">${esc(r.currency)}</span></td>
      <td>${esc(tn(r.unit))}</td><td class="num">${deltaHtml(r.change_pct)}</td><td>${fmtDate(r.date)}</td></tr>`).join("")}</tbody>`;
}

(async () => {
  await setupCountrySelect($country);
  $country.addEventListener("change", load);
  load();
})();
