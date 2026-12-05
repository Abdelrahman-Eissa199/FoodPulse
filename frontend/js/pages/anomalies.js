renderLayout("anomalies");

const $ = (id) => document.getElementById(id);
const $country = $("country"), $commodity = $("commodity");
let items = [];

async function refreshCommodities() {
  const list = await api.commodities($country.value || undefined);
  fillSelect($commodity, list, { placeholder: "—", selected: "" });
}

async function load() {
  try {
    const d = await withLoading($("main"), () =>
      api.anomalies({ country: $country.value || undefined, commodity: $commodity.value || undefined, limit: 200 }));
    items = d.items;
    renderKpis(d);
    renderTable();
    if (items.length) select(0);
    else {
      $("chartTitle").textContent = t("noData");
      $("chartSub").textContent = "";
      if (charts.seriesChart) charts.seriesChart.destroy();
    }
  } catch (e) {
    showError($("anomalyTable"), e);
  }
}

function renderKpis(d) {
  const series = new Set(d.items.map((r) => `${r.commodity}|${r.market}`)).size;
  const tile = (label, v) => `<div class="card"><div class="kpi-label">${label}</div><div class="kpi-value">${v}</div></div>`;
  $("kpis").innerHTML = [
    tile(t("checked"), fmtNum(d.total_checked, 0)),
    tile(t("found"), `<span class="delta up">${fmtNum(d.total_anomalies, 0)}</span>`),
    tile(t("rate"), `${fmtNum((d.total_anomalies / Math.max(d.total_checked, 1)) * 100, 2)}%`),
    tile(t("seriesWithAnomalies"), fmtNum(series, 0)),
  ].join("");
}

function renderTable() {
  $("anomalyTable").innerHTML = items.length ? `
    <thead><tr><th>${t("date")}</th><th>${t("commodity")}</th><th>${t("market")}</th><th>${t("country")}</th>
      <th class="num">${t("prevPrice")}</th><th class="num">${t("price")}</th><th class="num">${t("change")}</th>
      <th class="num">${t("score")}</th></tr></thead>
    <tbody>${items.map((r, i) => `<tr class="clickable" data-i="${i}">
      <td>${fmtDate(r.date)}</td><td><b>${esc(tn(r.commodity))}</b></td><td>${esc(tn(r.market))}</td>
      <td>${esc(tn(r.country))}</td><td class="num">${fmtNum(r.price_lag_1)}</td><td class="num">${fmtNum(r.price)}</td>
      <td class="num">${deltaHtml(r.change_pct)}</td><td class="num">${fmtNum(r.score, 3)}</td></tr>`).join("")}</tbody>`
    : `<tbody><tr><td class="empty">${t("noData")}</td></tr></tbody>`;
  $("anomalyTable").querySelectorAll("tr.clickable").forEach((tr) => {
    tr.onclick = () => select(Number(tr.dataset.i));
  });
}

async function select(i) {
  const r = items[i];
  $("anomalyTable").querySelectorAll("tr.clickable").forEach((tr) => tr.classList.toggle("selected", Number(tr.dataset.i) === i));
  $("chartTitle").textContent = `${tn(r.commodity)} · ${tn(r.market)}`;
  $("chartSub").textContent = `${t("anomaly")}: ${fmtDate(r.date)} (${fmtPct(r.change_pct)})`;
  const d = await api.anomalies({ commodity: r.commodity, market: r.market, include_series: true, limit: 1 });
  const s = d.series;
  drawChart("seriesChart", {
    type: "line",
    data: {
      labels: s.map((p) => fmtDate(p.date)),
      datasets: [
        { label: t("price"), data: s.map((p) => p.price), borderColor: COLORS.series[0], order: 2 },
        { label: t("anomaly"), data: s.map((p) => (p.is_anomaly ? p.price : null)), showLine: false,
          pointRadius: s.map((p) => (p.date === r.date ? 9 : 6)), pointHoverRadius: 10,
          pointBackgroundColor: COLORS.up, pointBorderColor: "#fff", pointBorderWidth: 2, order: 1 },
      ],
    },
    options: {
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { filter: (c) => c.raw != null, callbacks: { label: (c) => ` ${c.dataset.label}: ${fmtNum(c.raw)}` } },
      },
      scales: { x: timeScale(), y: valueScale() },
    },
  });
}

(async () => {
  await setupCountrySelect($country);
  await refreshCommodities();
  $country.addEventListener("change", async () => { await refreshCommodities(); load(); });
  $commodity.addEventListener("change", load);
  load();
})();
