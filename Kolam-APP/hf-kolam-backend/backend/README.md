# Unified Kolam Backend

This unified backend serves all Kolam generators:
- Aipan Kolam
- Hridaya Kolam  
- Chowkpurana Kolam
- Alpona Generator
- Aripan-Gen Kolam Animator
- Kolam Trace
- Jothi Kolam
- Kolam Chatbot
- Scan & Infer

## Setup

1. Install Python dependencies:
```bash
cd ../Aipan-Kolam
pip install -r requirements.txt
```

2. Install Aripan-Gen dependencies:
```bash
cd ../backend/aripan_gen
pip install -r requirements.txt
```

## Run the Backend

From the `backend` directory:

```bash
python app.py
```

Or from the project root:

```bash
start-backend.bat
```

The unified backend will start on `http://localhost:5001`

## API Endpoints

### Aipan Kolam
- `POST /generate` - Generate Aipan art
- `GET /generate-stream` - Streaming generation
- `GET /presets` - Get available presets

### Hridaya Kolam
- `GET /hridaya/generate_kolam` - Generate Hridaya kolam

### Chowkpurana Kolam
- `GET /chowkpurana/generate_stream` - Generate Chowkpurana rangoli
- `GET /chowkpurana/presets` - Get presets

### Alpona Generator
- `GET /api/alpona/health` - Health check
- `GET /api/alpona/patterns` - Get available patterns
- `POST /api/alpona/generate` - Generate Alpona
- `POST /api/alpona/generate-step` - Step-by-step generation
- `POST /api/alpona/download` - Download generated image

### Aripan-Gen Kolam Animator
- `POST /api/aripan/generate_frame` - Generate animation frame
- `GET /api/aripan/presets` - Get available presets
- `GET /api/aripan/health` - Health check

### Kolam Trace
- `POST /trace/process` - Process kolam image tracing
- `GET /trace/health` - Health check

## Frontend

The React frontend is built and served from the `build` directory. To serve it:

```bash
npx serve -s build -l 3000
```

Or use any static file server to serve the `build` directory on port 3000.
