# Kolam Chat - AI-Powered Kolam Recognition Chatbot

A responsive chatbot application that identifies Kolam patterns using ML and provides detailed information via Gemini AI.

## Features

- 📸 Image upload for Kolam recognition
- 🤖 ML model integration for Kolam type prediction
- 💬 AI-powered chatbot using Gemini API with Mistral fallback
- 📱 Responsive design for all devices
- 🎨 Context-aware responses focused on Kolam traditions

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- ML model running on http://192.168.1.8:5000
- Gemini API key

### Installation

1. Install dependencies:
```bash
npm install
cd client && npm install
cd ..
```

2. Configure environment variables:
   - Copy `.env` file and add your `GEMINI_API_KEY`

3. Run the application:
```bash
npm run dev
```

The server will run on `http://localhost:3000` and the client on `http://localhost:5173`.

## Project Structure

```
kolam-chat/
├── server/
│   ├── server.js          # Express server
│   ├── routes/            # API routes
│   └── services/          # ML & Gemini services
├── client/
│   └── src/
│       ├── components/    # React components
│       ├── App.jsx        # Main app
│       └── App.css        # Styles
└── package.json
```

## API Endpoints

- `POST /api/predict` - Upload Kolam image for prediction
- `POST /api/chat` - Get Kolam information from Gemini AI
