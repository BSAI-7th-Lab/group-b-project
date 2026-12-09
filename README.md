# group-b-project
# FabricVision – Frontend and Backend Integration

## Project Overview
FabricVision is an AI-based fabric defect detection system. The frontend is connected to a FastAPI backend through REST APIs to allow image uploading, defect detection and result visualization.

## Technologies Used
- React, TypeScript and Vite
- Python, FastAPI and Uvicorn
- YOLOv8
- Particle Swarm Optimization (PSO)
- REST APIs and Postman

## Prerequisites
- Python 3.10
- Node.js and npm
- Git

## Step 1: Download the Project
Clone the repository and switch to the frontend-backend-integration branch.

```bash
git clone <https://github.com/BSAI-7th-Lab/group-b-project.git>
cd group-b-project
git checkout frontend-backend-integration
```
Open the folder containing package.json in VS Code.

## Step 2: Backend Setup
Open the first terminal in VS Code.

```powershell
cd backend
py -3.10 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```
Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

## Step 3: Frontend Setup
Open a second terminal in the project root containing package.json.

```powershell
npm install
$env:INFERENCE_API_URL="http://127.0.0.1:8000"
npm run dev
```
Frontend URL: http://localhost:8080/

If Vite displays a different port, use the URL shown in the terminal.

## Step 4: Testing the Application
1. Keep both frontend and backend terminals running.
2. Open the frontend URL in the browser.
3. Upload a fabric image in JPG or PNG format (maximum 10 MB).
4. Select the available detection model and parameters.
5. Run detection and view the results.

## API Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Check service availability |
| POST | /api/detect | Perform fabric defect detection |
| POST | /api/compare | Compare detection models |
| GET | /api/models | Retrieve available models |
| GET | /api/metrics | Retrieve model metrics |
| POST | /predict | Backend inference |
| GET | /health | Backend health check |

## Integration Workflow
Frontend → API Proxy → FastAPI Backend → YOLO Model → JSON Response → Frontend Results

The frontend sends image data using FormData. The backend processes the image and returns detection results to the frontend.

## API Testing
Postman was used to verify API requests, response data and successful communication between services.

## Contribution
Fatma Bashir – Frontend and backend integration, API connectivity, troubleshooting and API verification.
