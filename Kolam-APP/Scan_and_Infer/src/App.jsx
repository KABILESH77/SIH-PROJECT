import React, { useState } from 'react';
import { Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import RegionalTypeInfo from './components/RegionalTypeInfo';
import ResultsDisplay from './components/ResultsDisplay';
import { analyzeWithGemini } from './services/geminiService';
import { analyzeWithMistral, checkIfKolam } from './services/mistralService';
import { makeFinalDecision } from './services/decisionEngine';
import './App.css';

// Image validation utility
const validateImage = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Please upload JPEG, PNG, or WebP');
  }
  if (file.size > maxSize) {
    throw new Error('File too large. Maximum size is 5MB');
  }
  return true;
};

// Convert file to base64
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleImageSelect = (file) => {
    try {
      validateImage(file);
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setError(null);
      setResults(null);
    } catch (err) {
      setError(err.message);
      setImage(null);
      setPreview(null);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);
    setProgress(0);

      try {
      setProgress(10);
        // First step: quick Kolam sanity-check using Mistral only
        // Try backend first, then fall back to client-side Mistral if backend unavailable
        let kolamOk = false;
        let kolamInfo = null;

        try {
          const fdCheck = new FormData();
          fdCheck.append('image', image);
          const respCheck = await fetch('http://127.0.0.1:5001/api/check-kolam', { method: 'POST', body: fdCheck });
          if (respCheck.ok) {
            const j = await respCheck.json();
            kolamInfo = j;
            // treat positive isKolam OR confidence >= 50 as okay
            if (j.isKolam === true || (typeof j.confidence === 'number' && j.confidence >= 50)) {
              kolamOk = true;
            }
          } else {
            console.warn('Backend check-kolam failed, will try client Mistral directly');
            throw new Error('backend check-kolam failed');
          }
        } catch (e) {
          // backend not available — fall back to client-side check
          try {
            const base64 = await fileToBase64(image);
            const j = await checkIfKolam(base64);
            kolamInfo = j;
            if (j.isKolam === true || (typeof j.confidence === 'number' && j.confidence >= 50)) {
              kolamOk = true;
            }
          } catch (e2) {
            // if this fails we can't perform the pre-check — allow continue but warn
            console.warn('Mistral kolam pre-check failed:', e2);
            kolamOk = true; // allow processing to continue, but we could also choose to stop
          }
        }

        if (!kolamOk) {
          setError('Uploaded image does not look like a Kolam. Please upload a Kolam image to proceed.');
          setLoading(false);
          setProgress(0);
          return;
        }

      // Prefer local backend combined endpoint (if running) — it includes ML model prediction + dual LLM checks.
      const fd = new FormData();
      fd.append('image', image);

      let apiResp = null;
      try {
        const resp = await fetch('http://127.0.0.1:5001/api/combined', { method: 'POST', body: fd });
        if (!resp.ok) throw new Error(`Backend returned ${resp.status}`);
        apiResp = await resp.json();
      } catch (err) {
        // If backend isn't available, fall back to client-side LLM calls
        console.warn('Backend combined endpoint failed — falling back to client LLMs:', err);
        const base64 = await fileToBase64(image);
        setProgress(20);

        const geminiPromise = analyzeWithGemini(base64).then(result => {
          setProgress(prev => prev + 30);
          return result;
        });

        const mistralPromise = analyzeWithMistral(base64).then(result => {
          setProgress(prev => prev + 30);
          return result;
        });

        const [geminiResult, mistralResult] = await Promise.all([
          geminiPromise,
          mistralPromise
        ]);

        setProgress(90);

        const finalDecision = makeFinalDecision(geminiResult, mistralResult);

        apiResp = {
          ml: { label: finalDecision.finalType || null, confidence: finalDecision.confidence || null },
          gemini: geminiResult,
          mistral: mistralResult,
          final: finalDecision
        };
      }

      setProgress(100);
      // If backend returned a ready-made final object, prefer computing final using decisionEngine so ML is included
      const finalDecision = makeFinalDecision(apiResp.gemini, apiResp.mistral, apiResp.ml || null);
      setResults({ gemini: apiResp.gemini, mistral: apiResp.mistral, final: finalDecision });

    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
      console.error('Analysis error:', err);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  const handleReset = () => {
    setImage(null);
    setPreview(null);
    setResults(null);
    setError(null);
    setProgress(0);
  };

  const handleExport = () => {
    if (!results) return;
    
    const exportData = {
      timestamp: new Date().toISOString(),
      imageName: image.name,
      analysis: {
        finalClassification: results.final.finalType,
        confidence: results.final.confidence,
        region: results.final.regionalInfo?.region,
        detectedFeatures: results.final.detectedFeatures,
        characteristics: results.final.characteristics,
        geminiAnalysis: {
          type: results.gemini.regionalType,
          confidence: results.gemini.confidence,
          features: results.gemini.detectedFeatures
        },
        mistralAnalysis: {
          type: results.mistral.regionalType,
          confidence: results.mistral.confidence,
          features: results.mistral.detectedFeatures
        }
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `regional-pattern-analysis-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-container">
      <div className="app-wrapper">
        {/* Header */}
        <header className="app-header">
          <h1 className="app-title">
            🎨 Regional Kolam Classifier
          </h1>
          <p className="app-subtitle">
            Identify traditional Indian floor art patterns from 6 regions
          </p>
          <p className="app-types">
            Alpana • Aripan • Aipan • Jhoti • Muggu • Kolam
          </p>
        </header>

        {/* Main Content Grid */}
        <div className="main-grid">
          {/* Left Column - Upload & Actions */}
          <div className="left-column">
            <ImageUploader 
              onImageSelect={handleImageSelect}
              preview={preview}
              disabled={loading}
            />

            {/* File Info */}
            {image && (
              <div className="file-info">
                <p><strong>File:</strong> {image.name}</p>
                <p><strong>Size:</strong> {(image.size / 1024).toFixed(2)} KB</p>
                <p><strong>Type:</strong> {image.type}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="button-group">
              <button
                onClick={handleAnalyze}
                disabled={!image || loading}
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <Loader2 className="btn-icon animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>🔍 Classify Regional Pattern</>
                )}
              </button>
              
              {(image || results) && (
                <button
                  onClick={handleReset}
                  disabled={loading}
                  className="btn btn-secondary"
                >
                  <RefreshCw className="btn-icon" />
                  Reset
                </button>
              )}
            </div>

            {/* Progress Bar */}
            {loading && progress > 0 && (
              <div className="progress-container">
                <div className="progress-header">
                  <span className="progress-label">Processing with AI models...</span>
                  <span className="progress-percentage">{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="progress-status">
                  {progress < 30 && "Uploading image..."}
                  {progress >= 30 && progress < 60 && "Analyzing with Gemini AI..."}
                  {progress >= 60 && progress < 90 && "Analyzing with Mistral AI..."}
                  {progress >= 90 && "Comparing results..."}
                </p>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="alert alert-error">
                <AlertCircle className="alert-icon" />
                <div>
                  <p className="alert-title">Error</p>
                  <p className="alert-message">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Info Sidebar */}
          <div>
            <RegionalTypeInfo />
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <ResultsDisplay 
            results={results} 
            onExport={handleExport}
          />
        )}

        {/* Footer */}
        <footer className="app-footer">
          <div className="footer-content">
            <p className="footer-main">
              Built with React • Powered by Gemini & Mistral AI
            </p>
            <p className="footer-note">
              Classifies 6 regional Indian floor art patterns using dual AI analysis
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;