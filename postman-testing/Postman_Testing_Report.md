# FabricVision -- Postman API Testing Report

## 1. Introduction

This report documents the API testing carried out for the FabricVision
project using Postman. The purpose of testing was to verify that the
Python inference service works, that the frontend API can communicate
with the inference service, and that the Baseline and PSO-Optimized
YOLOv8n models can be compared through the application API.

## 2. Testing Environment

  Component              Details
  ---------------------- --------------------------------------------
  API testing tool       Postman
  Python inference API   `http://127.0.0.1:8000`
  Frontend API           `http://localhost:8080`
  Inference framework    FastAPI
  Detection models       Baseline YOLOv8n and PSO-Optimized YOLOv8n
  Request formats        GET and POST
  Image upload format    Multipart form-data

Both the Python inference server and the frontend development server
were running during the tests.

## 3. APIs Tested

### 3.1 Python Inference API

#### Test 1: Health Check

-   **Method:** GET
-   **Endpoint:** `http://127.0.0.1:8000/health`
-   **Purpose:** Check whether the Python inference API is running and
    whether the models have loaded.
-   **Result:** Successful.
-   **Observed response:**

``` json
{
  "status": "ok",
  "models_loaded": ["baseline", "pso"]
}
```

This confirmed that the inference service was available and both models
were loaded.

#### Test 2: Baseline Model Prediction

-   **Method:** POST
-   **Endpoint:** `http://127.0.0.1:8000/predict`
-   **Purpose:** Send an image to the inference API and obtain
    object-detection results from the Baseline YOLOv8n model.
-   **Request:** Multipart form-data containing the image and the
    Baseline model selection, along with the configured confidence and
    IoU thresholds where supplied.
-   **Result:** Successful.
-   **Verification:** Postman returned a prediction response from the
    Baseline model.

#### Test 3: PSO-Optimized Model Prediction

-   **Method:** POST
-   **Endpoint:** `http://127.0.0.1:8000/predict`
-   **Purpose:** Send an image to the inference API and obtain
    object-detection results from the PSO-Optimized YOLOv8n model.
-   **Request:** Multipart form-data containing the image and the PSO
    model selection, along with the configured confidence and IoU
    thresholds where supplied.
-   **Result:** Successful.
-   **Verification:** Postman returned a prediction response from the
    PSO-Optimized model.

### 3.2 Frontend API

#### Test 4: Frontend Health Check

-   **Method:** GET
-   **Endpoint:** `http://localhost:8080/api/health`
-   **Purpose:** Verify the frontend server and its connection to the
    Python inference service.
-   **Result:** Successful.
-   **Observed response:**

``` json
{
  "server": "ok",
  "inference": "online",
  "models_loaded": ["baseline", "pso"],
  "max_upload_mb": 10
}
```

The `server` value confirmed that the frontend API was responding. The
`inference` value of `online` confirmed that it could reach the Python
inference service.

#### Test 5: Get Available Models

-   **Method:** GET
-   **Endpoint:** `http://localhost:8080/api/models`
-   **Purpose:** Retrieve the available detection models and their
    displayed configuration details.
-   **Result:** Successful.
-   **Observed model information:**

  Model ID     Model name                Epochs Optimizer     Test mAP50
  ------------ ----------------------- -------- ----------- ------------
  `baseline`   Baseline YOLOv8n              50 AdamW              90.09
  `pso`        PSO-Optimized YOLOv8n         50 AdamW              90.35

The endpoint returned information for both models. The displayed Test
mAP50 difference is 0.26 percentage points in favor of the PSO-Optimized
model.

#### Test 6: Compare Both Models

-   **Method:** POST
-   **Endpoint:** `http://localhost:8080/api/compare`
-   **Purpose:** Submit one image and run detection using both models so
    their results can be compared.
-   **Request:** Multipart form-data with the following fields:

  Key       Type   Value
  --------- ------ --------------------------------
  `image`   File   Test image selected in Postman
  `conf`    Text   `0.25`
  `iou`     Text   `0.45`

-   **Result:** Successful.
-   **Verification:** The response returned comparison settings and
    separate result entries for `baseline` and `pso`.

The frontend `/api/compare` endpoint expects the uploaded image field to
be named `image`. It forwards the image to the Python inference service
for both models and returns their results separately.

## 4. Summary of Test Results

    No. API test                Method   Result
  ----- ----------------------- -------- ------------
      1 Python health check     GET      Successful
      2 Baseline prediction     POST     Successful
      3 PSO prediction          POST     Successful
      4 Frontend health check   GET      Successful
      5 Get available models    GET      Successful
      6 Compare both models     POST     Successful

All six planned Postman tests were completed successfully according to
the test results observed during the testing session. Refer to the
accompanying screenshots for the actual Postman requests, response
bodies, and status codes.

## 5. Issues Encountered and Resolution

During the frontend comparison test, the API initially returned:

``` json
{
  "error": "No image file was provided (field name: image)."
}
```

The cause was a mismatch or configuration issue in the multipart
form-data image field. The frontend parser reads the uploaded image
using the exact field name `image`. The Postman request was corrected to
use `image` with the field type set to **File**, and the request was
then tested successfully.

Postman should automatically generate the multipart `Content-Type`
header and boundary. A manually entered JSON content-type header should
not be used for this file-upload request.

## 6. Files Included in This Folder

-   `FabricVision_Postman_Collection.json` -- exported Postman
    collection containing the saved API requests.
-   `screenshots/` -- screenshots of the tested requests and their
    responses.
-   `Postman_Testing_Report.md` -- this testing report.

## 7. Conclusion

Postman was used to test the Python inference API and the frontend API.
The tests covered service availability, model loading, individual
predictions using the Baseline and PSO-Optimized models, retrieval of
model information, and comparison of both models using an uploaded
image.

The successful tests verified the main API communication and inference
workflows used by the FabricVision application. The Postman collection
and screenshots are included as supporting evidence.
