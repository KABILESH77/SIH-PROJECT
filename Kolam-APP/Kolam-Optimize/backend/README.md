# Python Backend Setup Guide

## Overview

The Python backend provides fast, algorithmic kolam analysis and generation using computer vision and computational geometry libraries.

## Features

- **Geometric Analysis**: Extract precise mathematical parameters using OpenCV and SciPy
- **Pattern Generation**: Generate kolam patterns algorithmically with NumPy and Shapely
- **Fast Processing**: Local processing without AI API calls
- **Traditional Styles**: Support for Sikku, Mandala, Muggu, and other kolam types

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## Installation

### 1. Navigate to backend directory

```bash
cd backend
```

### 2. Create virtual environment (recommended)

**Windows:**
```powershell
python -m venv venv
.\venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

## Running the Server

### Start the Flask API server

```bash
python app.py
```

The server will start on `http://localhost:5000`

### Verify it's running

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "healthy",
  "message": "Kolam API is running"
}
```

## API Endpoints

### 1. Health Check
```
GET /health
```

### 2. Analyze Kolam
```
POST /api/analyze
Content-Type: application/json

{
  "image": "data:image/png;base64,..."
}
```

**Response:**
```json
{
  "kolamType": "Sikku",
  "detectedInputs": {
    "dot_count_total": 25,
    "grid_type": "square",
    "grid_rows": 5,
    "grid_columns": 5,
    "number_of_petals": 8,
    "radial_symmetry_count": 4,
    ...
  }
}
```

### 3. Generate Kolam
```
POST /api/generate
Content-Type: application/json

{
  "constraints": {
    "dotCount": 25,
    "gridSize": "5x5",
    "symmetryType": "radial",
    "petalCount": 8
  },
  "kolamType": "Sikku",
  "detectedParams": {...}
}
```

**Response:**
```json
{
  "image": "data:image/png;base64,..."
}
```

### 4. Intelligent Reconstruction
```
POST /api/reconstruct
Content-Type: application/json

{
  "image": "data:image/png;base64,..
  "constraints": {
    "dotCount": 25,
    "gridSize": "5x5",
    "symmetryType": "radial",
    "petalCount": 8
  }
}
```

**Response:**
```json
{
  "analysis": {
    "kolamType": "Sikku",
    "detectedInputs": {...}
  },
  "generatedImage": "data:image/png;base64,..."
}
```

## Frontend Integration

The frontend automatically detects and uses the Python backend if available.

### Environment Variable

Create a `.env` file in the root directory:

```env
VITE_PYTHON_API_URL=http://localhost:5000
```

### Toggle Processing Engine

When the Python backend is running, users can switch between:
- **🐍 Python Backend**: Fast, algorithmic, local processing
- **🤖 Gemini AI**: Creative, AI-powered, cloud-based

## Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (React + Vite)         │
│   - Upload & Refine with Gemini AI     │
│   - Display & Product Mockups           │
└─────────────┬───────────────────────────┘
              │
              ├─────────────────────────────┐
              │                             │
    ┌─────────▼──────────┐      ┌──────────▼─────────┐
    │  Gemini AI API     │      │  Python Backend    │
    │  (Cloud)           │      │  (Local Flask)     │
    ├────────────────────┤      ├────────────────────┤
    │ • Image refinement │      │ • Geometric analysis│
    │ • AI analysis      │      │ • Pattern generation│
    │ • Creative recon   │      │ • Fast processing  │
    └────────────────────┘      └────────────────────┘
```

## Key Components

### 1. `kolam_analyzer.py`
- **KolamAnalyzer** class
- Computer vision-based analysis
- Detects dots, symmetry, petals, layers
- Analyzes line styles and characteristics

### 2. `kolam_generator.py`
- **KolamGenerator** class
- Algorithmic pattern generation
- Supports multiple kolam styles
- Applies symmetry transformations
- Generates smooth curves and loops

### 3. `app.py`
- Flask API server
- RESTful endpoints
- Image encoding/decoding
- Request validation

## Troubleshooting

### Port 5000 already in use

Change the port in `app.py`:
```python
app.run(host='0.0.0.0', port=5001, debug=True)
```

And update `.env`:
```env
VITE_PYTHON_API_URL=http://localhost:5001
```

### Module not found errors

Ensure virtual environment is activated and dependencies are installed:
```bash
pip install -r requirements.txt
```

### CORS errors

CORS is enabled by default. If issues persist, check Flask-CORS configuration in `app.py`.

## Development

### Running in Development Mode

```bash
python app.py
```

The server runs with debug mode enabled, providing:
- Auto-reload on code changes
- Detailed error messages
- Request logging

### Testing Endpoints

Use tools like `curl`, Postman, or Thunder Client to test endpoints.

**Example:**
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"image": "data:image/png;base64,..."}'
```

## Production Deployment

For production, use a production-ready WSGI server like Gunicorn:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## Performance

- **Analysis**: ~100-500ms per image
- **Generation**: ~200-800ms per pattern
- **Memory**: ~200MB baseline, scales with image size

## Supported Kolam Types

1. **Sikku** (Tamil Nadu) - Continuous loops
2. **Mandala** - Radial symmetry, circular patterns
3. **Muggu** (Andhra Pradesh) - Free-flowing patterns
4. **Jothi** - Flame/light patterns
5. **Aipan, Aripan, Chowkpurana, Alpona** - Regional variations

## Contributing

To add new kolam generation algorithms:

1. Extend `KolamGenerator` class in `kolam_generator.py`
2. Add new generation method (e.g., `generate_new_style_kolam`)
3. Update `generate_from_constraints` to route to new method
4. Update `classify_kolam_type` in `app.py` if needed

## License

Same as parent project

---

**Built with ❤️ using Python, OpenCV, NumPy, and Flask**
