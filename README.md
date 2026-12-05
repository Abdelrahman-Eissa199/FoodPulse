<div align="center">

# 🌾 FoodPulse: Platform

### Backend · Database · Frontend

The web platform of **FoodPulse**, an AI-powered food price prediction & market intelligence project.
This part turns cleaned data and trained models into a **PostgreSQL database**, a **FastAPI REST API**, and an **interactive bilingual dashboard**.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?logo=sqlalchemy&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [نبذة بالعربي](#-نبذة-بالعربي)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Configuration](#-configuration)
- **Database**
  - [Schema](#-database-schema)
  - [Design Decisions](#design-decisions)
  - [Loading Data (Seeding)](#loading-data-seeding)
- **Backend**
  - [Backend Architecture](#-backend-architecture)
  - [Model Integration](#-model-integration)
  - [Real-time Forecasting](#-real-time-forecasting)
  - [API Reference](#-api-reference)
  - [Error Handling](#error-handling)
- **Frontend**
  - [Frontend Architecture](#-frontend-architecture)
  - [Pages](#pages)
  - [Bilingual & RTL Support](#bilingual--rtl-support)
  - [Charts](#charts)
- [Development Tools](#-development-tools)
- [Docker](#-docker)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

The platform covers three layers:

| Layer | What I built |
|---|---|
| 🗄 **Database** | PostgreSQL schema with 7 related tables, constraints and indexes, plus a seeding script that loads the processed CSV files |
| ⚙️ **Backend** | FastAPI application with **18 REST endpoints**: price history, market analytics, real-time price forecasting, trend classification and anomaly detection. Loads the trained ML models and serves their predictions |
| 🖥 **Frontend** | 5-page interactive dashboard in HTML, CSS and vanilla JavaScript, with Chart.js charts, in **English** with full **Arabic (RTL)** support |

**What a user can do on the platform**

- Follow the historical prices of any food commodity in any market
- See which commodities are getting more expensive or cheaper
- Get a price forecast for up to 12 months ahead, computed live
- See the predicted direction of next month's price (up / stable / down) with probabilities
- Find sudden, abnormal price changes and inspect them on a chart
- Explore how prices relate to inflation, exchange rates and weather, how they change by season, and how markets compare

## 🇪🇬 نبذة بالعربي

الجزء ده هو **منصة FoodPulse**، وهو اللي المستخدم بيتعامل معاه مباشرة. بيتكون من:

- **قاعدة بيانات PostgreSQL**: 7 جداول بينها علاقات، وبتتخزن فيها أسعار السلع والأسواق والدول والمؤشرات الاقتصادية وبيانات الطقس.
- **Backend بـ FastAPI**: فيه 18 API لعرض الأسعار والتحليلات. بيحمّل موديلات تعلم الآلة، وبيرجّع التنبؤ بالأسعار لحظيًا، واتجاه السعر، والتغيرات غير الطبيعية.
- **واجهة تفاعلية بـ HTML وCSS وJavaScript**: 5 صفحات فيها رسوم بيانية. اللغة الأساسية **الإنجليزي**، وتقدر تحوّلها لـ**العربي** بضغطة واحدة.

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

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Database | **PostgreSQL 16** | Reliable relational database with constraints, indexes and foreign keys |
| Database (dev) | **SQLite** | Zero-setup fallback: the app runs without installing a database server |
| ORM | **SQLAlchemy 2.0** | One schema definition that works on both PostgreSQL and SQLite |
| Backend | **FastAPI + Uvicorn** | Fast async API with automatic Swagger documentation |
| Validation | **Pydantic 2** | Validates requests (e.g. forecast horizon 1–12) and settings |
| Data processing | **Pandas, NumPy** | Time-series aggregation, analytics and feature computation |
| Model serving | **scikit-learn, XGBoost, Joblib** | Loading and running the trained models |
| Frontend | **HTML5, CSS3, JavaScript (ES2022)** | No framework and no build step: simple to run and to read |
| Charts | **Chart.js 4** | Interactive line and bar charts with tooltips |
| Fonts | **Cairo** (Google Fonts) | Clean typeface that supports both Arabic and Latin |
| DevOps | **Docker, Docker Compose** | Runs PostgreSQL and the API with one command |

---

## 🏗 System Architecture

```mermaid
flowchart LR
    subgraph Inputs
        CSV[(Processed CSVs<br/>data/processed)]
        MOD[(Trained models<br/>ml_models/*.joblib)]
    end

    CSV -- seed_db.py --> DB[(PostgreSQL)]

    subgraph Backend["FastAPI backend"]
        R[Routers<br/>meta · prices · analytics · predictions]
        S[Services<br/>data · analytics · forecasting]
        F[Feature engineering<br/>ml/features.py]
        REG[Model registry<br/>ml/registry.py]
        R --> S --> F --> REG
    end

    DB <--> S
    MOD -- loaded at startup --> REG

    subgraph Frontend["Frontend (served by FastAPI)"]
        P[5 pages<br/>HTML · CSS · JS]
        C[Chart.js]
        P --> C
    end

    Frontend -- fetch JSON --> R
    U((User)) --> Frontend
```

- The **frontend is served by the same FastAPI server** at `/`, so there is one server, one port, and no CORS problems.
- The **API** lives under `/api/*`, and interactive docs are at `/docs`.
- **Models are loaded once** at startup and kept in memory, which keeps predictions fast.

---

## 📁 Project Structure

```
FoodPulse/
├── backend/
│   ├── app/
│   │   ├── main.py              # Creates the app: routers, CORS, no-cache, static frontend
│   │   ├── config.py            # Settings (env vars / .env) with sensible defaults
│   │   ├── database.py          # SQLAlchemy engine, session factory, get_db dependency
│   │   ├── models.py            # ORM tables
│   │   ├── routers/             # HTTP layer: one file per API area
│   │   │   ├── meta.py          #   health, countries, markets, commodities, models
│   │   │   ├── prices.py        #   price history, latest prices
│   │   │   ├── analytics.py     #   summary, movers, volatility, correlation, seasonality, markets
│   │   │   └── predictions.py   #   forecast, trend, trends, anomalies
│   │   ├── services/            # Business logic, independent from HTTP
│   │   │   ├── data.py          #   SQL queries → pandas DataFrames (+ economy & weather join)
│   │   │   ├── analytics.py     #   analytics calculations
│   │   │   └── forecasting.py   #   recursive multi-month forecasting
│   │   └── ml/
│   │       ├── features.py      #   feature computation for the models
│   │       └── registry.py      #   loads models, runs predictions
│   ├── scripts/
│   │   ├── seed_db.py           # Create tables + load CSVs
│   │   ├── generate_sample_data.py      # Dev tool: sample data
│   │   └── train_placeholder_models.py  # Dev tool: placeholder models
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── index.html · prices.html · forecast.html · anomalies.html · insights.html
│   ├── css/style.css            # Design system: colors, layout, cards, tables, badges
│   └── js/
│       ├── i18n.js              # Arabic/English dictionary + data-name translations
│       ├── api.js               # API client (one function per endpoint)
│       ├── common.js            # Sidebar, formatting, filters, chart defaults
│       └── pages/               # One script per page
├── data/processed/              # CSV files loaded into the database
├── ml_models/                   # Model files + model_meta.json
├── docs/
│   ├── DATA_CONTRACT.md         # Required CSV columns & model file format
│   └── screenshots/
└── docker-compose.yml
```

---

## 🚀 Getting Started

```bash
git clone https://github.com/Abdelrahman-Eissa199/FoodPulse.git
cd FoodPulse
```

### Option 1: Docker (PostgreSQL + API), recommended for demos

**Requires:** Docker Desktop

```bash
docker compose up -d --build                         # start PostgreSQL + API
docker compose exec api python scripts/seed_db.py    # load the data (first time only)
```

| URL | What |
|---|---|
| http://localhost:8000 | Dashboard |
| http://localhost:8000/docs | Swagger API docs |
| http://localhost:8000/redoc | ReDoc API docs |

```bash
docker compose logs -f api     # follow the API logs
docker compose down            # stop (the database is kept in the "pgdata" volume)
docker compose down -v         # stop and delete the database
```

### Option 2: Local with SQLite, zero setup

**Requires:** Python 3.12

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate              # Windows
# source .venv/bin/activate         # Linux / macOS
pip install -r requirements.txt

python scripts/seed_db.py           # creates data/foodpulse.db and loads the CSVs
uvicorn app.main:app --reload       # http://localhost:8000
```

### Option 3: Local API + PostgreSQL in Docker, best for development

The API runs locally with auto-reload on every code change, and only PostgreSQL runs in Docker.

```bash
docker compose up -d db                 # PostgreSQL on localhost:5433
cd backend
copy .env.example .env                  # Linux/macOS: cp .env.example .env
# open .env and uncomment the DATABASE_URL line
python scripts/seed_db.py
uvicorn app.main:app --reload
```

---

## ⚙️ Configuration

All settings live in `backend/app/config.py` and can be overridden with environment variables or `backend/.env`:

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite:///<repo>/data/foodpulse.db` | Database connection. PostgreSQL: `postgresql+psycopg2://foodpulse:foodpulse@localhost:5433/foodpulse` |
| `DATA_DIR` | `<repo>/data/processed` | Folder `seed_db.py` reads the CSVs from |
| `MODELS_DIR` | `<repo>/ml_models` | Folder the API loads the models from |
| `FRONTEND_DIR` | `<repo>/frontend` | Static files served at `/` |
| `CORS_ORIGINS` | `["*"]` | Allowed origins if the frontend is hosted elsewhere |
| `POSTGRES_PORT` | `5433` | Host port of the Docker PostgreSQL (`docker-compose.yml`) |

> The Docker PostgreSQL is published on port **5433** instead of 5432 so it doesn't conflict with any PostgreSQL already running on the machine.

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

### Tables

| Table | Type | Rows hold | Key columns |
|---|---|---|---|
| `countries` | dimension | one country | `name` (unique), `iso3`, `currency` |
| `markets` | dimension | one market in a country | `name`, `admin1` (region), coordinates, `country_id` |
| `categories` | dimension | commodity group (cereals, vegetables, …) | `name` (unique) |
| `commodities` | dimension | one commodity | `name` (unique), `unit`, `category_id` |
| `prices` | **fact** | one price observation per commodity, market and month | `commodity_id`, `market_id`, `date`, `price`, `usd_price`, `price_type` |
| `economic_indicators` | fact | country indicators per month | `inflation_rate`, `exchange_rate`, `cpi` |
| `weather` | fact | region weather per month | `avg_temp`, `rainfall_mm` |

### Design Decisions

- **Star-schema style:** `prices` is the central fact table, and countries, markets, commodities and categories are dimensions. Names are stored once, and prices only hold IDs.
- **No duplicate observations:** `prices` is unique on `(commodity_id, market_id, date, price_type)`, `economic_indicators` on `(country_id, date)` and `weather` on `(country_id, admin1, date)`.
- **Fast time-series queries:** a composite index `ix_price_lookup (commodity_id, market_id, date)` matches the most common query, which is the history of one commodity in one market. There are also single-column indexes on `date` and `market_id`.
- **Referential integrity:** foreign keys with `ON DELETE CASCADE`. A commodity's `category_id` becomes `NULL` (`ON DELETE SET NULL`) if its category is removed.
- **Joining context data:** prices are joined to economic indicators by **country + month**, and to weather by **country + region (`admin1`) + month**.
- **Portable:** the same SQLAlchemy models run on PostgreSQL in production and SQLite in development.

### Loading Data (Seeding)

```bash
cd backend
python scripts/seed_db.py
```

What the script does:

1. Reads `food_prices.csv` (required), plus `economic_indicators.csv` and `weather.csv` (optional) from `DATA_DIR`
2. Normalizes all dates to the first day of the month
3. **Drops and recreates** all tables, so it is safe to re-run whenever the data changes
4. Inserts the dimensions first (countries → categories → commodities → markets), then bulk-inserts the facts
5. Skips duplicates and invalid prices (empty or ≤ 0)

```
Database: postgresql+psycopg2://foodpulse:***@localhost:5433/foodpulse
prices: 11,167 rows
economic_indicators: 282 rows
weather: 940 rows
Done: 3 countries, 10 markets, 12 commodities
```

The expected CSV columns are documented in [docs/DATA_CONTRACT.md](docs/DATA_CONTRACT.md).

---

## ⚙️ Backend Architecture

The backend is split into clear layers:

| Layer | Folder | Responsibility |
|---|---|---|
| **Routers** | `app/routers/` | HTTP only: parse and validate parameters, call services, return JSON, map errors to status codes |
| **Services** | `app/services/` | Business logic: queries, analytics, forecasting. No HTTP code, so it's easy to test and reuse |
| **ML layer** | `app/ml/` | Feature computation and model loading/prediction |
| **Data layer** | `app/models.py`, `app/database.py` | ORM tables and database sessions |

**Request lifecycle** (example: `GET /api/prices?commodity=Rice&market=Cairo`)

1. FastAPI validates the query parameters (`commodity` required, `start`/`end` parsed as dates).
2. `get_db()` opens a database session for the request and closes it afterward.
3. `services/data.load_prices()` builds one SQL query joining `prices`, `commodities`, `categories`, `markets` and `countries`, with filters applied in SQL.
4. The rows come back as a pandas DataFrame. The router aggregates them by month, calculates statistics and the month-over-month change, and returns clean JSON (NaN and infinity become `null`, dates become `YYYY-MM-DD`).

**Other details**

- **Startup (`lifespan`):** creates any missing tables and loads the ML models once.
- **CORS** enabled, configurable through `CORS_ORIGINS`.
- **No-cache middleware** for frontend files, so browsers always get the latest HTML/CSS/JS during development.
- **Auto-generated docs:** every endpoint has a description and appears in Swagger at `/docs`.

---

## 🧠 Model Integration

The backend runs the trained models; it doesn't train them. Models are plugged in **through files only**, so new models need no code changes:

```
ml_models/
├── price_model.joblib       # regression: next month's price
├── trend_model.joblib       # classification: up / stable / down
├── anomaly_model.joblib     # anomaly detection
└── model_meta.json          # feature list, target type, classes, metrics, version
```

**`app/ml/registry.py`: the model registry**

- Reads `model_meta.json` and loads each model with Joblib at startup.
- Before predicting, checks that every feature a model needs is present.
- **Fault tolerant:** if one model fails to load, the API keeps running and only that model's endpoints return `503`, with the reason visible at `GET /api/models/status`.
- **Hot reload:** `POST /api/models/reload` loads new model files without restarting the server.
- Supports both price targets: `log_return` (the model predicts the change) and `price` (the model predicts the price directly).
- Uses `predict_proba` for trend probabilities and `score_samples` for anomaly scores when the model provides them.

**`app/ml/features.py`: feature computation.** For each commodity × market × month, it builds the inputs the models expect: lags (`price_lag_1..3`), percentage changes, 3- and 6-month rolling mean and std, z-score, month, inflation, exchange rate, temperature and rainfall. The full list and the file format are in [docs/DATA_CONTRACT.md](docs/DATA_CONTRACT.md#2-model-contract-person-3--person-4).

---

## 🔮 Real-time Forecasting

Forecasts are **computed on every request**, not stored in advance (`app/services/forecasting.py`):

1. Load the commodity's history in the selected market, with economic and weather data.
2. Compute the features for the latest month and predict the next month.
3. **Recursive forecasting:** append the prediction as a new month and repeat until the requested horizon (1–12 months).
4. **Future context:** inflation and exchange rate carry forward their last known value. Weather uses the same calendar month from the latest available year.
5. **Guardrail:** errors grow at every recursive step, so each monthly move is limited to the series' typical range (median ± 2.5 × MAD of the last 36 monthly changes). This keeps long forecasts realistic.
6. **Uncertainty band:** `price ± price × MAPE`, growing with `√step`.
7. The response also includes the next-month **trend** with probabilities and the last 36 months of history for the chart.

---

## 🔌 API Reference

Base URL: `http://localhost:8000`. Every endpoint can be tried from **`/docs`**.

### Metadata

| Method | Endpoint | Parameters | Returns |
|---|---|---|---|
| `GET` | `/api/health` | — | status, database type, price row count, model status |
| `GET` | `/api/countries` | — | `[{id, name, iso3, currency}]` |
| `GET` | `/api/markets` | `country?` | `[{id, name, admin1, latitude, longitude, country, currency}]` |
| `GET` | `/api/commodities` | `country?`, `market?` | commodities that have prices in that country/market |
| `GET` | `/api/models/status` | — | loaded models, version, metrics, load errors |
| `POST` | `/api/models/reload` | — | reloads models from `ml_models/` |

### Prices

| Method | Endpoint | Parameters | Returns |
|---|---|---|---|
| `GET` | `/api/prices` | `commodity` (required), `market?`, `country?`, `start?`, `end?` | monthly series `{date, price, usd_price, change_pct}` + stats (min, max, mean, latest, total change). Without `market`, prices are averaged across markets |
| `GET` | `/api/prices/latest` | `country?`, `market?` | latest price of each commodity with month-over-month change |

### Analytics

| Method | Endpoint | Parameters | Returns |
|---|---|---|---|
| `GET` | `/api/analytics/summary` | `country?` | KPIs: date range, counts, food basket change (1 & 12 months), latest inflation |
| `GET` | `/api/analytics/top-movers` | `country?`, `months=12`, `limit=5` | biggest risers and fallers |
| `GET` | `/api/analytics/volatility` | `country?`, `commodity?` | markets ranked by std of monthly % change |
| `GET` | `/api/analytics/correlation` | `country` (required), `commodity?` | correlation matrix: price change, inflation, exchange rate change, temperature, rainfall |
| `GET` | `/api/analytics/seasonality` | `commodity` (required), `country?` | average % deviation from the yearly mean, per month |
| `GET` | `/api/analytics/compare-markets` | `commodity` (required), `country?` | latest price per market + each market's series |

### Predictions

| Method | Endpoint | Parameters | Returns |
|---|---|---|---|
| `POST` | `/api/predict/price` | body `{commodity, market, horizon: 1–12}` | forecast with bands, expected change, trend, history |
| `POST` | `/api/predict/trend` | body `{commodity, market}` | `up` / `stable` / `down` + probabilities |
| `GET` | `/api/trends` | `country?`, `market?` | predicted direction for every commodity × market, with counts |
| `GET` | `/api/anomalies` | `country?`, `commodity?`, `market?`, `limit=50`, `include_series=false` | flagged price changes sorted by score; with `include_series` (needs commodity + market) the full series with flags |

### Example: forecast request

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

### Example: price history

```bash
curl "http://localhost:8000/api/prices?commodity=Rice&country=Egypt&start=2025-01-01"
```

### Error Handling

| Status | When |
|---|---|
| `404 Not Found` | No data for the filters, or fewer than 4 months of history for a forecast |
| `422 Unprocessable Entity` | Invalid input, e.g. a horizon outside 1–12 or a missing required parameter |
| `503 Service Unavailable` | The required model is not loaded. The detail message explains why |

Errors are returned as `{"detail": "message"}`, and the frontend shows that message to the user.

---

## 🖥 Frontend Architecture

A **framework-free** frontend: plain HTML, CSS and JavaScript, with no build step and no npm. FastAPI serves it directly.

| File | Role |
|---|---|
| `*.html` | One HTML file per page: page structure and filter controls |
| `css/style.css` | The whole design system: colors (CSS variables), sidebar layout, cards, KPI tiles, tables, badges, responsive breakpoints |
| `js/i18n.js` | Translation dictionary (Arabic & English) and Arabic names for countries, markets, commodities, categories and units |
| `js/api.js` | API client: one function per endpoint, with `fetch`, query building and error handling |
| `js/common.js` | Shared code: sidebar and language switch, API status indicator, number/date/percent formatting, select helpers, remembered filters, Chart.js defaults |
| `js/pages/*.js` | Each page's logic: load data, render KPIs, charts and tables, react to filter changes |

**Behavior**

- **Remembered filters:** the chosen country, commodity and market are saved in `localStorage` and carried between pages.
- **Parallel loading:** each page loads its data with `Promise.allSettled`, so one failing request doesn't break the whole page.
- **Loading & errors:** sections fade while loading, and errors show the API's message.
- **API status:** the sidebar shows whether the API is connected and which database it uses.
- **Sample-data banner:** appears automatically while placeholder models are in use.
- **Responsive:** 4 → 2 → 1 column grid on smaller screens; the sidebar becomes a top bar on mobile.
- **Safe rendering:** all data inserted into the page is HTML-escaped.

### Pages

| Page | File | Content |
|---|---|---|
| **Dashboard** | `index.html` | 4 KPI tiles (12-month and 1-month food basket change, inflation, anomalies) · bar chart of the biggest price changes · next-month trend counts and table · latest prices table |
| **Price Explorer** | `prices.html` | Filters: country, commodity, market (or average of all), date range · stats tiles · price history chart · monthly change chart · chart/table toggle |
| **Forecast** | `forecast.html` | Filters: country, market, commodity, horizon · last price, predicted price, expected change · trend badge with probability bar · history + dashed forecast line + shaded uncertainty band · forecast table |
| **Anomalies** | `anomalies.html` | Filters: country, commodity · KPIs (checked, found, rate, affected series) · anomalies table, where clicking a row draws that series with anomalies as red points |
| **Insights** | `insights.html` | Correlation heatmap with plain-language strength · seasonality bars · market comparison lines · most volatile markets |

### Bilingual & RTL Support

- **English is the default**, and Arabic is one click away (the button in the sidebar). The choice is saved.
- Switching sets `<html lang dir>`, so the whole layout mirrors for RTL using CSS logical properties (`margin-inline`, `text-align: start`, …).
- Every UI text goes through `t(key)`. Data names (Rice → أرز, Cairo → القاهرة) go through `tn(name)`. Names without a translation fall back to the original, so new datasets still display correctly.
- **Charts follow the direction:** in Arabic the time axis runs right-to-left and the value axis moves to the right. Legends and tooltips are RTL too.
- Percentages are wrapped in Unicode LRM marks so `+12%` never renders as `%12+` inside Arabic text.
- Numbers use Latin digits in both languages for readability, and dates are localized (`أكتوبر 2026` / `Oct 2026`).

### Charts

All charts use **Chart.js 4** with shared defaults (`setupChartDefaults()` in `common.js`):

- Hover tooltips on every chart. On line charts one tooltip shows all series for the hovered month
- Consistent color meaning: **red = price up**, **green = price down**, gray = stable, always paired with ▲ ▼ ● arrows and text labels, so color is never the only signal
- A fixed categorical palette for multi-series charts (market comparison), with a legend
- Light grid, thin lines, and number formatting that follows the selected language

---

## 🧪 Development Tools

The platform was built in parallel with the data and ML work, so two helper scripts let it run end-to-end before the final data and models exist:

| Script | Purpose |
|---|---|
| `scripts/generate_sample_data.py` | Writes synthetic CSVs in the agreed format (3 countries, 10 markets, 12 commodities, monthly 2019–2026) to `data/processed/` |
| `scripts/train_placeholder_models.py` | Trains simple stand-in models in the agreed format and writes them to `ml_models/` |

**Swapping in the real files needs no code changes:**

| New files | Put them in | Then |
|---|---|---|
| Final datasets | `data/processed/` (same column names) | `python scripts/seed_db.py` |
| Final models | `ml_models/` (+ `model_meta.json`) | restart the API or `POST /api/models/reload` |

---

## 🐳 Docker

| File | Content |
|---|---|
| `backend/Dockerfile` | `python:3.12-slim` image that installs the requirements and runs Uvicorn on port 8000 |
| `docker-compose.yml` | **db**: `postgres:16-alpine` with a health check and the persistent `pgdata` volume, published on port 5433 · **api**: built from the Dockerfile, waits until the database is healthy, mounts `data/`, `ml_models/` and `frontend/` |

Because `frontend/`, `data/` and `ml_models/` are mounted as volumes, editing the frontend or swapping models doesn't require rebuilding the image.

---

## 🧰 Troubleshooting

| Problem | Solution |
|---|---|
| `port is already allocated` (5433) | Another service uses the port. Run `set POSTGRES_PORT=5434` (Windows) or `export POSTGRES_PORT=5434`, then `docker compose up -d`, and update `DATABASE_URL` |
| Port 8000 is busy | `uvicorn app.main:app --port 8001` |
| Dashboard says **API offline** | Start the API, and open the site from `http://localhost:8000`, not by double-clicking the HTML file |
| Empty charts / `404 No data` | The database is empty: run `python scripts/seed_db.py` |
| `503 Model unavailable` | Open `/api/models/status` to see the error. Usually a missing file or a different scikit-learn/XGBoost version than in `requirements.txt` |
| `could not connect to server` (PostgreSQL) | Check that the container is running (`docker compose ps`) and that `DATABASE_URL` uses port 5433 |
| `UserWarning: Could not find the number of physical cores` (Windows) | Harmless. Set `LOKY_MAX_CPU_COUNT=4` to hide it |
| Page doesn't show my latest changes | Hard refresh with `Ctrl + F5` |

---

<div align="center">

**FoodPulse Platform** · Backend, Database & Frontend

</div>
