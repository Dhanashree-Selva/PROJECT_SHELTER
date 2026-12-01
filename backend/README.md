# PROJECT SHELTER – FastAPI Backend

This directory houses the backend API service and Machine Learning pipelines for **PROJECT SHELTER – Predict Where Help Is Needed Before a Disaster**.

---

## 1. Directory Structure

```
backend/
├── app/
│   ├── __init__.py           # Application package marker & version (0.1.0)
│   ├── main.py               # FastAPI app, CORS middleware & error handlers
│   ├── core/
│   │   └── config.py         # App configuration & CORS allowed origins (Pydantic Settings)
│   ├── api/
│   │   └── routes/
│   │       ├── __init__.py   # Router aggregator for v1 endpoints
│   │       ├── health.py     # GET /api/v1/health
│   │       ├── disaster.py   # GET /api/v1/disaster/current
│   │       ├── metrics.py    # GET /api/v1/metrics/overview
│   │       ├── sectors.py    # GET /api/v1/sectors & GET /api/v1/sectors/{id}
│   │       ├── shelters.py   # GET /api/v1/shelters & GET /api/v1/shelters/{id}
│   │       ├── demand.py     # POST /api/v1/demand/predict (AI Demand Prediction)
│   │       ├── roads.py      # Module 2: Road status, convoys & Dijkstra flood routing
│   │       ├── allocation.py # Module 3: SciPy LP optimizer, inventory & priority dispatch
│   │       └── reports.py    # Module 4: SITREP generator, CSV/PDF export & updates feed
│   ├── data/
│   │   ├── __init__.py
│   │   └── sample_data.py    # Realistic disaster, road graph, hubs, convoys & SITREP data
│   ├── services/
│   │   ├── __init__.py
│   │   ├── road_routing.py        # Dijkstra flood-aware pathfinding & convoy reroute logic
│   │   ├── allocation_optimizer.py # SciPy HiGHS LP transportation solver
│   │   └── reporting.py           # SITREP builder and CSV/PDF export generators
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── train.py          # Synthetic dataset generation, Random Forest training & evaluation
│   │   ├── predictor.py      # Scikit-learn inference & Sphere standard demand estimation
│   │   └── saved_models/
│   │       ├── displacement_model.joblib          # Persisted ML pipeline
│   │       ├── metrics.json                       # Evaluated MAE, RMSE, R² scores
│   │       └── synthetic_training_data_sample.csv # Auditable synthetic training sample
│   └── schemas/
│       ├── __init__.py       # Pydantic v2 schema exports
│       ├── disaster.py       # Pydantic v2 models for disaster, metrics, sectors & shelters
│       ├── demand.py         # Pydantic v2 models for AI demand prediction request & response
│       ├── roads.py          # Pydantic v2 models for road segments, routing & convoys
│       ├── allocation.py     # Pydantic v2 models for LP optimizer, hubs & priority zones
│       └── reports.py        # Pydantic v2 models for SITREP & live updates feed
├── test_endpoints.py         # Automated test suite using TestClient
├── requirements.txt          # Python dependencies
└── README.md                 # Setup & running instructions
```

---

## 2. API Endpoints

| Method | Endpoint | Description | Payload / Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service health status | None |
| `GET` | `/api/v1/disaster/current` | Active cyclone & flash flood telemetry | None |
| `GET` | `/api/v1/metrics/overview` | District-wide overview KPI cards | None |
| `GET` | `/api/v1/sectors` | Vulnerable sectors list | Query: `severity`, `search` |
| `GET` | `/api/v1/sectors/{id}` | Specific sector details by ID | Path: `id` |
| `GET` | `/api/v1/shelters` | Relief shelter facilities list | Query: `search` |
| `GET` | `/api/v1/shelters/{id}` | Specific shelter facility details by ID | Path: `id` |
| `POST` | `/api/v1/demand/predict` | **AI Disaster Demand Prediction & Inventory Gap Analysis** | JSON Body: Disaster parameters & available inventory |
| `GET` | `/api/v1/roads/status` | Road network flood status & summary | Query: `status`, `search` |
| `GET` | `/api/v1/roads/{road_id}` | Specific road telemetry & elevation profile | Path: `road_id` |
| `GET` | `/api/v1/roads/convoys` | Active delivery convoys telemetry | Query: `status` |
| `POST` | `/api/v1/roads/analyze-route` | **Flood-aware Dijkstra shortest-time route analysis** | JSON Body: Origin, destination, vehicle type, surge |
| `POST` | `/api/v1/roads/reroute` | **Reroute active ground convoy around blocked roads** | JSON Body: `convoy_id`, `avoid_road_ids` |
| `GET` | `/api/v1/allocation/schedule` | Stockpile allocation schedule & KPIs | None |
| `GET` | `/api/v1/allocation/distribution` | Resource distribution summary & category share | None |
| `GET` | `/api/v1/allocation/inventory` | Strategic supply hub stock & safety buffers | Query: `hub_id` |
| `POST` | `/api/v1/allocation/inventory/transfer` | Request emergency stock transfer | JSON Body: `hub_id`, `item_name`, `requested_units` |
| `GET` | `/api/v1/allocation/priorities` | AI-ranked critical priority locations | None |
| `POST` | `/api/v1/allocation/priorities/{id}/dispatch` | Dispatch emergency intervention order | Path: `id` |
| `POST` | `/api/v1/allocation/optimize` | **SciPy HiGHS LP multi-commodity resource optimizer** | JSON Body: `commodity`, `objective`, `hub_ids` |
| `GET` | `/api/v1/reports/updates` | Live crisis updates feed (SITREP stream) | Query: `type` (`ALL`, `CRITICAL`, `AI`, `SUCCESS`) |
| `GET` | `/api/v1/reports/sitrep/latest` | Structured official Situation Report (SITREP #07) | None |
| `GET` | `/api/v1/reports/sitrep/export` | Downloadable SITREP file stream | Query: `format` (`csv` or `pdf`) |

---

## 3. Model Training & Evaluation Metrics

The displacement prediction model was trained using a reproducible, controlled **synthetic disaster dataset** (2,500 scenarios, 80/20 train/test split, random seed 42) based on demographic population scales, meteorological rainfall projections, coastal proximity, and terrain elevation damping.

### Evaluated Model Performance on Test Set:
- **Algorithm:** `RandomForestRegressor (n_estimators=100, max_depth=12)`
- **Mean Absolute Error (MAE):** `6,270.64` civilians
- **Root Mean Squared Error (RMSE):** `8,817.10` civilians
- **Coefficient of Determination ($R^2$):** `0.9795`

> **Notice:** The model is trained on reproducible synthetic training data for simulation benchmarking and software architecture prototyping. It is not certified for clinical or operational live catastrophe deployment.

To retrain the model and re-evaluate metrics at any time:
```powershell
python app/ml/train.py
```

---

## 4. Setup and Execution Instructions (PowerShell)

### Step 1: Navigate to the Backend Directory
```powershell
cd C:\Users\admin\Downloads\PROJECT_SHELTER\backend
```

### Step 2: Install Dependencies
```powershell
pip install -r requirements.txt
```

### Step 3: Start the FastAPI Server on Port 8000
```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

---

## 5. Run Automated Test Suite
```powershell
python test_endpoints.py
```

Interactive Docs: **http://127.0.0.1:8000/docs**
