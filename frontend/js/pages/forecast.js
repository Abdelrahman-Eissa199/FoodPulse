renderLayout("forecast");

const $ = (id) => document.getElementById(id);
const $country = $("country"), $market = $("market"), $commodity = $("commodity"), $horizon = $("horizon");

async function refreshMarkets() {
  const markets = await api.markets($country.value || undefined);
  fillSelect($market, markets, { selected: Prefs.get("market") });
  await refreshCommodities();
}
async function refreshCommodities() {
  const list = await api.commodities(undefined, $market.value);
  fillSelect($commodity, list, { selected: Prefs.get("commodity", "Rice") });
}

async function run() {
  if (!$market.value || !$commodity.value) return;
  Prefs.set("market", $market.value);
  Prefs.set("commodity", $commodity.value);
  try {
    const d = await withLoading($("main"), () => api.forecast($commodity.value, $market.value, Number($horizon.value)));
    render(d);
  } catch (e) {
    $("tiles").innerHTML = "";
    showError($("tiles"), e);
  }
}

function probBar(probs) {
  if (!probs) return "";
  const order = ["down", "stable", "up"];
  return `<div class="prob-bar">${order.map((k) =>
    `<span title="${t(k)} ${fmtNum((probs[k] || 0) * 100, 0)}%" style="width:${(probs[k] || 0) * 100}%;background:${COLORS[k]}"></span>`).join("")}</div>
    <div class="legend">${order.map((k) =>
      `<span><i style="background:${COLORS[k]}"></i>${t(k)} ${fmtNum((probs[k] || 0) * 100, 0)}%</span>`).join("")}</div>`;
}

function render(d) {
  const last = d.forecast.at(-1);
  const unit = `${d.currency} / ${tn(d.unit)}`;
  const tile = (label, v, note) =>
    `<div class="card"><div class="kpi-label">${label}</div><div class="kpi-value">${v}</div><div class="kpi-note">${note}</div></div>`;
  $("tiles").innerHTML = [
    tile(t("lastPrice"), fmtNum(d.last_price), `${unit} · ${fmtDate(d.last_date)}`),
    tile(t("predictedPrice"), fmtNum(last.price), `${t("in")} ${fmtDate(last.date)} · ${fmtNum(last.lower)} – ${fmtNum(last.upper)}`),
    tile(t("expectedChange"), deltaHtml(d.expected_change_pct), `${$horizon.value} ${t("horizon")}`),
    `<div class="card"><div class="kpi-label">${t("nextTrend")}</div>
      <div style="margin-top:6px">${trendBadge(d.trend.label)}</div>${probBar(d.trend.probabilities)}</div>`,
  ].join("");

  $("chartTitle").textContent = `${tn(d.commodity)} · ${tn(d.market)}`;
  $("chartSub").textContent = `${unit} · ${t("modelVersion")}: ${d.model_version || "—"}`;

  // history + forecast on one time axis; forecast starts at the last real point so the lines connect
  const labels = [...d.history.map((p) => p.date), ...d.forecast.map((p) => p.date)];
  const n = d.history.length;
  const pad = (arr, before) => [...Array(before).fill(null), ...arr];
  const lastHist = d.history.at(-1).price;
  drawChart("forecastChart", {
    type: "line",
    data: {
      labels: labels.map((x) => fmtDate(x)),
      datasets: [
        { label: t("history"), data: d.history.map((p) => p.price), borderColor: COLORS.series[0] },
        { label: t("forecastLine"), data: pad([lastHist, ...d.forecast.map((p) => p.price)], n - 1),
          borderColor: COLORS.series[1], borderDash: [6, 4], pointRadius: 3, pointBackgroundColor: COLORS.series[1] },
        { label: t("band"), data: pad([lastHist, ...d.forecast.map((p) => p.upper)], n - 1),
          borderColor: "transparent", backgroundColor: "rgba(244,114,48,.14)", fill: "+1", pointRadius: 0 },
        { label: "lower", data: pad([lastHist, ...d.forecast.map((p) => p.lower)], n - 1),
          borderColor: "transparent", pointRadius: 0, fill: false },
      ],
    },
    options: {
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { filter: (item) => item.text !== "lower" } },
        tooltip: {
          filter: (item) => item.dataset.label !== "lower" && item.raw != null,
          callbacks: {
            label: (c) => c.dataset.label === t("band")
              ? ` ${t("band")}: ${fmtNum(d.forecast[c.dataIndex - n]?.lower)} – ${fmtNum(c.raw)}`
              : ` ${c.dataset.label}: ${fmtNum(c.raw)}`,
          },
        },
      },
      scales: { x: timeScale(), y: valueScale() },
    },
  });

  $("forecastTable").innerHTML = `
    <thead><tr><th>${t("date")}</th><th class="num">${t("predictedPrice")}</th><th class="num">${t("band")}</th>
      <th class="num">${t("change")}</th></tr></thead>
    <tbody>${d.forecast.map((p) => `<tr><td>${fmtDate(p.date)}</td><td class="num"><b>${fmtNum(p.price)}</b></td>
      <td class="num">${fmtNum(p.lower)} – ${fmtNum(p.upper)}</td>
      <td class="num">${deltaHtml((p.price / d.last_price - 1) * 100)}</td></tr>`).join("")}</tbody>`;
}

(async () => {
  await setupCountrySelect($country, { allowAll: false });
  await refreshMarkets();
  $country.addEventListener("change", async () => { await refreshMarkets(); run(); });
  $market.addEventListener("change", async () => { await refreshCommodities(); run(); });
  $commodity.addEventListener("change", run);
  $horizon.addEventListener("change", run);
  $("run").onclick = run;
  run();
})();
