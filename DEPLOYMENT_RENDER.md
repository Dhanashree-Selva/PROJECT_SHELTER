# Deploying PROJECT SHELTER on Render

This repository is pre-configured with a **Render Blueprint** (`render.yaml`) that deploys both services together:
1. **`project-shelter-api`** — FastAPI + Scikit-Learn + SciPy HiGHS backend (`Web Service`)
2. **`project-shelter-web`** — React + Vite dashboard (`Static Site`)

---

## Step 1: Push `PROJECT_SHELTER` to a GitHub Repository

> **Important:** Initialize Git **inside** `C:\Users\admin\Downloads\PROJECT_SHELTER` (the `.gitignore` file is already configured to exclude `.venv/`, `node_modules/`, `dist/`, and `__pycache__/`).

```powershell
cd C:\Users\admin\Downloads\PROJECT_SHELTER
git init
git branch -M main
git add .
git commit -m "Deploy PROJECT SHELTER fullstack app for Render"
```

Create a new repository on GitHub (e.g., `PROJECT_SHELTER`), then push:

```powershell
git remote add origin https://github.com/<YOUR_USERNAME>/PROJECT_SHELTER.git
git push -u origin main
```

---

## Step 2: Deploy via Render Blueprint (`render.yaml`)

1. Sign in to [https://dashboard.render.com/](https://dashboard.render.com/).
2. Click **New +** → **Blueprint**.
3. Connect your GitHub account and select your `PROJECT_SHELTER` repository.
4. Render automatically detects `render.yaml` and creates:
   - **`project-shelter-api`**
     - Root Directory: `backend`
     - Build Command: `pip install --upgrade pip && pip install -r requirements.txt && python app/ml/train.py`
     - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
     - Health Check: `/api/v1/health`
   - **`project-shelter-web`**
     - Root Directory: `frontend`
     - Build Command: `npm ci && npm run build`
     - Publish Directory: `dist`
     - Auto-injected `VITE_API_BASE_URL` pointing to `project-shelter-api`
5. Click **Apply** to start building and deploying both services.

---

## Step 3: Verify Your Live Deployment

- **Backend Health Check:** `https://<your-api-service>.onrender.com/api/v1/health`
- **Swagger API Docs:** `https://<your-api-service>.onrender.com/docs`
- **Frontend Dashboard:** `https://<your-web-service>.onrender.com`

> **Note on Render Free Tier:** Free Web Services spin down after 15 minutes of inactivity. The first request after idle may take ~30–50 seconds while the backend wakes up; the frontend automatically pings `/api/v1/health` on load and falls back cleanly until the API responds.
