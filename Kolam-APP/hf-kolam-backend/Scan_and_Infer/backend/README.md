# Hybrid backend (Flask) — ML model + dual LLM checks

This backend exposes endpoints to run your Keras SavedModel on uploaded images and to do a dual-check with Gemini and Mistral.

Files added

- app.py — main Flask app
- requirements.txt — Python dependencies

## Basic usage

1. Put your Keras SavedModel directory at `hybrid/backend/saved_model` (or set `MODEL_PATH` env var).
2. Optionally add `saved_model/class_names.json` containing the class names in model index order.
3. Create an env file (or set environment variables):
   - GEMINI_API_KEY — Google Generative Language API key
   - MISTRAL_API_KEY — Mistral API key
   - (Optional) MODEL_PATH — custom path to model, e.g. /data/saved_model

Example `.env` (do NOT commit real keys):

GEMINI_API_KEY=your_gemini_key_here
MISTRAL_API_KEY=your_mistral_key_here
MODEL_PATH=saved_model

Install & run (in the `hybrid/backend` folder):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

## API endpoints

- GET /api/health — simple health check
- POST /api/predict — multipart form upload, key `image` — returns model prediction and per-class probabilities
- POST /api/combined — multipart form upload, key `image` — returns ML prediction, Gemini/Mistral responses, combined final decision
- POST /api/check-kolam — multipart form upload, key `image` — quick check whether the image depicts a Kolam.
  Implementation note: the endpoint now runs a small CV heuristic (edge density + symmetry) before calling Mistral. If the heuristic is highly confident it will short-circuit (no LLM call). Otherwise it calls Mistral and combines heuristic + LLM scores. Returns {isKolam: true|false, confidence: 0-100, reason, heuristic, raw_mistral}
- GET /api/model-info — return whether the model is loaded, class names, training summary and a small model summary (layer count)

## Example curl

```bash
curl -X POST -F "image=@/path/to/img.jpg" http://127.0.0.1:5001/api/combined
```

## Notes and caveats

- The server expects the model to accept a (1,224,224,3) image with float32 values in 0–255 range.
- The loader is resilient — it will detect nested saved_model folders and will prefer `model.keras` if present. If a SavedModel isn't found but a checkpoint exists (e.g. `checkpoints/checkpoints/best_model.weights.h5`), the backend will attempt to rebuild an EfficientNetB0-based model and load the checkpoint weights automatically.
- Gemini/Mistral calls ask the LLMs to produce compact JSON, but parsing may fail for unexpected outputs — the server returns raw data when parsing fails so you can inspect it.
- For production use, host keys securely and run behind TLS.

## Developer tools

- `test_client.py` — a tiny script to query `/api/model-info`, `/api/predict` and `/api/combined`. Example:

```powershell
python test_client.py --model-info
python test_client.py --predict ..\path\to\image.jpg
python test_client.py --combined ..\path\to\image.jpg
python test_client.py --check-kolam ..\path\to\image.jpg
```

## Evaluation Metrics (Precision / Recall / F1 / Confusion Matrix)

To generate extended evaluation metrics for your saved model, prepare a test dataset organized by class:

```
test_dataset/
  Aipan_Uttarakhand/    *.jpg|*.png
  Alpana_West_Bengal/   *.jpg|*.png
  Aripan_Bihar/         *.jpg|*.png
  Jhoti_Chita_Orissa/   *.jpg|*.png
  Kolam_Tamil_Nadu/     *.jpg|*.png
  Muggu_Andhra_Pradesh/ *.jpg|*.png
```

Then run:

```powershell
pip install -r backend/requirements.txt
python backend/evaluate_model_metrics.py --model saved_model/saved_model/model.keras --data-dir test_dataset --output backend/model_detailed_metrics.txt --confusion-matrix backend/confusion_matrix.png
```

Outputs:

- `backend/model_detailed_metrics.txt` — macro/micro/weighted F1, precision, recall, per-class classification report, numeric confusion matrix
- `backend/confusion_matrix.png` — heatmap (if `matplotlib` available)

If `saved_model/saved_model/class_names.json` exists it sets class ordering; otherwise folder names (alphabetical) are used.
