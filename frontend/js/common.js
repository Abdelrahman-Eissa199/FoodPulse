// Shared layout, formatting helpers and chart defaults.
const ICONS = {
  dashboard: '<path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>',
  prices: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  forecast: '<path d="M3 20h18M5 16l4-5 4 3 6-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 2"/>',
  anomalies: '<path d="M12 2L1 21h22L12 2zm0 6l1 7h-2l1-7zm0 9a1.2 1.2 0 110 2.4A1.2 1.2 0 0112 17z"/>',
  insights: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
const PAGES = [
  ["dashboard", "index.html", "navDashboard"],
  ["prices", "prices.html", "navPrices"],
  ["forecast", "forecast.html", "navForecast"],
  ["anomalies", "anomalies.html", "navAnomalies"],
  ["insights", "insights.html", "navInsights"],
];
const COLORS = {
  series: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"],
  up: "#dc3c3d", down: "#0aac23", stable: "#8a8f98",
  text: "#191919", text2: "#666666", grid: "#eef0f3", surface: "#ffffff",
};

function renderLayout(active) {
  const app = document.getElementById("app");
  const main = document.getElementById("main");
  const sidebar = document.createElement("aside");
  sidebar.className = "sidebar";
  sidebar.innerHTML = `
    <div class="brand">
      <div class="brand-logo">F</div>
      <div><div class="brand-name">FoodPulse</div><div class="brand-sub">${t("appSub")}</div></div>
    </div>
    ${PAGES.map(([key, href, label]) => `
      <a class="nav-link ${key === active ? "active" : ""}" href="${href}">
        <svg viewBox="0 0 24 24" fill="currentColor">${ICONS[key]}</svg>${t(label)}
      </a>`).join("")}
    <div class="sidebar-footer">
      <button class="lang-btn" id="langBtn">${t("switchLang")}</button>
      <div class="api-status"><span class="dot" id="apiDot"></span><span id="apiText">…</span></div>
      <a class="api-status" href="/docs" target="_blank">API docs ↗</a>
    </div>`;
  app.insertBefore(sidebar, main);
  document.getElementById("langBtn").onclick = () => Lang.set(Lang.isRTL ? "en" : "ar");
  applyI18n();
  api.health()
    .then((h) => {
      document.getElementById("apiDot").className = "dot ok";
      document.getElementById("apiText").textContent = `${t("apiOk")} · ${h.database}`;
      const note = document.getElementById("sampleNote");
      if (note && String(h.models?.version || "").includes("placeholder")) note.hidden = false;
    })
    .catch(() => {
      document.getElementById("apiDot").className = "dot err";
      document.getElementById("apiText").textContent = t("apiErr");
    });
  setupChartDefaults();
}

// ---------- formatting ----------
function fmtNum(v, digits = 2) {
  if (v == null || Number.isNaN(v)) return "—";
  return new Intl.NumberFormat(Lang.locale(), { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(v);
}
function fmtPct(v, digits = 1) {
  if (v == null || Number.isNaN(v)) return "—";
  // LRM marks keep "+12%" in the right order inside right-to-left text
  return `‎${v > 0 ? "+" : ""}${fmtNum(v, digits)}%‎`;
}
function fmtDate(iso, withDay = false) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return new Intl.DateTimeFormat(Lang.locale(), withDay
    ? { year: "numeric", month: "short", day: "numeric" }
    : { year: "numeric", month: "short" }).format(d);
}
function direction(v, threshold = 0.5) {
  if (v == null) return "stable";
  return v > threshold ? "up" : v < -threshold ? "down" : "stable";
}
function deltaHtml(v, digits = 1) {
  const dir = direction(v);
  const arrow = dir === "up" ? "▲" : dir === "down" ? "▼" : "●";
  return `<span class="delta ${dir}">${arrow} ${fmtPct(v, digits)}</span>`;
}
function trendBadge(label) {
  const arrow = label === "up" ? "▲" : label === "down" ? "▼" : "●";
  return `<span class="badge ${label}">${arrow} ${t(label)}</span>`;
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------- form helpers ----------
function fillSelect(sel, items, { value = "name", label = (i) => tn(i.name), placeholder, selected } = {}) {
  const prev = selected ?? sel.value;
  sel.innerHTML = (placeholder ? `<option value="">${esc(placeholder)}</option>` : "") +
    items.map((i) => `<option value="${esc(i[value])}">${esc(label(i))}</option>`).join("");
  if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
}
// Remember filter choices across pages
const Prefs = {
  get(k, d = "") { return localStorage.getItem("fp-" + k) ?? d; },
  set(k, v) { localStorage.setItem("fp-" + k, v ?? ""); },
};

function showError(el, err) {
  el.innerHTML = `<div class="error-box">${t("error")}: ${esc(err.message || err)}</div>`;
}
async function withLoading(el, fn) {
  el.classList.add("loading");
  try { return await fn(); } finally { el.classList.remove("loading"); }
}

// ---------- charts ----------
function setupChartDefaults() {
  if (!window.Chart) return;
  Chart.defaults.font.family = getComputedStyle(document.documentElement).fontFamily;
  Chart.defaults.color = COLORS.text2;
  Chart.defaults.borderColor = COLORS.grid;
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.plugins.legend.rtl = Lang.isRTL;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.boxWidth = 8;
  Chart.defaults.plugins.tooltip.rtl = Lang.isRTL;
  Chart.defaults.plugins.tooltip.backgroundColor = "#0f1b2d";
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.elements.line.borderWidth = 2;
  Chart.defaults.elements.line.tension = 0.25;
  Chart.defaults.elements.point.radius = 0;
  Chart.defaults.elements.point.hoverRadius = 5;
  Chart.defaults.elements.bar.borderRadius = 4;
}
const charts = {};
function drawChart(id, config) {
  if (charts[id]) charts[id].destroy();
  const canvas = document.getElementById(id);
  charts[id] = new Chart(canvas, config);
  return charts[id];
}
// x axis reversed in RTL so time reads right-to-left like the text
function timeScale(extra = {}) {
  return { reverse: Lang.isRTL, grid: { display: false }, ticks: { maxTicksLimit: 8, autoSkip: true }, ...extra };
}
function valueScale(extra = {}) {
  return { position: Lang.isRTL ? "right" : "left", grid: { color: COLORS.grid }, border: { display: false },
    ticks: { callback: (v) => fmtNum(v) }, ...extra };
}

// Country selector shared by every page. Remembers the last choice.
async function setupCountrySelect(sel, { allowAll = true } = {}) {
  const list = await api.countries();
  fillSelect(sel, list, { placeholder: allowAll ? t("allCountries") : undefined });
  const saved = Prefs.get("country", allowAll ? "" : list[0]?.name);
  if ([...sel.options].some((o) => o.value === saved)) sel.value = saved;
  else if (!allowAll && list.length) sel.value = list[0].name;
  sel.addEventListener("change", () => Prefs.set("country", sel.value));
  return list;
}
