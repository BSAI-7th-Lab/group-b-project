# group-b-project
# FabricVision – Complete Project Setup

## Overview

FabricVision is an AI-based fabric defect detection system that compares a baseline YOLOv8 model with a PSO-optimized YOLOv8 model. The system includes a frontend interface connected to a FastAPI backend for image processing, defect detection and model comparison.

## Requirements

- Python 3.10
- Node.js and npm
- Git
- VS Code (optional)

## 1. Clone the Repository

```bash
git clone -b test_project https://github.com/BSAI-7th-Lab/group-b-project.git
cd group-b-project
```

Open the downloaded project folder in VS Code.

## 2. Backend Setup

Open the first terminal and run the following commands using Windows Command Prompt:

```cmd
cd inference
py -3.10 -m venv .venv
.venv\Scripts\activate
pip install --default-timeout=120 -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

Keep this terminal running.

## 3. Frontend Setup

Open a second terminal in the project root directory (the folder containing package.json).

```cmd
npm install
set INFERENCE_API_URL=http://127.0.0.1:8000
npm run dev
```

Open the local URL displayed in the terminal.

## 4. Testing the Project

1. Ensure both frontend and backend servers are running.
2. Open the frontend in a browser.
3. Navigate to the defect detection page.
4. Upload a fabric image in JPG or PNG format.
5. Select the baseline or PSO-optimized model.
6. Run detection and view the results.
7. Use the comparison page to compare model performance.

## 5. Trained Models

Both trained model weights are included in the inference/Deployment_Models directory:

- baseline_best.pt
- pso_optimized_best.pt

No additional model training is required for inference.

## 6. Project Structure

```text
group-b-project/
├── inference/
│   ├── Deployment_Models/
│   ├── main.py
│   ├── model_loader.py
│   ├── predictor.py
│   └── requirements.txt
├── src/
├── public/
├── package.json
├── package-lock.json
├── vite.config.ts
├── run_frontend.bat
└── README.md
```

The runnable frontend is located at the project root, while the runnable backend is located in the inference directory.

## 7. Running Again

After the initial installation, the provided startup scripts can be used:

- Backend: inference/run_backend.bat
- Frontend: run_frontend.bat

## 8. Troubleshooting

- If dependency installation times out, retry with a stable internet connection.
- Ensure sufficient disk space before installing dependencies.
- Ensure the backend is running on port 8000 before performing detection.
- Use the frontend URL displayed in the terminal.

## Testing Branch

The test_project branch contains the complete application files and trained models for project demonstration and evaluation.

The original application was tested successfully. A fresh dependency installation from this branch has not been fully verified.