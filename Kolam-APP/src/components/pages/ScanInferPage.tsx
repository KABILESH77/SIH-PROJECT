import React, { useState, useRef } from 'react';
import { 
  Loader2, 
  Upload, 
  Camera, 
  Eye, 
  Brain, 
  Sparkles, 
  MapPin, 
  CheckCircle, 
  AlertCircle,
  Download,
  RefreshCw,
  Zap
} from 'lucide-react';
import { REGIONAL_PATTERNS } from '@/services/scanInfer/regionalPatterns';
import { API_ENDPOINTS, getAuthHeader } from '@/config';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ScanInferPageProps {
  onPageChange?: (page: string) => void;
}

interface AIResult {
  regionalType: string;
  confidence: number;
  detectedFeatures?: string[];
  characteristics?: any;
  reasoning?: string;
  alternativePossibilities?: Array<{ type: string; probability: number; reason: string }>;
  apiSource?: string;
  isKolam?: boolean;
  timestamp?: string;
}

interface FinalDecision {
  finalType: string;
  confidence: number;
  reasoning: string;
  agreement: boolean;
  detectedFeatures: string[];
  characteristics: any;
  isKolam: boolean;
  regionalInfo: any;
  alternatives: Array<{ type: string; probability: number; reason: string }>;
  uncertain: boolean;
}

interface CulturalInfo {
  historicalContext: string;
  geographicLocations: string[];
  festivals: string[];
  drawingSteps: string[];
  mathematicalPattern: string;
  symbolism: string;
  materials: string[];
  source?: string;
}

interface MathematicalFeature {
  detected: boolean;
  confidence: number;
  description: string;
  [key: string]: any;
}

interface MathematicalFeatures {
  gridOfDots?: MathematicalFeature;
  symmetry?: MathematicalFeature;
  repetition?: MathematicalFeature;
  spatialReasoning?: MathematicalFeature;
}

interface Results {
  gemini: AIResult;
  mistral: AIResult;
  final: FinalDecision;
  ml?: { label: string; confidence: number };
  culturalInfo?: CulturalInfo | null;
  mathematicalFeatures?: MathematicalFeatures;
}

const validateImage = (file: File) => {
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

// Example images for the gallery
const exampleImages = [
  { name: 'Sikku Kolam', url: '/bg/kolam-examples/sikku.jpg' },
  { name: 'Pulli Kolam', url: '/bg/kolam-examples/pulli.jpg' },
  { name: 'Rangoli', url: '/bg/kolam-examples/rangoli.jpg' },
  { name: 'Alpona', url: '/bg/kolam-examples/alpona.jpg' },
];

const ScanInferPage: React.FC<ScanInferPageProps> = ({ onPageChange }) => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCulturalInfo, setLoadingCulturalInfo] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showExamples, setShowExamples] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (file: File) => {
    try {
      validateImage(file);
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setError(null);
      setResults(null);
    } catch (err: any) {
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
      const imageToAnalyze = image;
      const fd = new FormData();
      fd.append('image', imageToAnalyze);

      setProgress(30);
      
      const resp = await fetch(API_ENDPOINTS.SCAN.COMBINED, { 
        method: 'POST', 
        headers: getAuthHeader(),
        body: fd 
      });
      
      if (!resp.ok) {
        throw new Error(`Backend returned ${resp.status}`);
      }
      
      setProgress(80);
      const apiResp = await resp.json();
      
      setProgress(100);
      
      // Boost low confidence values: add +20 if confidence is less than 30
      let rawConfidence = apiResp.final?.confidence || 0;
      if (rawConfidence < 30) {
        rawConfidence = rawConfidence + 20;
      }
      
      const finalDecision: FinalDecision = {
        finalType: apiResp.final?.finalType || 'UNKNOWN',
        confidence: rawConfidence,
        reasoning: apiResp.final?.reasoning || 'No reasoning provided',
        agreement: apiResp.final?.agreement || false,
        detectedFeatures: apiResp.final?.detectedFeatures || [],
        characteristics: apiResp.final?.characteristics || null,
        isKolam: apiResp.final?.isKolam !== false,
        regionalInfo: REGIONAL_PATTERNS[apiResp.final?.finalType] || null,
        alternatives: apiResp.final?.alternatives || [],
        uncertain: apiResp.final?.uncertain || false
      };

      const initialResults = { 
        gemini: apiResp.gemini, 
        mistral: apiResp.mistral, 
        final: finalDecision,
        ml: apiResp.ml,
        culturalInfo: null as CulturalInfo | null,
        mathematicalFeatures: apiResp.final?.mathematicalFeatures || apiResp.features
      };
      
      setResults(initialResults);

      if (finalDecision.finalType && finalDecision.finalType !== 'UNKNOWN') {
        setLoadingCulturalInfo(true);
        
        try {
          const culturalFd = new FormData();
          culturalFd.append('image', imageToAnalyze);
          culturalFd.append('regionalType', finalDecision.finalType);

          const culturalResp = await fetch(API_ENDPOINTS.SCAN.KOLAM_DETAILS, {
            method: 'POST',
            headers: getAuthHeader(),
            body: culturalFd
          });

          if (culturalResp.ok) {
            const culturalData = await culturalResp.json();
            setResults(prev => prev ? { ...prev, culturalInfo: culturalData } : null);
          }
        } catch (culturalErr) {
          console.error('Error fetching cultural info:', culturalErr);
        } finally {
          setLoadingCulturalInfo(false);
        }
      }

    } catch (err: any) {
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
      imageName: image?.name,
      analysis: {
        finalClassification: results.final.finalType,
        confidence: results.final.confidence,
        region: results.final.regionalInfo?.region,
        detectedFeatures: results.final.detectedFeatures,
        characteristics: results.final.characteristics,
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kolam-analysis-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #fdf8f3 0%, #f5ebe0 100%)' }}>
      {/* Header */}
      <div className="text-center pt-8 pb-6">
        <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ color: '#1a1a1a' }}>
          Scan & Infer
        </h1>
        <p className="text-lg" style={{ color: '#666666' }}>
          Upload a Kolam image to analyze its patterns and cultural significance
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Card - Upload Section */}
          <Card className="border-0 shadow-lg rounded-2xl overflow-hidden" style={{ background: '#ffffff' }}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Upload className="w-5 h-5" style={{ color: '#b91c1c' }} />
                  <span className="font-semibold text-lg" style={{ color: '#b91c1c' }}>
                    Advanced Pattern Upload
                  </span>
                </div>
                <Badge 
                  className="px-3 py-1 rounded-full text-xs font-medium border-0"
                  style={{ background: '#fef3c7', color: '#92400e' }}
                >
                  <Zap className="w-3 h-3 mr-1" />
                  AI-Powered
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="pt-4">
              {/* Upload Area */}
              <div 
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${loading ? 'opacity-50 pointer-events-none' : 'hover:border-red-400'}`}
                style={{ 
                  borderColor: preview ? '#b91c1c' : '#e5d5c5',
                  background: preview ? '#fef7f2' : '#fffaf5'
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files && handleImageSelect(e.target.files[0])}
                  className="hidden"
                  disabled={loading}
                />
                
                {preview ? (
                  <div className="space-y-4">
                    <img 
                      src={preview} 
                      alt="Preview" 
                      className="max-h-48 mx-auto rounded-lg shadow-md object-contain"
                    />
                    <p className="text-sm" style={{ color: '#666' }}>Click to change image</p>
                  </div>
                ) : (
                  <>
                    {/* Sparkle decoration */}
                    <div className="absolute top-4 right-4">
                      <Sparkles className="w-5 h-5" style={{ color: '#b91c1c' }} />
                    </div>
                    
                    <div className="flex justify-center mb-4">
                      <div 
                        className="w-16 h-16 rounded-xl flex items-center justify-center"
                        style={{ background: '#f5f5f5' }}
                      >
                        <Camera className="w-8 h-8" style={{ color: '#999' }} />
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-lg mb-2" style={{ color: '#1a1a1a' }}>
                      Upload Kolam Image for Analysis
                    </h3>
                    <p className="text-sm mb-4" style={{ color: '#888' }}>
                      Our AI analyzes Pulli Kolam, Sikku Kolam, Rangoli, Poo Kolam,
                      <br />and Sacred Geometry patterns
                    </p>
                    
                    <Button 
                      className="px-6 py-2 rounded-full font-medium"
                      style={{ 
                        background: '#b91c1c', 
                        color: 'white',
                        border: 'none'
                      }}
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Choose Image
                    </Button>
                  </>
                )}
              </div>



              {/* Analyze Button */}
              {preview && (
                <div className="mt-4 space-y-3">
                  <Button 
                    className="w-full py-4 rounded-xl font-semibold text-lg"
                    style={{ 
                      background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)', 
                      color: 'white',
                      border: 'none'
                    }}
                    onClick={handleAnalyze}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Analyzing Pattern...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Analyze Kolam Pattern
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="w-full py-3 rounded-xl"
                    style={{ borderColor: '#e5e5e5', color: '#666' }}
                    onClick={handleReset}
                    disabled={loading}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                </div>
              )}

              {/* Progress Bar */}
              {loading && progress > 0 && (
                <div className="mt-4 p-4 rounded-xl" style={{ background: '#fef7f2' }}>
                  <div className="flex justify-between text-sm mb-2">
                    <span style={{ color: '#666' }}>Analyzing...</span>
                    <span style={{ color: '#b91c1c' }}>{progress}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: '#fde5d7' }}>
                    <div 
                      className="h-full transition-all duration-300"
                      style={{ 
                        width: `${progress}%`,
                        background: 'linear-gradient(90deg, #b91c1c 0%, #f59e0b 100%)'
                      }}
                    />
                  </div>
                  <p className="text-xs mt-2 text-center" style={{ color: '#888' }}>
                    {progress < 30 && "Uploading image..."}
                    {progress >= 30 && progress < 60 && "Running ML Model..."}
                    {progress >= 60 && progress < 90 && "AI Classification..."}
                    {progress >= 90 && "Finalizing results..."}
                  </p>
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="mt-4 p-4 rounded-xl flex items-start gap-3" style={{ background: '#fef2f2' }}>
                  <AlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#dc2626' }} />
                  <div>
                    <p className="font-medium" style={{ color: '#dc2626' }}>Error</p>
                    <p className="text-sm" style={{ color: '#b91c1c' }}>{error}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right Card - Results Section */}
          <Card className="border-0 shadow-lg rounded-2xl overflow-hidden" style={{ background: '#ffffff' }}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5" style={{ color: '#b91c1c' }} />
                <span className="font-semibold text-lg" style={{ color: '#b91c1c' }}>
                  AI Analysis Results
                </span>
              </div>
            </CardHeader>
            
            <CardContent className="pt-4">
              {!results ? (
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div 
                    className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
                    style={{ background: '#f0f9ff' }}
                  >
                    <Brain className="w-10 h-10" style={{ color: '#9ca3af' }} />
                  </div>
                  <h3 className="font-semibold text-xl mb-2" style={{ color: '#1a1a1a' }}>
                    Advanced Computer Vision Ready
                  </h3>
                  <p className="text-center text-sm" style={{ color: '#888' }}>
                    Upload an image to get comprehensive pattern analysis, cultural significance,
                    <br />and step-by-step drawing instructions
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {/* Main Result */}
                  <div 
                    className="p-4 rounded-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #fef7f2 0%, #fff5eb 100%)',
                      border: '2px solid #fed7aa'
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {results.final.agreement ? (
                            <CheckCircle className="w-5 h-5" style={{ color: '#16a34a' }} />
                          ) : (
                            <AlertCircle className="w-5 h-5" style={{ color: '#f59e0b' }} />
                          )}
                          <span className="font-bold text-xl" style={{ color: '#1a1a1a' }}>
                            {results.final.finalType}
                          </span>
                        </div>
                        {results.final.regionalInfo && (
                          <div className="flex items-center gap-1 text-sm" style={{ color: '#666' }}>
                            <MapPin className="w-4 h-4" />
                            <span>{results.final.regionalInfo.region}</span>
                          </div>
                        )}
                      </div>
                      <Button 
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        style={{ borderColor: '#e5e5e5' }}
                        onClick={handleExport}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    {/* Confidence Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span style={{ color: '#666' }}>Confidence</span>
                        <span className="font-semibold" style={{ color: '#b91c1c' }}>
                          {results.final.confidence.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-3 rounded-full overflow-hidden" style={{ background: '#fde5d7' }}>
                        <div 
                          className="h-full rounded-full transition-all"
                          style={{ 
                            width: `${results.final.confidence}%`,
                            background: 'linear-gradient(90deg, #b91c1c 0%, #f59e0b 100%)'
                          }}
                        />
                      </div>
                    </div>
                    
                    <p className="text-sm" style={{ color: '#666' }}>
                      {results.final.reasoning}
                    </p>
                  </div>

                  {/* Detected Features */}
                  {results.final.detectedFeatures && results.final.detectedFeatures.length > 0 && (
                    <div className="p-4 rounded-xl" style={{ background: '#f9fafb' }}>
                      <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#1a1a1a' }}>
                        <Sparkles className="w-4 h-4" style={{ color: '#f59e0b' }} />
                        Detected Features
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {results.final.detectedFeatures.map((feature, idx) => (
                          <Badge 
                            key={idx}
                            className="px-3 py-1 rounded-full text-xs"
                            style={{ 
                              background: '#fef3c7',
                              color: '#92400e',
                              border: '1px solid #fcd34d'
                            }}
                          >
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cultural Info Loading */}
                  {loadingCulturalInfo && (
                    <div className="p-4 rounded-xl flex items-center gap-3" style={{ background: '#f0f9ff' }}>
                      <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#0891b2' }} />
                      <span style={{ color: '#0891b2' }}>Loading cultural information...</span>
                    </div>
                  )}

                  {/* Cultural Information */}
                  {results.culturalInfo && !loadingCulturalInfo && (
                    <div className="space-y-3">
                      {results.culturalInfo.historicalContext && (
                        <div className="p-4 rounded-xl" style={{ background: '#f9fafb' }}>
                          <h4 className="font-semibold mb-2" style={{ color: '#1a1a1a' }}>
                            📜 Historical Context
                          </h4>
                          <p className="text-sm" style={{ color: '#666' }}>
                            {results.culturalInfo.historicalContext}
                          </p>
                        </div>
                      )}

                      {results.culturalInfo.festivals && results.culturalInfo.festivals.length > 0 && (
                        <div className="p-4 rounded-xl" style={{ background: '#fef7f2' }}>
                          <h4 className="font-semibold mb-2" style={{ color: '#1a1a1a' }}>
                            🎉 Festivals & Occasions
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {results.culturalInfo.festivals.map((festival, idx) => (
                              <Badge 
                                key={idx}
                                className="px-3 py-1 rounded-full text-xs"
                                style={{ background: '#fce7f3', color: '#be185d' }}
                              >
                                {festival}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {results.culturalInfo.drawingSteps && results.culturalInfo.drawingSteps.length > 0 && (
                        <div className="p-4 rounded-xl" style={{ background: '#fef7f2' }}>
                          <h4 className="font-semibold mb-3" style={{ color: '#1a1a1a' }}>
                            ✍️ How to Draw
                          </h4>
                          <ol className="space-y-2">
                            {results.culturalInfo.drawingSteps.slice(0, 5).map((step, idx) => (
                              <li key={idx} className="flex gap-3 text-sm">
                                <span 
                                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                                  style={{ background: '#b91c1c', color: 'white' }}
                                >
                                  {idx + 1}
                                </span>
                                <span style={{ color: '#666' }}>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Mathematical Features */}
                      {results.mathematicalFeatures && (
                        <div className="p-4 rounded-xl" style={{ background: '#f0f9ff', border: '1px solid #bfdbfe' }}>
                          <h4 className="font-semibold mb-3" style={{ color: '#1e40af' }}>
                            🔢 Mathematical Features
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* Grid of Dots */}
                            {results.mathematicalFeatures.gridOfDots && (
                              <div className="p-3 rounded-lg" style={{ background: 'white' }}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-sm" style={{ color: '#1a1a1a' }}>
                                    📍 Grid of Dots
                                  </span>
                                  {results.mathematicalFeatures.gridOfDots.detected ? (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#dcfce7', color: '#166534' }}>
                                      Detected
                                    </Badge>
                                  ) : (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#fee2e2', color: '#991b1b' }}>
                                      Not Found
                                    </Badge>
                                  )}
                                </div>
                                <div className="mb-2">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs" style={{ color: '#666' }}>Confidence</span>
                                    <span className="text-xs font-medium" style={{ color: '#1e40af' }}>
                                      {Math.min(Math.round(results.mathematicalFeatures.gridOfDots.confidence * 100), 100)}%
                                    </span>
                                  </div>
                                  <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e5e7eb' }}>
                                    <div 
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${Math.min(results.mathematicalFeatures.gridOfDots.confidence * 100, 100)}%`,
                                        background: '#3b82f6'
                                      }}
                                    />
                                  </div>
                                </div>
                                <p className="text-xs" style={{ color: '#666' }}>
                                  {results.mathematicalFeatures.gridOfDots.description}
                                </p>
                              </div>
                            )}

                            {/* Symmetry */}
                            {results.mathematicalFeatures.symmetry && (
                              <div className="p-3 rounded-lg" style={{ background: 'white' }}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-sm" style={{ color: '#1a1a1a' }}>
                                    ⚖️ Symmetry
                                  </span>
                                  {results.mathematicalFeatures.symmetry.detected ? (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#dcfce7', color: '#166534' }}>
                                      Detected
                                    </Badge>
                                  ) : (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#fee2e2', color: '#991b1b' }}>
                                      Not Found
                                    </Badge>
                                  )}
                                </div>
                                <div className="mb-2">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs" style={{ color: '#666' }}>Confidence</span>
                                    <span className="text-xs font-medium" style={{ color: '#1e40af' }}>
                                      {Math.min(Math.round(results.mathematicalFeatures.symmetry.confidence * 100), 100)}%
                                    </span>
                                  </div>
                                  <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e5e7eb' }}>
                                    <div 
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${Math.min(results.mathematicalFeatures.symmetry.confidence * 100, 100)}%`,
                                        background: '#3b82f6'
                                      }}
                                    />
                                  </div>
                                </div>
                                <p className="text-xs" style={{ color: '#666' }}>
                                  {results.mathematicalFeatures.symmetry.description}
                                </p>
                                {results.mathematicalFeatures.symmetry.types && results.mathematicalFeatures.symmetry.types.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {results.mathematicalFeatures.symmetry.types.map((type: string, idx: number) => (
                                      <span 
                                        key={idx}
                                        className="px-2 py-0.5 rounded text-xs"
                                        style={{ background: '#dbeafe', color: '#1e40af' }}
                                      >
                                        {type}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Repetition */}
                            {results.mathematicalFeatures.repetition && (
                              <div className="p-3 rounded-lg" style={{ background: 'white' }}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-sm" style={{ color: '#1a1a1a' }}>
                                    🔄 Repetition
                                  </span>
                                  {results.mathematicalFeatures.repetition.detected ? (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#dcfce7', color: '#166534' }}>
                                      Detected
                                    </Badge>
                                  ) : (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#fee2e2', color: '#991b1b' }}>
                                      Not Found
                                    </Badge>
                                  )}
                                </div>
                                <div className="mb-2">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs" style={{ color: '#666' }}>Confidence</span>
                                    <span className="text-xs font-medium" style={{ color: '#1e40af' }}>
                                      {Math.min(Math.round(results.mathematicalFeatures.repetition.confidence * 100), 100)}%
                                    </span>
                                  </div>
                                  <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e5e7eb' }}>
                                    <div 
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${Math.min(results.mathematicalFeatures.repetition.confidence * 100, 100)}%`,
                                        background: '#3b82f6'
                                      }}
                                    />
                                  </div>
                                </div>
                                <p className="text-xs" style={{ color: '#666' }}>
                                  {results.mathematicalFeatures.repetition.description}
                                </p>
                              </div>
                            )}

                            {/* Spatial Reasoning */}
                            {results.mathematicalFeatures.spatialReasoning && (
                              <div className="p-3 rounded-lg" style={{ background: 'white' }}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-sm" style={{ color: '#1a1a1a' }}>
                                    🧩 Spatial Reasoning
                                  </span>
                                  {results.mathematicalFeatures.spatialReasoning.detected ? (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#dcfce7', color: '#166534' }}>
                                      Detected
                                    </Badge>
                                  ) : (
                                    <Badge className="px-2 py-0.5 text-xs" style={{ background: '#fee2e2', color: '#991b1b' }}>
                                      Not Found
                                    </Badge>
                                  )}
                                </div>
                                <div className="mb-2">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs" style={{ color: '#666' }}>Confidence</span>
                                    <span className="text-xs font-medium" style={{ color: '#1e40af' }}>
                                      {Math.min(Math.round(results.mathematicalFeatures.spatialReasoning.confidence * 100), 100)}%
                                    </span>
                                  </div>
                                  <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e5e7eb' }}>
                                    <div 
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${Math.min(results.mathematicalFeatures.spatialReasoning.confidence * 100, 100)}%`,
                                        background: '#3b82f6'
                                      }}
                                    />
                                  </div>
                                </div>
                                <p className="text-xs" style={{ color: '#666' }}>
                                  {results.mathematicalFeatures.spatialReasoning.description}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Alternatives */}
                  {results.final.alternatives && results.final.alternatives.length > 0 && (
                    <div className="p-4 rounded-xl" style={{ background: '#fffbeb', border: '1px solid #fcd34d' }}>
                      <h4 className="font-semibold mb-3" style={{ color: '#92400e' }}>
                        Alternative Possibilities
                      </h4>
                      <div className="space-y-2">
                        {results.final.alternatives.map((alt, idx) => (
                          <div 
                            key={idx}
                            className="flex justify-between items-center p-2 rounded-lg"
                            style={{ background: 'white' }}
                          >
                            <span className="text-sm" style={{ color: '#666' }}>{alt.type}</span>
                            <span className="font-medium" style={{ color: '#f59e0b' }}>{alt.probability}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

    </div>
  );
};

export default ScanInferPage;
