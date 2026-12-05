renderLayout("prices");

const $ = (id) => document.getElementById(id);
const $country = $("country"), $commodity = $("commodity"), $market = $("market"), $from = $("from"), $to = $("to");
let lastData = null;

async function refreshOptions() {
  const country = $country.value || undefined;
  const [markets, commodities] = await Promise.all([api.markets(country), api.commodities(country)]);
  fillSelect($market, markets, { placeholder: t("allMarkets"), selected: Prefs.get("market") });
  fillSelect($commodity, commodities, { selected: Prefs.get("commodity", "Rice") });
}

async function load() {
  Prefs.set("commodity", $commodity.value);
  Prefs.set("market", $market.value);
  if (!$commodity.value) return;
  const params = {
    commodity: $commodity.value,
    market: $market.value || undefined,
    country: $market.value ? undefined : ($country.value || undefined),
    start: $from.value ? `${$from.value}-01` : undefined,
    end: $to.value ? `${$to.value}-01` : undefined,
  };
  try {
    lastData = await withLoading($("main"), () => api.prices(params));
    render(lastData);
  } catch (e) {
    $("stats").innerHTML = "";
    showError($("chartWrap"), e);
  }
}

function render(d) {
  const s = d.stats;
  const unit = `${d.currency} / ${tn(d.unit)}`;
  const tile = (label, v, note = unit) =>
    `<div class="card"><div class="kpi-label">${label}</div><div class="kpi-value">${v}</div><div class="kpi-note">${note}</div></div>`;
  $("stats").innerHTML = [
    tile(t("latest"), fmtNum(s.latest)),
    tile(t("mean"), fmtNum(s.mean)),
    tile(`${t("min")} / ${t("max")}`, `${fmtNum(s.min)} – ${fmtNum(s.max)}`),
    tile(t("totalChange"), deltaHtml(s.total_change_pct), `${fmtDate(d.series[0].date)} → ${fmtDate(d.series.at(-1).date)}`),
  ].join("");

  const where = d.market ? tn(d.market) : (d.country ? `${tn(d.country)} · ${t("allMarkets")}` : t("allMarkets"));
  $("chartTitle").textContent = `${tn(d.commodity)} · ${where}`;
  $("chartSub").textContent = `${t("priceHistory")} (${unit})`;

  $("chartWrap").innerHTML = '<canvas id="priceChart"></canvas>';
  drawChart("priceChart", {
    type: "line",
    data: {
      labels: d.series.map((p) => fmtDate(p.date)),
      datasets: [{
        label: tn(d.commodity), data: d.series.map((p) => p.price),
        borderColor: COLORS.series[0], backgroundColor: "rgba(37,125,224,.08)", fill: true,
      }],
    },
    options: {
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmtNum(c.raw)} ${d.currency}` } } },
      scales: { x: timeScale(), y: valueScale() },
    },
  });

  const changes = d.series.slice(1);
  drawChart("changeChart", {
    type: "bar",
    data: {
      labels: changes.map((p) => fmtDate(p.date)),
      datasets: [{
        label: t("monthlyChange"), data: changes.map((p) => p.change_pct),
        backgroundColor: changes.map((p) => (p.change_pct >= 0 ? COLORS.up : COLORS.down)), borderRadius: 2,
      }],
    },
    options: {
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmtPct(c.raw)}` } } },
      scales: { x: timeScale(), y: valueScale({ ticks: { callback: (v) => fmtPct(v, 0) } }) },
    },
  });

  $("priceTable").innerHTML = `
    <thead><tr><th>${t("date")}</th><th class="num">${t("price")}</th><th class="num">${t("change")}</th></tr></thead>
    <tbody>${[...d.series].reverse().map((p) => `<tr><td>${fmtDate(p.date)}</td>
      <td class="num">${fmtNum(p.price)}</td><td class="num">${deltaHtml(p.change_pct)}</td></tr>`).join("")}</tbody>`;
}

$("toggleTable").onclick = () => {
  const showTable = $("tableWrap").hidden;
  $("tableWrap").hidden = !showTable;
  $("chartWrap").hidden = showTable;
  $("toggleTable").textContent = t(showTable ? "showChart" : "showTable");
};

(async () => {
  await setupCountrySelect($country);
  await refreshOptions();
  $country.addEventListener("change", async () => { Prefs.set("market", ""); await refreshOptions(); load(); });
  [$commodity, $market, $from, $to].forEach((el) => el.addEventListener("change", load));
  load();
})();
