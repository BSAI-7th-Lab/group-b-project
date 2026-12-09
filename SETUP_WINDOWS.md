# FabricVision AI — Connect frontend + backend in VS Code (Windows)

The frontend is **React + TypeScript + TanStack Start + Vite**. The backend is **Python FastAPI + Ultralytics YOLO**. Both checkpoints have been copied to `inference/Deployment_Models/`.

## 1. Open project

Extract this zip and open the **pixel-perfect-replica-main** folder in VS Code (`File > Open Folder`).

## 2. Backend: VS Code Terminal 1 (PowerShell)

```powershell
cd inference
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Use `python -m venv .venv` instead of `py -3.11 -m venv .venv` if Python 3.11 is not installed and your version is compatible. Installing PyTorch/Ultralytics may take a while. On first run, the backend loads both `.pt` files. Keep this terminal open.

**Verify backend:** visit `http://127.0.0.1:8000/health` — expected `models_loaded` includes `baseline` and `pso`. If not, check startup logs, package versions and the `.pt` paths.

## 3. Frontend: VS Code Terminal 2 (PowerShell)

From the root **pixel-perfect-replica-main** folder:

```powershell
npm install
npm run dev
```

Open the local URL that Vite prints (often `http://localhost:8080` or `http://localhost:5173`). **Do not** run only a static frontend: TanStack Start's server routes in `src/routes/api` are essential.

The supplied `.env` has `INFERENCE_API_URL=http://127.0.0.1:8000`. Restart `npm run dev` if `.env` is changed.

**Verify connection:** visit `http://localhost:<your Vite port>/api/health`. Expected `server: ok`, `inference: online`, and both models in `models_loaded`.

## 4. Test

Go to **Detect**, upload a JPG or PNG fabric image, choose Baseline/PSO and click Detect. Go to **Compare** to run both models on the same image.

## How requests flow

```
Browser -> React -> TanStack /api/detect or /api/compare
                  -> http://127.0.0.1:8000/predict (FastAPI)
                  -> YOLO checkpoint -> JSON -> React detections
```

Browser requests use same-origin `/api` endpoints; the frontend server proxies to FastAPI, so browser CORS setup is not needed for this local arrangement.

## Troubleshooting

- `inference: not_configured`: `.env` must be in project root; restart frontend server.
- `inference: offline`: ensure FastAPI is running on port 8000; check backend logs and `http://127.0.0.1:8000/health`.
- `models_loaded: []`: inspect `inference/Deployment_Models` and backend startup errors. Files should be `baseline_best.pt` and `pso_optimized_best.pt`.
- `npm install` dependency conflict: use a suitable Node LTS version compatible with the dependencies. Avoid switching to a Vite-only SPA config: this project relies on TanStack server endpoints.
- Backend port already in use: change the Uvicorn `--port`, then update `INFERENCE_API_URL` in `.env` and restart frontend.
- `py -3.11` not recognized: install Python 3.11, or use your supported `python` command.

Note: existing Performance/Dataset/PSO display information is defined in frontend code and is not automatically recomputed from these model weights. The Detect and Compare pages use actual FastAPI inference when the service is online.
