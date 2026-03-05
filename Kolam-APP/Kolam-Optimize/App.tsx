import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { ProductPreview } from './components/ProductPreview';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { DynamicFieldsPanel } from './components/DynamicFieldsPanel';
import HistorySidebar from './components/HistorySidebar';
import { MathematicalPatternDisplay } from './components/MathematicalPatternDisplay';
import { refineKolamImage, analyzeKolamImage, intelligentKolamReconstruction, selectKolamFields } from './services/geminiService';
import { detectKolamFieldsWithMistral, isMistralConfigured } from './services/mistralService';
import { analyzePythonKolam, generatePythonKolam, checkPythonBackend } from './services/pythonService';
import { saveKolamToHistory } from './services/supabaseService';
import { isSupabaseConfigured, KolamRecord } from './lib/supabase';
import { AppStatus, UploadedFile, KolamAnalysisResult, KolamFieldSchema } from './types';
import { ArrowRight, RefreshCw, Download, Wand2, X, Cpu, Sparkles, History, Palette } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [sourceImage, setSourceImage] = useState<UploadedFile | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [reconstructedImage, setReconstructedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<KolamAnalysisResult | null>(null);
  const [fieldSchema, setFieldSchema] = useState<KolamFieldSchema | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [usePythonBackend, setUsePythonBackend] = useState<boolean>(false);
  const [pythonAvailable, setPythonAvailable] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [currentAiEngine, setCurrentAiEngine] = useState<'mistral' | 'gemini' | 'python'>('gemini');
  
  // Colorization states
  const [kolamColorize, setKolamColorize] = useState(false);
  const [kolamColor1, setKolamColor1] = useState('#ff6b6b');
  const [kolamColor2, setKolamColor2] = useState('#4ecdc4');
  const [kolamColor3, setKolamColor3] = useState('#ffe66d');
  const [colorizedImage, setColorizedImage] = useState<string | null>(null);
  
  const previewRef = useRef<HTMLDivElement>(null);
  const reconstructRef = useRef<HTMLDivElement>(null);
  const colorizeCanvasRef = useRef<HTMLCanvasElement>(null);

  // Check Python backend availability on mount
  useEffect(() => {
    const checkBackend = async () => {
      const available = await checkPythonBackend();
      setPythonAvailable(available);
      if (available) {
        console.log('✅ Python backend is available');
      } else {
        console.log('⚠️ Python backend not available, using AI only');
      }
    };
    checkBackend();
  }, []);

  // Colorize kolam function
  // Flood fill algorithm - MS Paint bucket tool style
  const floodFill = (imageData: ImageData, startX: number, startY: number, fillColor: { r: number; g: number; b: number }) => {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    const getPixelIndex = (x: number, y: number) => (y * width + x) * 4;
    
    const getPixelColor = (x: number, y: number) => {
      const i = getPixelIndex(x, y);
      return { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] };
    };

    const setPixelColor = (x: number, y: number, color: { r: number; g: number; b: number }) => {
      const i = getPixelIndex(x, y);
      data[i] = color.r;
      data[i + 1] = color.g;
      data[i + 2] = color.b;
    };

    // Check if pixel is part of kolam outline (dark pixel)
    const isEdge = (x: number, y: number) => {
      const color = getPixelColor(x, y);
      const brightness = (color.r + color.g + color.b) / 3;
      return brightness < 128; // Dark pixels are kolam lines
    };

    // Check if colors match within tolerance
    const colorsMatch = (c1: { r: number; g: number; b: number }, c2: { r: number; g: number; b: number }, tolerance = 30) => {
      return Math.abs(c1.r - c2.r) <= tolerance &&
             Math.abs(c1.g - c2.g) <= tolerance &&
             Math.abs(c1.b - c2.b) <= tolerance;
    };

    const startColor = getPixelColor(startX, startY);
    
    // Don't fill if starting on edge or already filled
    if (isEdge(startX, startY)) return;
    if (colorsMatch(startColor, fillColor)) return;

    const stack: Array<{x: number, y: number}> = [{x: startX, y: startY}];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const {x, y} = stack.pop()!;
      
      if (x < 0 || x >= width || y < 0 || y >= height) continue;
      
      const key = `${x},${y}`;
      if (visited.has(key)) continue;
      visited.add(key);

      if (isEdge(x, y)) continue;
      
      const currentColor = getPixelColor(x, y);
      if (!colorsMatch(currentColor, startColor)) continue;

      setPixelColor(x, y, fillColor);

      // Add neighboring pixels
      stack.push({x: x + 1, y});
      stack.push({x: x - 1, y});
      stack.push({x, y: y + 1});
      stack.push({x, y: y - 1});
    }
  };

  const colorizeKolam = useCallback(async (sourceImage: string): Promise<string> => {
    const canvas = colorizeCanvasRef.current;
    if (!canvas) return sourceImage;

    const ctx = canvas.getContext('2d');
    if (!ctx) return sourceImage;

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        // Convert hex colors to RGB
        const colors = [kolamColor1, kolamColor2, kolamColor3].map(hex => {
          const rgb = parseInt(hex.slice(1), 16);
          return {
            r: (rgb >> 16) & 255,
            g: (rgb >> 8) & 255,
            b: rgb & 255
          };
        });

        // Scan for regions to fill - check every 10 pixels for performance
        let colorIndex = 0;
        const processedRegions = new Set<string>();

        for (let y = 0; y < canvas.height; y += 10) {
          for (let x = 0; x < canvas.width; x += 10) {
            const i = (y * canvas.width + x) * 4;
            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];
            const brightness = (r + g + b) / 3;

            // If pixel is light (potential fill area, not kolam line)
            if (brightness > 200) {
              // Create region identifier (50x50 blocks to avoid duplicate fills)
              const regionKey = `${Math.floor(x / 50)},${Math.floor(y / 50)}`;
              if (!processedRegions.has(regionKey)) {
                processedRegions.add(regionKey);
                
                // Fill this region with current color
                floodFill(imageData, x, y, colors[colorIndex % colors.length]);
                colorIndex++;
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = sourceImage;
    });
  }, [kolamColor1, kolamColor2, kolamColor3]);

  // Update colorized image when colorization changes
  useEffect(() => {
    const updateColorized = async () => {
      if (reconstructedImage && kolamColorize) {
        const colorized = await colorizeKolam(reconstructedImage);
        setColorizedImage(colorized);
      } else {
        setColorizedImage(null);
      }
    };
    updateColorized();
  }, [reconstructedImage, kolamColorize, kolamColor1, kolamColor2, kolamColor3, colorizeKolam]);

  const handleFileSelect = useCallback((fileData: UploadedFile) => {
    setSourceImage(fileData);
    setResultImage(null);
    setStatus(AppStatus.IDLE);
    setErrorMessage(null);
  }, []);

  const handleClear = () => {
    setSourceImage(null);
    setResultImage(null);
    setReconstructedImage(null);
    setAnalysisResult(null);
    setFieldSchema(null);
    setFieldValues({});
    setStatus(AppStatus.IDLE);
    setErrorMessage(null);
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;

    setStatus(AppStatus.PROCESSING);
    setErrorMessage(null);
    // Clear previous result so user knows a new one is coming
    setResultImage(null);
    setFieldSchema(null);

    try {
      const generatedImageBase64 = await refineKolamImage(sourceImage.base64, sourceImage.mimeType);
      setResultImage(generatedImageBase64);
      
      // Automatically trigger field selection using Mistral AI (if configured) or Gemini
      setStatus(AppStatus.ANALYZING);
      
      let schema: KolamFieldSchema;
      
      if (isMistralConfigured()) {
        console.log('🔮 Using Mistral AI for kolam pattern detection...');
        schema = await detectKolamFieldsWithMistral(generatedImageBase64, 'image/png');
        setCurrentAiEngine('mistral');
      } else {
        console.log('🤖 Using Gemini AI for kolam pattern detection...');
        schema = await selectKolamFields(generatedImageBase64, 'image/png');
        setCurrentAiEngine('gemini');
      }
      
      setFieldSchema(schema);
      
      setStatus(AppStatus.COMPLETED);
    } catch (error) {
      console.error(error);
      setStatus(AppStatus.ERROR);
      setErrorMessage("Failed to refine the Kolam. Please try a clearer image or try again later.");
    }
  };

  const handleFieldChange = (fieldName: string, value: any) => {
    setFieldValues(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleDynamicReconstruction = async () => {
    if (!resultImage || !fieldSchema) return;

    setStatus(AppStatus.RECONSTRUCTING);
    setErrorMessage(null);
    setReconstructedImage(null);

    try {
      // Use dynamic field values for reconstruction
      console.log('🎨 Reconstructing with dynamic fields:', fieldValues);
      
      let reconstructedBase64: string;
      let engineUsed: 'mistral' | 'gemini' | 'python';
      
      if (usePythonBackend && pythonAvailable) {
        // Use Python backend for algorithmic generation
        console.log('🐍 Using Python backend for generation...');
        reconstructedBase64 = await generatePythonKolam(
          fieldValues as any,
          fieldSchema.kolamType,
          fieldValues
        );
        engineUsed = 'python';
      } else {
        // Use Gemini AI for creative reconstruction with dynamic fields
        console.log('🤖 Using Gemini AI for reconstruction...');
        reconstructedBase64 = await intelligentKolamReconstruction(
          resultImage,
          'image/png',
          fieldValues,
          fieldValues,
          fieldSchema.kolamType
        );
        engineUsed = currentAiEngine;
      }
      
      setReconstructedImage(reconstructedBase64);
      
      // Save to Supabase history if configured
      if (isSupabaseConfigured()) {
        console.log('💾 Saving kolam to history...');
        const savedRecord = await saveKolamToHistory(
          fieldSchema.kolamType,
          fieldValues,
          reconstructedBase64,
          engineUsed,
          sourceImage?.base64,
          analysisResult
        );
        
        if (savedRecord) {
          console.log('✅ Kolam saved to history successfully!');
        } else {
          console.warn('⚠️ Failed to save kolam to history');
        }
      }
      
      setStatus(AppStatus.COMPLETED);
    } catch (error) {
      console.error(error);
      setStatus(AppStatus.ERROR);
      setErrorMessage("Failed to reconstruct with selected parameters. Please try different values.");
    }
  };

  const handleSelectFromHistory = useCallback((record: KolamRecord) => {
    // Load kolam from history
    setReconstructedImage(record.result_image_url);
    if (record.source_image_url) {
      // Note: This would need to fetch and convert the URL to base64 for full functionality
      // For now, we'll just show the result
    }
    setFieldSchema({
      kolamType: record.kolam_type as any,
      fields: {
        required: [],
        optional: []
      }
    });
    setFieldValues(record.field_values);
    setCurrentAiEngine(record.ai_engine);
    setStatus(AppStatus.COMPLETED);
    setHistoryOpen(false);
    
    // Scroll to reconstructed image
    setTimeout(() => {
      reconstructRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, []);

  // Auto-scroll to preview when result is ready
  useEffect(() => {
    if (status === AppStatus.COMPLETED && resultImage && previewRef.current) {
      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [status, resultImage]);

  // Auto-scroll to reconstructed image when ready
  useEffect(() => {
    if (status === AppStatus.COMPLETED && reconstructedImage && reconstructRef.current) {
      setTimeout(() => {
        reconstructRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [status, reconstructedImage]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hidden canvas for colorization */}
      <canvas ref={colorizeCanvasRef} style={{ display: 'none' }} />
      
      <Header />

      {/* History Button - Fixed position */}
      {isSupabaseConfigured() && (
        <button
          onClick={() => setHistoryOpen(true)}
          className="fixed top-20 right-4 z-30 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
          aria-label="Open history"
        >
          <History className="w-6 h-6" />
        </button>
      )}

      {/* History Sidebar */}
      <HistorySidebar
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelectKolam={handleSelectFromHistory}
      />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        
        {/* Intro Hero - Only show if no image selected */}
        {!sourceImage && (
          <div className="text-center mb-12 animate-fadeIn">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
              Perfect your Kolam art instantly
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Upload a rough sketch, and our AI will correct curves, straighten lines, and refine the symmetry while preserving your original pattern.
            </p>
          </div>
        )}

        {/* Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column: Input */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800">Original Sketch</h3>
                {sourceImage && (
                  <button 
                    onClick={handleClear}
                    className="text-sm text-slate-500 hover:text-red-500 flex items-center gap-1 transition-colors"
                    disabled={status === AppStatus.PROCESSING}
                  >
                    <X className="w-4 h-4" /> Clear
                  </button>
                )}
              </div>
              
              {!sourceImage ? (
                <UploadZone onFileSelect={handleFileSelect} status={status} />
              ) : (
                <div className="relative group rounded-xl overflow-hidden bg-slate-100 border border-slate-200 aspect-square flex items-center justify-center">
                  <img 
                    src={sourceImage.previewUrl} 
                    alt="Original Sketch" 
                    className="max-w-full max-h-full object-contain"
                  />
                  {status === AppStatus.IDLE && (
                     <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <button onClick={handleClear} className="bg-white text-slate-900 px-4 py-2 rounded-full font-medium hover:bg-slate-100">
                         Change Image
                       </button>
                     </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Button */}
            {sourceImage && status !== AppStatus.COMPLETED && (
              <button
                onClick={handleGenerate}
                disabled={status === AppStatus.PROCESSING}
                className="w-full py-4 px-6 rounded-xl font-bold text-lg shadow-lg transition-all transform flex items-center justify-center gap-3 hover:scale-[1.01]"
                style={{
                  backgroundColor: status === AppStatus.PROCESSING ? '#f87171' : '#dc2626',
                  color: '#ffffff',
                  cursor: status === AppStatus.PROCESSING ? 'not-allowed' : 'pointer',
                  boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.3), 0 4px 6px -2px rgba(220, 38, 38, 0.2)'
                }}
              >
                {status === AppStatus.PROCESSING ? (
                  <>
                    <RefreshCw className="w-6 h-6 animate-spin" style={{ color: '#ffffff' }} />
                    <span style={{ color: '#ffffff' }}>Refining pattern...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-6 h-6" style={{ color: '#ffffff' }} />
                    <span style={{ color: '#ffffff' }}>Refine Kolam</span>
                  </>
                )}
              </button>
            )}
            
            {status === AppStatus.ERROR && errorMessage && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-center">
                {errorMessage}
              </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className={`transition-all duration-500 ${sourceImage ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4 grayscale blur-[1px]'}`}>
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 h-full min-h-[400px] flex flex-col">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <SparklesIcon className="w-5 h-5 text-indigo-500" />
                  Refined Result
                </h3>

                <div className="flex-1 rounded-xl bg-slate-50 border border-slate-200 border-dashed flex items-center justify-center relative overflow-hidden aspect-square">
                  {status === AppStatus.COMPLETED && resultImage ? (
                    <img 
                      src={resultImage} 
                      alt="Refined Kolam" 
                      className="w-full h-full object-contain animate-fadeIn"
                    />
                  ) : status === AppStatus.PROCESSING ? (
                     <div className="text-center p-8 animate-pulse">
                       <div className="inline-block relative w-20 h-20 mb-4">
                         <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                         <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
                       </div>
                       <p className="text-slate-800 font-semibold text-lg">Optimizing Shapes...</p>
                       <p className="text-slate-500 text-sm mt-2">Connecting curves & Enforcing symmetry</p>
                     </div>
                  ) : status === AppStatus.ANALYZING ? (
                     <div className="text-center p-8 animate-pulse">
                       <div className="inline-block relative w-20 h-20 mb-4">
                         <div className="absolute inset-0 rounded-full border-4 border-purple-200"></div>
                         <div className="absolute inset-0 rounded-full border-4 border-purple-600 border-t-transparent animate-spin"></div>
                       </div>
                       <p className="text-purple-800 font-semibold text-lg">
                         🔍 Analyzing Pattern...
                       </p>
                       <p className="text-purple-500 text-sm mt-2">Detecting kolam type & parameters</p>
                     </div>
                  ) : (
                    <div className="text-center text-slate-400 p-8">
                      <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto mb-3 flex items-center justify-center">
                        <ArrowRight className="w-6 h-6 text-slate-300" />
                      </div>
                      <p>Refined output will appear here</p>
                    </div>
                  )}
                </div>

                {/* Result Actions */}
                {status === AppStatus.COMPLETED && resultImage && (
                  <div className="mt-6 flex gap-3">
                    <a 
                      href={resultImage} 
                      download="refined-kolam.png"
                      className="flex-1 bg-slate-900 text-white py-3 rounded-lg font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                    <button 
                      onClick={handleGenerate}
                      className="px-4 py-3 rounded-lg font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                      title="Regenerate"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Product Visualizer Section */}
        {status === AppStatus.COMPLETED && resultImage && (
          <div ref={previewRef}>
            <ProductPreview refinedImage={reconstructedImage || resultImage} />
          </div>
        )}

        {/* Analysis Display Section */}
        {analysisResult && (
          <AnalysisDisplay analysis={analysisResult} />
        )}

        {/* Dynamic Fields Panel - KolamInspector AI */}
        {fieldSchema && status === AppStatus.COMPLETED && resultImage && (
          <div className="mt-6 animate-fadeIn">
            <div className="mb-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                  <div>
                    <h3 className="font-bold text-gray-900">
                      Detected Pattern: {fieldSchema.kolamType}
                    </h3>
                    <p className="text-sm text-gray-600">Customize parameters below to regenerate with precision</p>
                  </div>
                </div>
                <div className="text-xs text-purple-600 font-medium px-3 py-1 bg-purple-100 rounded-full">
                  AI-Detected
                </div>
              </div>
            </div>
            <DynamicFieldsPanel 
              fieldSchema={fieldSchema}
              values={fieldValues}
              onChange={handleFieldChange}
            />
            
            {/* Generate Button */}
            <button
              onClick={handleDynamicReconstruction}
              disabled={[AppStatus.RECONSTRUCTING, AppStatus.PROCESSING].includes(status) || Object.keys(fieldValues).length === 0}
              className={`mt-6 w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 ${
                [AppStatus.RECONSTRUCTING, AppStatus.PROCESSING].includes(status) || Object.keys(fieldValues).length === 0
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {[AppStatus.RECONSTRUCTING, AppStatus.PROCESSING].includes(status) ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating Kolam...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate {fieldSchema.kolamType} Kolam
                </>
              )}
            </button>
          </div>
        )}

        {/* Backend Selection Toggle */}
        {pythonAvailable && status === AppStatus.COMPLETED && resultImage && (
          <div className="mt-6 bg-slate-100 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Cpu className="w-5 h-5 text-slate-600" />
                <div>
                  <p className="font-semibold text-slate-900">Processing Engine</p>
                  <p className="text-xs text-slate-600">
                    {usePythonBackend 
                      ? '⚡ Algorithmic (Fast, Local)' 
                      : '🎨 AI-Powered (Creative, Cloud)'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setUsePythonBackend(!usePythonBackend)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  usePythonBackend
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                Switch to {usePythonBackend ? 'AI' : 'Python'}
              </button>
            </div>
          </div>
        )}

        {/* OLD Math Constraints Component - REMOVED */}
        {/* Mathematical Reconstruction Section - Now replaced by Dynamic Fields */}

        {/* Reconstructed Result Display */}
        {reconstructedImage && (
          <div ref={reconstructRef} className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Generated {fieldSchema?.kolamType || 'Kolam'}</h3>
                <p className="text-sm text-slate-600">Created with your custom parameters</p>
              </div>
              <a 
                href={colorizedImage || reconstructedImage} 
                download={`${fieldSchema?.kolamType || 'kolam'}-generated.png`}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            </div>
            
            {/* Colorization Controls */}
            <div className="mb-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl p-4 border border-pink-200">
              <div className="flex items-center gap-2 mb-3">
                <input 
                  type="checkbox"
                  id="colorize-output"
                  checked={kolamColorize}
                  onChange={(e) => setKolamColorize(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                />
                <label htmlFor="colorize-output" className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                  <Palette className="w-5 h-5 text-purple-600" />
                  Colorize Kolam Pattern
                </label>
              </div>

              {kolamColorize && (
                <div className="grid grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Color 1</label>
                    <input 
                      type="color"
                      value={kolamColor1}
                      onChange={(e) => setKolamColor1(e.target.value)}
                      className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Color 2</label>
                    <input 
                      type="color"
                      value={kolamColor2}
                      onChange={(e) => setKolamColor2(e.target.value)}
                      className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Color 3</label>
                    <input 
                      type="color"
                      value={kolamColor3}
                      onChange={(e) => setKolamColor3(e.target.value)}
                      className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div className="rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-8 mb-6">
              <img 
                src={colorizedImage || reconstructedImage} 
                alt="Generated Kolam" 
                className="max-w-full max-h-[600px] object-contain"
              />
            </div>

            {/* Mathematical Values Card */}
            {fieldSchema && Object.keys(fieldValues).length > 0 && (
              <div className="mb-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-indigo-200 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">Mathematical Parameters</h4>
                    <p className="text-sm text-slate-600">Values used to generate this {fieldSchema.kolamType} pattern</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(fieldValues).map(([key, value]) => (
                    <div 
                      key={key}
                      className="bg-white rounded-xl p-4 border border-indigo-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                      </div>
                      <div className="text-2xl font-bold text-slate-900">
                        {typeof value === 'number' ? value.toFixed(2) : value}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {typeof value === 'number' ? 'Numeric' : typeof value === 'boolean' ? 'Boolean' : 'Text'}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary Statistics */}
                <div className="mt-6 pt-4 border-t border-indigo-200">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-indigo-600">
                        {Object.keys(fieldValues).length}
                      </div>
                      <div className="text-xs text-slate-600 font-medium">Total Parameters</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        {Object.values(fieldValues).filter(v => typeof v === 'number').length}
                      </div>
                      <div className="text-xs text-slate-600 font-medium">Numeric Values</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-pink-600 uppercase">
                        {fieldSchema.kolamType}
                      </div>
                      <div className="text-xs text-slate-600 font-medium">Pattern Type</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mathematical Pattern Display */}
            {fieldSchema && Object.keys(fieldValues).length > 0 && (
              <MathematicalPatternDisplay 
                kolamType={fieldSchema.kolamType}
                fieldValues={fieldValues}
              />
            )}

            {status === AppStatus.RECONSTRUCTING && (
              <div className="mt-4 text-center p-4 bg-purple-50 rounded-lg">
                <p className="text-purple-800 font-semibold flex items-center justify-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating {fieldSchema?.kolamType} kolam with your parameters...
                </p>
              </div>
            )}
          </div>
        )}

      </main>

    </div>
  );
};

// Helper Icon component for local use
const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z" />
    <path d="M5 3v4" />
    <path d="M9 5H5" />
    <path d="M19 18v4" />
    <path d="M15 20h4" />
  </svg>
);

export default App;
