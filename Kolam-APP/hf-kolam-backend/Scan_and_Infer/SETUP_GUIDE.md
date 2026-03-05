# Scan and Infer - Regional Kolam Classifier

A hybrid AI system that combines Machine Learning with dual LLM validation (Gemini + Mistral) to classify and analyze regional Indian floor art patterns with 98.15% accuracy.

## Features

- **98.15% Accurate ML Model** - EfficientNetB0 trained on 6 regional Kolam types
- **Dual AI Validation** - Google Gemini + Mistral AI cross-validation
- **Smart Pre-check** - CV heuristics to reduce API costs
- **Regional Pattern Database** - Comprehensive info on all 6 traditional styles
- **Modern Tech Stack** - Vite + React 19 + Flask + TensorFlow

## Supported Regional Patterns

1. **Aipan** (Uttarakhand) - Himalayan ritual art with vertical line patterns
2. **Alpana** (West Bengal) - Bengali floor art with owl and fish motifs
3. **Aripan** (Bihar) - Tantric geometric patterns and yantras
4. **Jhoti Chita** (Odisha) - Elephant motifs and Patta Chitra influences
5. **Kolam** (Tamil Nadu) - Dot-based symmetrical designs
6. **Muggu** (Andhra Pradesh) - Rangoli with mathematical precision

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- Gemini API Key (https://makersuite.google.com/app/apikey)
- Mistral API Key (https://console.mistral.ai/api-keys/)

### Backend Setup

```powershell
# Navigate to backend folder
cd Scan_and_Infer/backend

# Install Python dependencies
pip install -r requirements.txt

# Configure API keys in .env file
# Edit backend/.env and add your API keys

# Start Flask server (runs on port 5001)
python app.py
```

### Frontend Setup

```powershell
# Navigate to Scan_and_Infer folder
cd Scan_and_Infer

# Install dependencies (already done if you see node_modules)
npm install

# Configure API keys in .env file
# Edit .env and add your API keys

# Start Vite dev server (runs on port 5173)
npm run dev
```

## API Endpoints

**Backend runs on http://127.0.0.1:5001**

- `GET /api/health` - Health check
- `POST /api/predict` - ML model prediction only
- `POST /api/combined` - ML + Gemini + Mistral combined analysis
- `POST /api/check-kolam` - Quick Kolam validation with CV heuristics
- `GET /api/model-info` - Model metadata and performance stats

## Model Performance

- **Test Accuracy**: 98.15%
- **Test Loss**: 0.0729
- **Architecture**: EfficientNetB0 (fine-tuned)
- **Total Parameters**: 4.2M
- **Training**: 30 epochs + 10 fine-tuning
- **Input Size**: 224×224×3

## Technology Stack

### Frontend

- **Vite** - Fast build tool
- **React 19** - UI framework
- **Axios** - HTTP client
- **Lucide Icons** - Icon library

### Backend

- **Flask** - Python web framework
- **TensorFlow 2.12+** - ML framework
- **OpenCV/Pillow** - Image processing
- **NumPy** - Numerical computing
- **scikit-learn** - ML utilities

### AI Services

- **Google Gemini** - Vision AI for validation
- **Mistral AI** - Text analysis and classification

## Project Structure

```
Scan_and_Infer/
├── backend/
│   ├── app.py                 # Flask server (657 lines)
│   ├── saved_model/           # Trained Keras model
│   ├── checkpoints/           # Training checkpoints
│   ├── evaluate_model.py      # Model evaluation
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Backend config
├── src/
│   ├── components/            # React components
│   ├── services/              # API services
│   │   ├── geminiService.js
│   │   ├── mistralService.js
│   │   ├── decisionEngine.js
│   │   └── analysisPrompts.js
│   ├── data/
│   │   └── regionalPatterns.js # Pattern database
│   └── App.jsx                # Main app
├── package.json
├── vite.config.js
└── .env                       # Frontend config
```

## Usage

1. Start backend: `cd backend && python app.py`
2. Start frontend: `npm run dev`
3. Open browser: http://localhost:5173
4. Upload Kolam image (JPEG/PNG/WebP, max 5MB)
5. Click "Analyze Pattern"
6. View results with ML prediction + dual AI validation

## Environment Variables

### Frontend (.env)

```
VITE_API_URL=http://127.0.0.1:5001
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_MISTRAL_API_KEY=your_mistral_api_key
```

### Backend (backend/.env)

```
MODEL_PATH=saved_model
GEMINI_API_KEY=your_gemini_api_key
MISTRAL_API_KEY=your_mistral_api_key
```

## Notes

- Backend must be running for full functionality
- Frontend can work standalone with client-side AI if backend is unavailable
- CV heuristics reduce LLM API calls to save costs
- Model supports 224×224 RGB images

## License

MIT
