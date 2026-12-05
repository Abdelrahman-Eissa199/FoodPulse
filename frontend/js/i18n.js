// Arabic / English translations. Language is saved in localStorage.
const I18N = {
  en: {
    appSub: "Food market intelligence",
    navDashboard: "Dashboard", navPrices: "Price Explorer", navForecast: "Forecast",
    navAnomalies: "Anomalies", navInsights: "Insights",
    switchLang: "العربية", apiOk: "API connected", apiErr: "API offline",
    country: "Country", allCountries: "All countries", commodity: "Commodity", market: "Market",
    allMarkets: "All markets (average)", from: "From", to: "To", apply: "Apply", horizon: "Months ahead",
    predict: "Predict", showTable: "Show table", showChart: "Show chart",
    loading: "Loading…", noData: "No data for these filters.", error: "Something went wrong",
    sampleNote: "Demo running on sample data until the team's final dataset and models are ready.",
    // dashboard
    dashTitle: "Market overview", dashSub: "Latest food price movements and model signals",
    kpiYoy: "Food basket, 12 months", kpiMom: "Food basket, last month", kpiInflation: "Inflation (YoY)",
    kpiAnomalies: "Anomalies detected", kpiLatest: "Latest data", kpiCoverage: "{c} commodities · {m} markets",
    topMovers: "Biggest price changes", topMoversSub: "Change over the last 12 months",
    trendSignals: "Next-month trend signals", trendSignalsSub: "Model prediction for every commodity × market",
    latestPrices: "Latest prices", price: "Price", change: "Change", category: "Category", unit: "Unit",
    up: "Up", down: "Down", stable: "Stable", date: "Date",
    // prices
    pricesTitle: "Price explorer", pricesSub: "Historical prices by commodity and market",
    min: "Minimum", max: "Maximum", mean: "Average", latest: "Latest", totalChange: "Total change",
    priceHistory: "Price history", monthlyChange: "Monthly change %",
    // forecast
    forecastTitle: "Price forecast", forecastSub: "Machine-learning forecast computed in real time",
    lastPrice: "Last price", predictedPrice: "Predicted price", expectedChange: "Expected change",
    nextTrend: "Next month trend", history: "History", forecastLine: "Forecast", band: "Uncertainty range",
    probabilities: "Probabilities", modelVersion: "Model version", in: "in",
    // anomalies
    anomaliesTitle: "Anomaly detection", anomaliesSub: "Sudden or unusual price changes",
    anomalyList: "Detected anomalies", anomalyListSub: "Click a row to see it on the chart",
    score: "Score", prevPrice: "Previous", anomaly: "Anomaly", checked: "Observations checked",
    found: "Anomalies found", seriesWithAnomalies: "Series with anomalies", rate: "Anomaly rate",
    // insights
    insightsTitle: "Insights", insightsSub: "What drives food prices?",
    correlation: "Correlation with drivers", correlationSub: "Pearson correlation of monthly values (−1 to +1)",
    seasonality: "Seasonality", seasonalitySub: "Average deviation from the yearly mean by month",
    compareMarkets: "Market comparison", compareMarketsSub: "Same commodity across markets",
    volatility: "Most volatile markets", volatilitySub: "Std. dev. of monthly price change (%)",
    price_change: "Price change %", inflation_rate: "Inflation", exchange_rate_change: "Exchange rate change %",
    avg_temp: "Temperature", rainfall_mm: "Rainfall",
    corrStrongPos: "strong positive", corrPos: "positive", corrWeak: "weak", corrNeg: "negative", corrStrongNeg: "strong negative",
    months: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  },
  ar: {
    appSub: "ذكاء سوق الغذاء",
    navDashboard: "لوحة التحكم", navPrices: "مستكشف الأسعار", navForecast: "التنبؤ",
    navAnomalies: "التغيرات غير الطبيعية", navInsights: "التحليلات",
    switchLang: "English", apiOk: "الخادم متصل", apiErr: "الخادم غير متصل",
    country: "الدولة", allCountries: "كل الدول", commodity: "السلعة", market: "السوق",
    allMarkets: "كل الأسواق (متوسط)", from: "من", to: "إلى", apply: "تطبيق", horizon: "عدد الشهور",
    predict: "تنبؤ", showTable: "عرض كجدول", showChart: "عرض كرسم",
    loading: "جارِ التحميل…", noData: "لا توجد بيانات لهذه الاختيارات.", error: "حدث خطأ",
    sampleNote: "العرض يعمل على بيانات تجريبية لحين جاهزية البيانات والموديلات النهائية للفريق.",
    dashTitle: "نظرة عامة على السوق", dashSub: "أحدث تحركات أسعار الغذاء وإشارات الموديلات",
    kpiYoy: "سلة الغذاء، 12 شهر", kpiMom: "سلة الغذاء، آخر شهر", kpiInflation: "التضخم (سنوي)",
    kpiAnomalies: "تغيرات غير طبيعية", kpiLatest: "آخر بيانات", kpiCoverage: "{c} سلعة · {m} سوق",
    topMovers: "أكبر تغيرات الأسعار", topMoversSub: "التغير خلال آخر 12 شهر",
    trendSignals: "اتجاه الشهر القادم", trendSignalsSub: "توقع الموديل لكل سلعة في كل سوق",
    latestPrices: "أحدث الأسعار", price: "السعر", change: "التغير", category: "الفئة", unit: "الوحدة",
    up: "صعود", down: "هبوط", stable: "مستقر", date: "التاريخ",
    pricesTitle: "مستكشف الأسعار", pricesSub: "الأسعار التاريخية حسب السلعة والسوق",
    min: "أقل سعر", max: "أعلى سعر", mean: "المتوسط", latest: "الحالي", totalChange: "إجمالي التغير",
    priceHistory: "تاريخ السعر", monthlyChange: "التغير الشهري %",
    forecastTitle: "التنبؤ بالأسعار", forecastSub: "تنبؤ لحظي باستخدام تعلم الآلة",
    lastPrice: "آخر سعر", predictedPrice: "السعر المتوقع", expectedChange: "التغير المتوقع",
    nextTrend: "اتجاه الشهر القادم", history: "التاريخ", forecastLine: "التنبؤ", band: "نطاق عدم اليقين",
    probabilities: "الاحتمالات", modelVersion: "إصدار الموديل", in: "في",
    anomaliesTitle: "اكتشاف التغيرات غير الطبيعية", anomaliesSub: "التغيرات المفاجئة أو غير المعتادة في الأسعار",
    anomalyList: "التغيرات المكتشفة", anomalyListSub: "اضغط على أي صف لعرضه على الرسم",
    score: "الدرجة", prevPrice: "السابق", anomaly: "تغير غير طبيعي", checked: "عدد القراءات",
    found: "عدد التغيرات", seriesWithAnomalies: "سلاسل بها تغيرات", rate: "نسبة التغيرات",
    insightsTitle: "التحليلات", insightsSub: "ما الذي يحرك أسعار الغذاء؟",
    correlation: "الارتباط مع العوامل المؤثرة", correlationSub: "معامل ارتباط بيرسون للقيم الشهرية (من −1 إلى +1)",
    seasonality: "الموسمية", seasonalitySub: "متوسط الانحراف عن متوسط السنة لكل شهر",
    compareMarkets: "مقارنة الأسواق", compareMarketsSub: "نفس السلعة في أسواق مختلفة",
    volatility: "الأسواق الأكثر تقلبًا", volatilitySub: "الانحراف المعياري للتغير الشهري (%)",
    price_change: "تغير السعر %", inflation_rate: "التضخم", exchange_rate_change: "تغير سعر الصرف %",
    avg_temp: "درجة الحرارة", rainfall_mm: "الأمطار",
    corrStrongPos: "طردي قوي", corrPos: "طردي", corrWeak: "ضعيف", corrNeg: "عكسي", corrStrongNeg: "عكسي قوي",
    months: ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"],
  },
};

// Data names (commodities, markets, countries, categories) translated for Arabic.
// Unknown names fall back to the original text, so real datasets still work.
const NAMES_AR = {
  "Egypt": "مصر", "Jordan": "الأردن", "Sudan": "السودان", "Syria": "سوريا", "Yemen": "اليمن",
  "Lebanon": "لبنان", "Iraq": "العراق", "Libya": "ليبيا", "Palestine": "فلسطين",
  "Cairo": "القاهرة", "Alexandria": "الإسكندرية", "Asyut": "أسيوط", "Aswan": "أسوان", "Giza": "الجيزة",
  "Amman": "عمّان", "Irbid": "إربد", "Zarqa": "الزرقاء", "Khartoum": "الخرطوم", "Kassala": "كسلا",
  "El Obeid": "الأبيض",
  "Bread": "خبز", "Rice": "أرز", "Wheat flour": "دقيق القمح", "Wheat": "قمح", "Potatoes": "بطاطس",
  "Lentils": "عدس", "Sugar": "سكر", "Oil (vegetable)": "زيت نباتي", "Tomatoes": "طماطم",
  "Onions": "بصل", "Eggs": "بيض", "Meat (chicken)": "دواجن", "Milk": "لبن", "Beans": "فول",
  "Maize": "ذرة", "Sorghum": "ذرة رفيعة", "Meat (beef)": "لحم بقري", "Fish": "سمك",
  "cereals and tubers": "حبوب ودرنات", "pulses and nuts": "بقوليات ومكسرات", "miscellaneous food": "أغذية متنوعة",
  "oil and fats": "زيوت ودهون", "vegetables and fruits": "خضروات وفواكه", "meat, fish and eggs": "لحوم وأسماك وبيض",
  "milk and dairy": "ألبان",
  "KG": "كجم", "L": "لتر", "Dozen": "دستة",
};

const Lang = {
  get current() { return localStorage.getItem("fp-lang") || "en"; },
  set(lang) { localStorage.setItem("fp-lang", lang); location.reload(); },
  get isRTL() { return this.current === "ar"; },
  locale() { return this.isRTL ? "ar-EG-u-nu-latn" : "en-US"; },
};

function t(key, vars = {}) {
  let s = (I18N[Lang.current] && I18N[Lang.current][key]) ?? I18N.en[key] ?? key;
  if (typeof s === "string") for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
}

function tn(name) {
  if (name == null) return "";
  return Lang.isRTL ? (NAMES_AR[name] || name) : name;
}

function applyI18n(root = document) {
  document.documentElement.lang = Lang.current;
  document.documentElement.dir = Lang.isRTL ? "rtl" : "ltr";
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
}
