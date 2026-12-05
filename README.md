<div align="center">

# 🌾 FoodPulse

### AI-Powered Food Price Prediction & Market Intelligence Platform

Track food prices, understand what drives them, and forecast where they are heading, using machine learning.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.6-F7931E?logo=scikitlearn&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-2.1-EB5B25)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)

**[Features](#-features) · [Screenshots](#-screenshots) · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [API](#-api-reference) · [Team](#-team--roles)**

</div>

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [نبذة عن المشروع](#-نبذة-عن-المشروع)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
  - [Option 1: Docker (recommended)](#option-1--docker-recommended)
  - [Option 2: Local with SQLite (zero setup)](#option-2--local-with-sqlite-zero-setup)
  - [Option 3: Local API + PostgreSQL in Docker](#option-3--local-api--postgresql-in-docker)
  - [Configuration](#configuration)
- [Data](#-data)
- [Database Schema](#-database-schema)
- [Machine Learning](#-machine-learning)
- [API Reference](#-api-reference)
- [Frontend](#-frontend)
- [Team & Roles](#-team--roles)
- [Integrating the Team's Work](#-integrating-the-teams-work)
- [Project Timeline](#-project-timeline)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## 🎯 About the Project

Food prices affect everyone, and they can move fast because of inflation, currency devaluation, weather and seasons. **FoodPulse** is a graduation project that turns raw food-price data into an interactive platform that answers questions like:

- How did the price of rice in Cairo change over the last 5 years?
- Which commodities are getting more expensive, and which are getting cheaper?
- What will the price of sugar be in 3 months?
- Was last month's jump in tomato prices normal, or an anomaly?
- How strongly are food prices linked to inflation, the exchange rate and the weather?

The platform combines a **data pipeline** (collection, cleaning, merging), **exploratory analysis**, **three machine-learning models** (price forecasting, trend classification, anomaly detection), and a **web platform** (PostgreSQL + FastAPI + an interactive dashboard).

## 🇪🇬 نبذة عن المشروع

**FoodPulse** منصة ذكية لتحليل سوق الأغذية. بتتابع التغيرات في أسعار السلع الغذائية، وبتوضح العوامل اللي بتأثر عليها زي التضخم وسعر الصرف والطقس، وبتتنبأ بالأسعار في المستقبل باستخدام تعلم الآلة.

المنصة بتمكّن المستخدم إنه:
- يتابع التغيرات التاريخية في أسعار السلع الغذائية.
- يعرف السلع اللي أسعارها بتزيد واللي بتقل.
- يتوقع أسعار السلع في الشهور الجاية.
- يكتشف التغيرات المفاجئة وغير الطبيعية في الأسعار.
- يحلل العلاقة بين أسعار الغذاء والتضخم وسعر الصرف والطقس.

الواجهة متاحة **بالعربي والإنجليزي**.

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| 📊 | **Market dashboard** | KPIs (12-month and 1-month food basket change, inflation, anomaly count), biggest price movers, model trend signals, latest prices |
| 📈 | **Price explorer** | Price history for any commodity, in one market or averaged across a country, with date filters, statistics, monthly change chart and table view |
| 🔮 | **Real-time forecasting** | Forecast 1–12 months ahead with an uncertainty band, computed live by the ML model on every request |
| 🧭 | **Trend classification** | Predicts whether next month's price will go **up**, **down** or stay **stable**, with probabilities |
| 🚨 | **Anomaly detection** | Flags sudden or unusual price changes; click any anomaly to see it on the price chart |
| 🔗 | **Driver analysis** | Correlation of food prices with inflation, exchange rate changes, temperature and rainfall |
| 🗓️ | **Seasonality** | Which months are usually more expensive or cheaper for a commodity |
| 🏪 | **Market comparison** | The same commodity across markets, plus the most volatile markets |
| 🌐 | **Bilingual UI** | Arabic (right-to-left) and English, switchable with one click |
| 📚 | **Interactive API docs** | Swagger UI at `/docs` for every endpoint |
| 🐳 | **One-command setup** | `docker compose up` runs PostgreSQL and the API together |

---

## 📸 Screenshots

| Dashboard | Forecast |
|---|---|
| ![Dashboard](docs/screenshots/index.png) | ![Forecast](docs/screenshots/forecast.png) |

| Price Explorer | Anomalies |
|---|---|
| ![Prices](docs/screenshots/prices.png) | ![Anomalies](docs/screenshots/anomalies.png) |

| Insights |
|---|
| ![Insights](docs/screenshots/insights.png) |

> The screenshots use the synthetic sample dataset (see [Data](#-data)).

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Data processing | **Python, Pandas, NumPy** | Cleaning, merging and feature engineering |
| Analysis | **Matplotlib, Plotly** (EDA notebooks) | Exploratory data analysis |
| Machine learning | **scikit-learn, XGBoost, Joblib** | Training, evaluating and saving models |
| Database | **PostgreSQL 16** (SQLite for zero-setup dev) | Storing prices, markets, indicators and weather |
| ORM | **SQLAlchemy 2.0** | Database models and queries, works on PostgreSQL and SQLite |
| Backend | **FastAPI, Uvicorn, Pydantic** | REST API, request validation, automatic docs |
| Frontend | **HTML, CSS, JavaScript** (no framework), **Chart.js** | Interactive bilingual dashboard |
| DevOps | **Docker, Docker Compose** | Reproducible setup for PostgreSQL and the API |

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Data["Data pipeline (Person 1 & 2)"]
        A[Raw datasets<br/>prices · economy · weather] --> B[Clean & merge<br/>Pandas]
        B --> C[(data/processed/*.csv)]
    end

    subgraph ML["Machine learning (Person 3)"]
        C --> D[Train & evaluate<br/>scikit-learn · XGBoost]
        D --> E[(ml_models/*.joblib<br/>+ model_meta.json)]
    end

    subgraph Platform["Platform (Person 4)"]
        C -- seed_db.py --> F[(PostgreSQL)]
        F --> G[FastAPI backend]
        E -- loaded at startup --> G
        G -- JSON REST API --> H[Web dashboard<br/>HTML · CSS · JS · Chart.js]
    end

    U((User)) --> H
```

**How a forecast request flows:**

1. The user picks a commodity, market and horizon on the **Forecast** page.
2. The frontend calls `POST /api/predict/price`.
3. The backend loads that series' history (prices + inflation + exchange rate + weather) from the database.
4. `app/ml/features.py` computes the features (lags, rolling stats, …), the **same code used in training**.
5. The price model predicts the next month. The prediction is fed back in to forecast month after month (recursive forecasting) up to the horizon.
6. The trend model adds the next-month direction and its probabilities, and the response goes back as JSON and is drawn as a chart.

---

## 📁 Project Structure

```
FoodPulse/
├── backend/                         # FastAPI application
│   ├── app/
│   │   ├── main.py                  # App entry point: routers, CORS, serves the frontend
│   │   ├── config.py                # Settings from environment / .env
│   │   ├── database.py              # SQLAlchemy engine & session
│   │   ├── models.py                # Database tables (ORM)
│   │   ├── routers/
│   │   │   ├── meta.py              # health, countries, markets, commodities, model status/reload
│   │   │   ├── prices.py            # price history & latest prices
│   │   │   ├── analytics.py         # summary, movers, volatility, correlation, seasonality, markets
│   │   │   └── predictions.py       # forecast, trend, trends, anomalies
│   │   ├── services/
│   │   │   ├── data.py              # loads prices joined with economic & weather context
│   │   │   ├── analytics.py         # analytics computations (pandas)
│   │   │   └── forecasting.py       # recursive multi-month forecasting
│   │   └── ml/
│   │       ├── features.py          # feature engineering shared by training & serving
│   │       └── registry.py          # loads the 3 models and runs predictions
│   ├── scripts/
│   │   ├── generate_sample_data.py  # synthetic data that follows the data contract
│   │   ├── seed_db.py               # creates tables and loads the CSVs
│   │   └── train_placeholder_models.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/                        # Static dashboard served by FastAPI
│   ├── index.html                   # Dashboard
│   ├── prices.html                  # Price explorer
│   ├── forecast.html                # Forecast
│   ├── anomalies.html               # Anomaly detection
│   ├── insights.html                # Insights
│   ├── css/style.css
│   └── js/
│       ├── i18n.js                  # Arabic / English translations
│       ├── api.js                   # API client
│       ├── common.js                # layout, formatting, chart defaults
│       └── pages/                   # one script per page
├── data/
│   ├── processed/                   # cleaned CSVs loaded into the database
│   └── raw/                         # raw downloads (not committed)
├── ml_models/                       # trained models + model_meta.json
├── docs/
│   ├── DATA_CONTRACT.md             # data & model contracts between team members
│   └── screenshots/
└── docker-compose.yml               # PostgreSQL + API
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| [Git](https://git-scm.com/) | any | cloning the repo |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | 24+ | Options 1 and 3 |
| [Python](https://www.python.org/downloads/) | 3.12 | Options 2 and 3 |

```bash
git clone https://github.com/Abdelrahman-Eissa199/FoodPulse.git
cd FoodPulse
```

### Option 1: Docker (recommended)

Runs PostgreSQL and the API in containers. Best for demos.

```bash
docker compose up -d --build                         # start PostgreSQL + API
docker compose exec api python scripts/seed_db.py    # load the data (first time only)
```

Open **http://localhost:8000** for the dashboard and **http://localhost:8000/docs** for the API docs.

```bash
docker compose logs -f api     # view logs
docker compose down            # stop (data is kept in the "pgdata" volume)
docker compose down -v         # stop and delete the database
```

### Option 2: Local with SQLite (zero setup)

No database server needed. Best for quick development.

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# Linux / macOS
source .venv/bin/activate

pip install -r requirements.txt
python scripts/seed_db.py               # creates data/foodpulse.db and loads the CSVs
uvicorn app.main:app --reload           # http://localhost:8000
```

### Option 3: Local API + PostgreSQL in Docker

PostgreSQL in a container, while the API runs locally with auto-reload. Best for backend development.

```bash
docker compose up -d db                 # PostgreSQL on localhost:5433
cd backend
cp .env.example .env                    # Windows: copy .env.example .env
# edit .env and uncomment the DATABASE_URL line
python scripts/seed_db.py
uvicorn app.main:app --reload
```

### Configuration

Settings are read from environment variables or `backend/.env`:

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite:///<repo>/data/foodpulse.db` | e.g. `postgresql+psycopg2://foodpulse:foodpulse@localhost:5433/foodpulse` |
| `DATA_DIR` | `<repo>/data/processed` | where `seed_db.py` reads the CSVs |
| `MODELS_DIR` | `<repo>/ml_models` | where the API loads the models from |
| `FRONTEND_DIR` | `<repo>/frontend` | static files served at `/` |
| `POSTGRES_PORT` | `5433` | host port for the Docker PostgreSQL (in `docker-compose.yml`) |

> The Docker PostgreSQL uses host port **5433** (not 5432) so it doesn't clash with another PostgreSQL already installed on your machine.

---

## 📦 Data

### Sources

| Dataset | Content | Typical source |
|---|---|---|
| **Food prices** | commodity, market, date, price, currency, unit | [WFP Food Prices on HDX](https://data.humdata.org/dataset?q=wfp+food+prices) |
| **Economic indicators** | inflation rate, exchange rate, CPI | World Bank, IMF, central banks |
| **Weather** | average temperature, rainfall per region | NASA POWER, Open-Meteo, NOAA |

### ⚠️ Current data is synthetic

Until the team finalizes the real datasets, the repo ships **synthetic sample data** generated by `backend/scripts/generate_sample_data.py`. It follows the same format as the real WFP data:

- 3 countries (Egypt, Jordan, Sudan), 10 markets, 12 commodities
- Monthly data from January 2019 to October 2026, about 11,000 price records
- Realistic behaviour: inflation, currency devaluations, seasonality, weather effects, rare price shocks and missing months

The dashboard shows a yellow banner while sample data and placeholder models are in use.

### Data contract

All CSVs live in `data/processed/` and must follow the columns defined in **[docs/DATA_CONTRACT.md](docs/DATA_CONTRACT.md)**:

| File | Required columns |
|---|---|
| `food_prices.csv` | `date, country, admin1, market, latitude, longitude, category, commodity, unit, currency, pricetype, price, usdprice` |
| `economic_indicators.csv` | `date, country, iso3, currency, exchange_rate, cpi, inflation_rate` |
| `weather.csv` | `date, country, admin1, avg_temp, rainfall_mm` |

Dates are monthly (`YYYY-MM-DD`, first day of the month). Prices are joined to economic data by **country + month** and to weather by **country + region (admin1) + month**.

---

## 🗄 Database Schema

```mermaid
erDiagram
    countries ||--o{ markets : has
    countries ||--o{ economic_indicators : has
    countries ||--o{ weather : has
    categories ||--o{ commodities : groups
    commodities ||--o{ prices : "priced in"
    markets ||--o{ prices : "sold at"

    countries {
        int id PK
        string name UK
        string iso3
        string currency
    }
    markets {
        int id PK
        string name
        string admin1
        float latitude
        float longitude
        int country_id FK
    }
    categories {
        int id PK
        string name UK
    }
    commodities {
        int id PK
        string name UK
        string unit
        int category_id FK
    }
    prices {
        int id PK
        int commodity_id FK
        int market_id FK
        date date
        float price
        float usd_price
        string currency
        string price_type
    }
    economic_indicators {
        int id PK
        int country_id FK
        date date
        float inflation_rate
        float exchange_rate
        float cpi
    }
    weather {
        int id PK
        int country_id FK
        string admin1
        date date
        float avg_temp
        float rainfall_mm
    }
```

**Constraints and indexes**

- `prices` is unique on `(commodity_id, market_id, date, price_type)`, so the same observation can't be loaded twice.
- A composite index on `prices(commodity_id, market_id, date)` serves the most common query (a time series of one commodity in one market).
- `economic_indicators` is unique per `(country_id, date)` and `weather` per `(country_id, admin1, date)`.
- Foreign keys cascade on delete. A commodity's category is set to `NULL` if its category is deleted.

`python scripts/seed_db.py` drops and recreates all tables, then reloads the CSVs, so it is safe to re-run whenever the data changes.

---

## 🤖 Machine Learning

### The three models

| Model | Type | Predicts | Placeholder algorithm | Metrics |
|---|---|---|---|---|
| **Price prediction** | Regression | next month's price (as a log return) | HistGradientBoostingRegressor | MAE, RMSE, MAPE |
| **Trend classification** | Classification | `up` / `stable` / `down` (±2% threshold) | HistGradientBoostingClassifier | Accuracy, F1 (macro) |
| **Anomaly detection** | Unsupervised | is this month's change abnormal? | IsolationForest | flagged rate |

### Features

All features are computed per **commodity × market × month** in `backend/app/ml/features.py`, the single source of truth shared by training and the API:

| Group | Features |
|---|---|
| Identity | `commodity`, `market`, `country`, `category`, `month` |
| Price history | `price`, `price_lag_1..3`, `pct_change_1`, `pct_change_3` |
| Rolling statistics | `rolling_mean_3/6`, `rolling_std_3/6`, `zscore_6` |
| Economy | `inflation_rate`, `exchange_rate` |
| Weather | `avg_temp`, `rainfall_mm` |

### Model contract

Models are plugged in through files only:

```
ml_models/
├── price_model.joblib
├── trend_model.joblib
├── anomaly_model.joblib
└── model_meta.json      # feature list, target type, classes, metrics, version
```

Each `.joblib` is a scikit-learn compatible object (ideally a `Pipeline` that does its own encoding) that receives a DataFrame with exactly the features listed in `model_meta.json`. The full specification is in [docs/DATA_CONTRACT.md](docs/DATA_CONTRACT.md#2-model-contract-person-3--person-4).

### Placeholder models

Until the ML member delivers the final models, `scripts/train_placeholder_models.py` trains simple models that follow the contract. They use a time-based split: training before 2025, testing from 2025 onward.

| Model | Result on sample data |
|---|---|
| Price | MAPE ≈ 5.0% |
| Trend | Accuracy ≈ 63%, macro F1 ≈ 0.58 |

```bash
cd backend
python scripts/train_placeholder_models.py
```

### Forecasting details

- **Real time:** forecasts are computed on every request, not pre-stored.
- **Recursive:** each predicted month is fed back in as input for the next one. Future inflation and exchange rate carry forward their last known value, and future weather uses the same month from the latest year available.
- **Guardrail:** because errors compound in recursive forecasts, each monthly move is clipped to the series' typical range (median ± 2.5 × MAD of its last 36 monthly log returns).
- **Uncertainty band:** ± the model's MAPE, widening with √step.

---

## 🔌 API Reference

Base URL: `http://localhost:8000`. Interactive docs: **`/docs`** (Swagger) and **`/redoc`**.

### Metadata

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service status, database type, row count, loaded models |
| `GET` | `/api/countries` | All countries |
| `GET` | `/api/markets?country=` | Markets, optionally by country |
| `GET` | `/api/commodities?country=&market=` | Commodities available in a country or market |

### Prices

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/prices?commodity=&market=&country=&start=&end=` | Monthly price history + stats (averaged across markets if no market is given) |
| `GET` | `/api/prices/latest?country=&market=` | Latest price of each commodity with month-over-month change |

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/analytics/summary?country=` | Dashboard KPIs |
| `GET` | `/api/analytics/top-movers?country=&months=12&limit=5` | Biggest price increases and decreases |
| `GET` | `/api/analytics/volatility?country=&commodity=` | Markets ranked by price volatility |
| `GET` | `/api/analytics/correlation?country=&commodity=` | Correlation matrix: price change vs. inflation, exchange rate change, temperature, rainfall |
| `GET` | `/api/analytics/seasonality?commodity=&country=` | Average deviation from the yearly mean, per month |
| `GET` | `/api/analytics/compare-markets?commodity=&country=` | One commodity across markets |

### Predictions

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/predict/price` | Real-time forecast for 1–12 months |
| `POST` | `/api/predict/trend` | Next-month direction with probabilities |
| `GET` | `/api/trends?country=&market=` | Predicted direction for every commodity × market |
| `GET` | `/api/anomalies?country=&commodity=&market=&limit=&include_series=` | Detected anomalies, optionally with the full flagged series |

### Model management

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/models/status` | Loaded models, version, metrics, load errors |
| `POST` | `/api/models/reload` | Reload models from `ml_models/` without restarting |

### Example: forecast

```bash
curl -X POST http://localhost:8000/api/predict/price \
  -H "Content-Type: application/json" \
  -d '{"commodity": "Rice", "market": "Cairo", "horizon": 3}'
```

```json
{
  "commodity": "Rice",
  "market": "Cairo",
  "country": "Egypt",
  "currency": "EGP",
  "unit": "KG",
  "last_date": "2026-10-01",
  "last_price": 53.19,
  "forecast": [
    {"date": "2026-11-01", "price": 54.46, "lower": 51.75, "upper": 57.18},
    {"date": "2026-12-01", "price": 54.75, "lower": 50.88, "upper": 58.61},
    {"date": "2027-01-01", "price": 55.0,  "lower": 50.25, "upper": 59.76}
  ],
  "expected_change_pct": 3.4,
  "trend": {"label": "up", "probabilities": {"down": 0.0516, "stable": 0.3979, "up": 0.5505}},
  "history": [{"date": "2023-11-01", "price": 31.64}, "..."],
  "model_version": "0.1.0-placeholder"
}
```

### Errors

| Status | Meaning |
|---|---|
| `404` | No data for the given filters, or not enough history (needs 4+ months) |
| `422` | Invalid request (e.g. horizon outside 1–12) |
| `503` | A model is missing or failed to load (see `/api/models/status`) |

---

## 🖥 Frontend

A framework-free dashboard (HTML + CSS + vanilla JavaScript + Chart.js), served by FastAPI from the same origin, so no CORS setup is needed.

| Page | File | What it shows |
|---|---|---|
| Dashboard | `index.html` | KPIs, biggest movers, next-month trend signals, latest prices |
| Price Explorer | `prices.html` | Price history, statistics, monthly change, table view |
| Forecast | `forecast.html` | History + forecast + uncertainty band, trend probabilities |
| Anomalies | `anomalies.html` | Anomaly list; click a row to highlight it on the chart |
| Insights | `insights.html` | Correlation heatmap, seasonality, market comparison, volatility |

- **Bilingual:** Arabic (default, right-to-left) and English. All text lives in `js/i18n.js`, including Arabic names for commodities, markets and countries. Unknown names fall back to the original text.
- **Remembers your choices:** the selected country, commodity and market carry across pages.
- **Responsive:** works on desktop, tablet and mobile widths.
- **Another API host:** run `localStorage.setItem("fp-api", "http://host:8000")` in the browser console.

---

## 👥 Team & Roles

| Role | Responsibilities | Deliverables |
|---|---|---|
| **Person 1: Data Collection & Engineering** | Find and download datasets, clean them, standardize names, dates and currencies, merge the sources | Clean & integrated datasets, data dictionary |
| **Person 2: Data Analysis & Visualization** | EDA, descriptive statistics, trends, correlation, seasonality, market comparison, insights | EDA notebook, visualizations, analysis report |
| **Person 3: Machine Learning** | Feature selection, training, evaluation and comparison of the 3 models, saving with Joblib | 3 trained models, evaluation report, model files |
| **Person 4: Backend, Database & Frontend** | PostgreSQL schema, FastAPI APIs, model integration, interactive dashboard | Database, backend APIs, interactive frontend |

---

## 🔄 Integrating the Team's Work

The platform is built **contract-first**: each member delivers files in an agreed format, and no code changes are needed to plug them in.

| When this arrives… | Put it here | Then run |
|---|---|---|
| Final cleaned datasets (Person 1) | `data/processed/food_prices.csv`, `economic_indicators.csv`, `weather.csv` | `python scripts/seed_db.py` |
| Trained models (Person 3) | `ml_models/*.joblib` + `model_meta.json` | restart the API, or `POST /api/models/reload` |

> **Library versions matter.** Models must be trained with the same versions as `backend/requirements.txt` (scikit-learn 1.6.0, xgboost 2.1.3, joblib 1.4.2), or they may fail to load.

---

## 🗓 Project Timeline

The project runs for **14 days** in three phases:

| Phase | Days | Work |
|---|---|---|
| **1. Data** | 1–4 | Data collection & exploration → cleaning → integration & feature engineering → EDA |
| **2. Machine learning** | 5–10 | Feature selection, training, evaluation and comparison of the price, trend and anomaly models |
| **3. Platform** | 1–14 (in parallel) | Database, APIs and dashboard on sample data first, then integrating the real data and models |

**Platform status**

- [x] Database schema and seeding (PostgreSQL + SQLite)
- [x] REST API: prices, analytics, predictions, anomalies
- [x] Real-time forecasting with model registry and hot reload
- [x] Bilingual dashboard with 5 pages
- [x] Docker setup
- [ ] Integrate the team's final datasets
- [ ] Integrate the final trained models
- [ ] Final testing and presentation

---

## 🧰 Troubleshooting

| Problem | Solution |
|---|---|
| `port is already allocated` for 5432/5433 | Another PostgreSQL is using the port. Set `POSTGRES_PORT=5434` before `docker compose up`, and update `DATABASE_URL` |
| Port 8000 is busy | `uvicorn app.main:app --port 8001` |
| Dashboard shows "API offline" | Make sure the API is running and open the dashboard from `http://localhost:8000`, not by double-clicking the HTML file |
| `503 Model unavailable` | Check `GET /api/models/status` for the load error. Usually a missing file or a library version mismatch |
| Empty charts / `404 No data` | The database is empty: run `python scripts/seed_db.py` |
| `UserWarning: Could not find the number of physical cores` (Windows) | Harmless joblib warning. Set `LOKY_MAX_CPU_COUNT=4` to silence it |
| Old page after editing frontend files | Hard refresh with `Ctrl + F5` |

---

## 🤝 Contributing

1. Create a branch from `main`: `git checkout -b feature/short-description`
2. Commit with clear, conventional messages:
   - `feat(api): add commodity search endpoint`
   - `fix(frontend): correct RTL axis labels`
   - `docs: update setup instructions`
   - `data: add cleaned weather dataset`
3. Push and open a Pull Request to `main`.

---

<div align="center">

**FoodPulse** · Graduation Project · Built with ❤️ by the FoodPulse team

</div>
