import React, { useState, useRef, useCallback, useEffect, Suspense, lazy } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import {
  Camera,
  Upload,
  X,
  RotateCcw,
  Download,
  ZoomIn,
  ZoomOut,
  Move,
  Image as ImageIcon,
  Wand2,
  Eye,
  Loader2,
  CheckCircle,
  FlipHorizontal,
  Sun,
  Moon,
  Glasses
} from 'lucide-react';

// Lazy load VR component to avoid XR module issues
const VRKolamComponent = lazy(() => import('./VRKolamComponent'));

interface ARKolamPageProps {
  onPageChange?: (page: string) => void;
  username?: string;
}

type Step = 'upload' | 'processing' | 'preview' | 'ar-camera' | 'vr-mode';
type ViewMode = 'ar' | 'vr';

const ARKolamPage: React.FC<ARKolamPageProps> = ({ onPageChange, username }) => {
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [kolamPosition, setKolamPosition] = useState({ x: 50, y: 50 });
  const [kolamScale, setKolamScale] = useState(30);
  const [kolamRotation, setKolamRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [brightness, setBrightness] = useState(100);
  const [viewMode, setViewMode] = useState<ViewMode>('ar');
  const [vrPattern, setVrPattern] = useState<string>('basic');
  const [showGrid, setShowGrid] = useState(true);
  const [vrSupported, setVrSupported] = useState<boolean | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arContainerRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Handle file upload
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setCurrentStep('processing');
        processImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Handle drag and drop
  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setCurrentStep('processing');
        processImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Process image to remove background
  const processImage = async (imageData: string) => {
    setIsProcessing(true);
    
    try {
      // Create an image element to work with
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageData;
      });

      // Create canvas for processing
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Could not get canvas context');
      }

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Get image data for processing
      const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageDataObj.data;

      // Simple background removal algorithm
      // This removes white/light backgrounds common in kolam images
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Calculate brightness
        const brightness = (r + g + b) / 3;
        
        // Check if pixel is close to white/light gray (background)
        const isWhitish = r > 200 && g > 200 && b > 200;
        const isLightGray = brightness > 220 && Math.abs(r - g) < 20 && Math.abs(g - b) < 20;
        
        // Also check for very light colored backgrounds
        const isVeryLight = brightness > 240;
        
        if (isWhitish || isLightGray || isVeryLight) {
          // Make transparent
          data[i + 3] = 0;
        } else {
          // Keep pixel but slightly enhance the kolam colors
          // Increase saturation for better visibility on floors
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          if (max !== min) {
            const factor = 1.1;
            data[i] = Math.min(255, r * factor);
            data[i + 1] = Math.min(255, g * factor);
            data[i + 2] = Math.min(255, b * factor);
          }
        }
      }

      // Apply the processed data back to canvas
      ctx.putImageData(imageDataObj, 0, 0);

      // Convert to data URL
      const processedDataUrl = canvas.toDataURL('image/png');
      
      // Simulate processing time for better UX
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setProcessedImage(processedDataUrl);
      setCurrentStep('preview');
      toast.success('Background removed successfully!');
      
    } catch (error) {
      console.error('Error processing image:', error);
      toast.error('Failed to process image. Please try again.');
      setCurrentStep('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  // Start AR camera
  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      setIsCameraActive(true);
      setCurrentStep('ar-camera');
      toast.success('Camera started! Position your kolam on the floor.');
      
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      if (error.name === 'NotAllowedError') {
        toast.error('Camera permission denied. Please allow camera access.');
      } else if (error.name === 'NotFoundError') {
        toast.error('No camera found on this device.');
      } else {
        toast.error('Failed to access camera. Please try again.');
      }
    }
  };

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  // Switch camera
  const switchCamera = async () => {
    const newFacingMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newFacingMode);
    
    if (isCameraActive) {
      stopCamera();
      setTimeout(() => {
        startCamera();
      }, 100);
    }
  };

  // Handle kolam drag
  const handleKolamDrag = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !arContainerRef.current) return;

    const container = arContainerRef.current;
    const rect = container.getBoundingClientRect();
    
    let clientX: number, clientY: number;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    
    setKolamPosition({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y))
    });
  }, [isDragging]);

  // Capture screenshot
  const captureScreenshot = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !processedImage) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const video = videoRef.current;
    
    if (!ctx) return;

    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw kolam overlay
    const kolamImg = new Image();
    kolamImg.onload = () => {
      const kolamWidth = (canvas.width * kolamScale) / 100;
      const kolamHeight = (kolamImg.height / kolamImg.width) * kolamWidth;
      const kolamX = (canvas.width * kolamPosition.x) / 100 - kolamWidth / 2;
      const kolamY = (canvas.height * kolamPosition.y) / 100 - kolamHeight / 2;

      // Apply rotation
      ctx.save();
      ctx.translate(kolamX + kolamWidth / 2, kolamY + kolamHeight / 2);
      ctx.rotate((kolamRotation * Math.PI) / 180);
      ctx.filter = `brightness(${brightness}%)`;
      ctx.drawImage(kolamImg, -kolamWidth / 2, -kolamHeight / 2, kolamWidth, kolamHeight);
      ctx.restore();

      // Download the image
      const link = document.createElement('a');
      link.download = `ar-kolam-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      toast.success('Screenshot saved!');
    };
    kolamImg.src = processedImage;
  }, [processedImage, kolamPosition, kolamScale, kolamRotation, brightness]);

  // Reset everything
  const handleReset = useCallback(() => {
    stopCamera();
    setOriginalImage(null);
    setProcessedImage(null);
    setCurrentStep('upload');
    setKolamPosition({ x: 50, y: 50 });
    setKolamScale(30);
    setKolamRotation(0);
    setBrightness(100);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [stopCamera]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              {viewMode === 'ar' ? <Camera className="w-8 h-8 text-primary" /> : <Glasses className="w-8 h-8 text-primary" />}
            </div>
            <h1 className="text-4xl font-bold text-foreground">{viewMode === 'ar' ? 'AR' : 'VR'} Kolam</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {viewMode === 'ar' 
              ? 'Upload a kolam image, remove its background, and visualize how it looks on your floor using augmented reality.'
              : 'Experience traditional kolam patterns in immersive virtual reality with WebXR.'}
          </p>
          
          {/* Mode Toggle */}
          <div className="flex justify-center gap-2 mt-6">
            <Button
              variant={viewMode === 'ar' ? 'default' : 'outline'}
              onClick={() => {
                setViewMode('ar');
                // Reset to appropriate AR step based on state
                if (processedImage) {
                  setCurrentStep('preview');
                } else if (originalImage) {
                  setCurrentStep('processing');
                } else {
                  setCurrentStep('upload');
                }
              }}
              className="rounded-xl gap-2"
            >
              <Camera className="w-4 h-4" />
              AR Mode
            </Button>
            <Button
              variant={viewMode === 'vr' ? 'default' : 'outline'}
              onClick={() => {
                setViewMode('vr');
                setCurrentStep('vr-mode');
                // Check WebXR support
                if ('xr' in navigator) {
                  (navigator as any).xr.isSessionSupported('immersive-vr').then((supported: boolean) => {
                    setVrSupported(supported);
                  }).catch(() => {
                    setVrSupported(false);
                  });
                } else {
                  setVrSupported(false);
                }
              }}
              className="rounded-xl gap-2"
            >
              <Glasses className="w-4 h-4" />
              VR Mode
            </Button>
          </div>
        </motion.div>

        {/* Progress Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <div className="flex items-center gap-2">
            {[
              { step: 'upload', label: 'Upload', icon: Upload },
              { step: 'processing', label: 'Process', icon: Wand2 },
              { step: 'preview', label: 'Preview', icon: Eye },
              { step: 'ar-camera', label: 'AR View', icon: Camera }
            ].map((item, index) => {
              const isActive = currentStep === item.step;
              const isPast = ['upload', 'processing', 'preview', 'ar-camera'].indexOf(currentStep) > index;
              const Icon = item.icon;
              
              return (
                <React.Fragment key={item.step}>
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                    isActive ? 'bg-primary text-white' : isPast ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {isPast && !isActive ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium hidden sm:inline">{item.label}</span>
                  </div>
                  {index < 3 && (
                    <div className={`w-8 h-0.5 ${isPast ? 'bg-green-400' : 'bg-gray-200'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </motion.div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {/* Step 1: Upload */}
          {currentStep === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="max-w-2xl mx-auto rounded-2xl border-0 shadow-lg">
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2">
                    <Upload className="w-5 h-5 text-primary" />
                    Upload Your Kolam
                  </CardTitle>
                  <CardDescription>
                    Upload a kolam image and we'll remove the background automatically
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 bg-primary/10 rounded-full">
                        <ImageIcon className="w-12 h-12 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-foreground mb-1">
                          Drop your kolam image here
                        </p>
                        <p className="text-sm text-muted-foreground">
                          or click to browse (PNG, JPG, JPEG)
                        </p>
                      </div>
                      <Button variant="outline" className="rounded-xl">
                        <Upload className="w-4 h-4 mr-2" />
                        Choose File
                      </Button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-700">
                      <strong>Tips for best results:</strong>
                    </p>
                    <ul className="text-sm text-blue-600 mt-2 space-y-1">
                      <li>• Use images with a white or light background</li>
                      <li>• Ensure the kolam is clearly visible</li>
                      <li>• Higher resolution images work better</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Processing */}
          {currentStep === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="max-w-2xl mx-auto rounded-2xl border-0 shadow-lg">
                <CardContent className="py-16 text-center">
                  <div className="flex flex-col items-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                        <Wand2 className="w-12 h-12 text-primary animate-pulse" />
                      </div>
                      <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        Removing Background...
                      </h3>
                      <p className="text-muted-foreground">
                        Processing your kolam image. This may take a few seconds.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Preview */}
          {currentStep === 'preview' && processedImage && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="max-w-4xl mx-auto rounded-2xl border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-primary" />
                    Preview Processed Kolam
                  </CardTitle>
                  <CardDescription>
                    Background removed! Check the result and proceed to AR view.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Original Image */}
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Original</p>
                      <div className="bg-gray-100 rounded-xl p-4 aspect-square flex items-center justify-center">
                        <img
                          src={originalImage || ''}
                          alt="Original kolam"
                          className="max-w-full max-h-full object-contain rounded-lg"
                        />
                      </div>
                    </div>
                    
                    {/* Processed Image */}
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Background Removed</p>
                      <div className="bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23f0f0f0%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23f0f0f0%22%2F%3E%3Crect%20x%3D%2210%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23fff%22%2F%3E%3Crect%20y%3D%2210%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23fff%22%2F%3E%3C%2Fsvg%3E')] rounded-xl p-4 aspect-square flex items-center justify-center">
                        <img
                          src={processedImage}
                          alt="Processed kolam"
                          className="max-w-full max-h-full object-contain rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6 justify-center">
                    <Button
                      variant="outline"
                      onClick={handleReset}
                      className="rounded-xl"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Start Over
                    </Button>
                    <Button
                      onClick={startCamera}
                      className="rounded-xl bg-primary hover:bg-primary/90"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Open AR Camera
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 4: AR Camera */}
          {currentStep === 'ar-camera' && processedImage && (
            <motion.div
              key="ar-camera"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative"
            >
              <Card className="rounded-2xl border-0 shadow-lg overflow-hidden">
                <CardContent className="p-0">
                  {/* AR View Container */}
                  <div
                    ref={arContainerRef}
                    className="relative w-full aspect-video bg-black cursor-move"
                    onMouseMove={handleKolamDrag}
                    onMouseUp={() => setIsDragging(false)}
                    onMouseLeave={() => setIsDragging(false)}
                    onTouchMove={handleKolamDrag}
                    onTouchEnd={() => setIsDragging(false)}
                  >
                    {/* Video Feed */}
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Kolam Overlay */}
                    <div
                      className="absolute cursor-grab active:cursor-grabbing transition-transform"
                      style={{
                        left: `${kolamPosition.x}%`,
                        top: `${kolamPosition.y}%`,
                        transform: `translate(-50%, -50%) rotate(${kolamRotation}deg) scale(${kolamScale / 30})`,
                        filter: `brightness(${brightness}%)`
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onTouchStart={(e) => {
                        setIsDragging(true);
                      }}
                    >
                      <img
                        src={processedImage}
                        alt="Kolam overlay"
                        className="max-w-[300px] pointer-events-none"
                        draggable={false}
                      />
                    </div>

                    {/* Hidden canvas for screenshots */}
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Instructions Overlay */}
                    <div className="absolute top-4 left-4 right-4">
                      <Badge className="bg-black/50 text-white border-0">
                        <Move className="w-3 h-3 mr-1" />
                        Drag the kolam to position it on the floor
                      </Badge>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="p-4 bg-white border-t">
                    <div className="flex flex-wrap gap-4 items-center justify-between">
                      {/* Size Control */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Size:</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setKolamScale(Math.max(10, kolamScale - 5))}
                          className="rounded-lg"
                        >
                          <ZoomOut className="w-4 h-4" />
                        </Button>
                        <span className="text-sm font-medium w-12 text-center">{kolamScale}%</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setKolamScale(Math.min(100, kolamScale + 5))}
                          className="rounded-lg"
                        >
                          <ZoomIn className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Rotation Control */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Rotate:</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setKolamRotation(kolamRotation - 15)}
                          className="rounded-lg"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                        <span className="text-sm font-medium w-12 text-center">{kolamRotation}°</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setKolamRotation(kolamRotation + 15)}
                          className="rounded-lg"
                        >
                          <RotateCcw className="w-4 h-4 scale-x-[-1]" />
                        </Button>
                      </div>

                      {/* Brightness Control */}
                      <div className="flex items-center gap-2">
                        <Moon className="w-4 h-4 text-muted-foreground" />
                        <input
                          type="range"
                          min="50"
                          max="150"
                          value={brightness}
                          onChange={(e) => setBrightness(Number(e.target.value))}
                          className="w-24"
                        />
                        <Sun className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 mt-4 justify-center">
                      <Button
                        variant="outline"
                        onClick={switchCamera}
                        className="rounded-xl"
                      >
                        <FlipHorizontal className="w-4 h-4 mr-2" />
                        Switch Camera
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          stopCamera();
                          setCurrentStep('preview');
                        }}
                        className="rounded-xl"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Close Camera
                      </Button>
                      <Button
                        onClick={captureScreenshot}
                        className="rounded-xl bg-primary hover:bg-primary/90"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Capture Screenshot
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleReset}
                        className="rounded-xl"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        New Kolam
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
          
          {/* Step 5: VR Mode */}
          {currentStep === 'vr-mode' && viewMode === 'vr' && (
            <motion.div
              key="vr-mode"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* VR Status */}
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Glasses className="w-5 h-5" />
                    WebXR Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    {vrSupported === null && (
                      <>
                        <Badge variant="secondary">Checking...</Badge>
                        <span className="text-sm text-muted-foreground">Detecting VR capabilities...</span>
                      </>
                    )}
                    {vrSupported === true && (
                      <>
                        <Badge className="bg-green-600">✓ Supported</Badge>
                        <span className="text-sm text-muted-foreground">WebXR is available! Click "Enter VR" below.</span>
                      </>
                    )}
                    {vrSupported === false && (
                      <>
                        <Badge variant="destructive">✗ Not Supported</Badge>
                        <span className="text-sm text-muted-foreground">
                          WebXR not available. Use Chrome with WebXR Emulator extension or a VR headset.
                        </span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* VR Controls */}
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    Display Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Show Grid</span>
                    <Button
                      variant={showGrid ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setShowGrid(!showGrid)}
                      className="rounded-xl"
                    >
                      {showGrid ? 'ON' : 'OFF'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* VR Canvas */}
              <Card className="overflow-hidden rounded-2xl">
                <CardContent className="p-0">
                  <Suspense fallback={
                    <div className="relative w-full h-[600px] bg-black flex items-center justify-center">
                      <Loader2 className="w-12 h-12 text-white animate-spin" />
                    </div>
                  }>
                    <VRKolamComponent 
                      showGrid={showGrid} 
                      uploadedImage={processedImage}
                    />
                  </Suspense>
                </CardContent>
              </Card>

              {/* Upload Kolam for VR Notice */}
              {!processedImage && (
                <Card className="rounded-2xl border-blue-200 bg-blue-50">
                  <CardContent className="p-4">
                    <p className="text-sm text-blue-700">
                      💡 <strong>Tip:</strong> Upload a kolam image in AR mode first, and it will appear as a texture in your VR scene! 
                      Otherwise, you'll see default geometric patterns.
                    </p>
                  </CardContent>
                </Card>
              )}

              {processedImage && (
                <Card className="rounded-2xl border-green-200 bg-green-50">
                  <CardContent className="p-4">
                    <p className="text-sm text-green-700">
                      ✓ <strong>Your kolam is loaded!</strong> You'll see your uploaded kolam displayed on 3D patterns in the VR scene.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* VR Instructions */}
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    How to Use VR Mode
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-sm">🖥️ Desktop Testing (WebXR Emulator)</h3>
                      <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                        <li>Install WebXR API Emulator extension for Chrome</li>
                        <li>Open DevTools (F12) → WebXR tab</li>
                        <li>Select "Meta Quest" device</li>
                        <li>Click "Enter VR" button above</li>
                        <li>Use mouse to rotate view before entering VR</li>
                      </ol>
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-semibold text-sm">🥽 VR Headset</h3>
                      <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                        <li>Open this page in VR-compatible browser</li>
                        <li>Connect your VR headset</li>
                        <li>Click "Enter VR" button</li>
                        <li>Use controllers to navigate</li>
                        <li>Explore your kolam in 3D space</li>
                      </ol>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setViewMode('ar');
                    setCurrentStep('upload');
                  }}
                  className="rounded-xl"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Switch to AR Mode
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Features Info */}
        {currentStep === 'upload' && viewMode === 'ar' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 grid md:grid-cols-3 gap-6"
          >
            {[
              {
                icon: Wand2,
                title: 'Auto Background Removal',
                description: 'Our AI automatically removes the background from your kolam images.'
              },
              {
                icon: Camera,
                title: 'AR Visualization',
                description: 'Use your camera to see how the kolam would look on your actual floor.'
              },
              {
                icon: Download,
                title: 'Capture & Share',
                description: 'Take screenshots of your AR kolam placement and share with friends.'
              }
            ].map((feature, index) => (
              <Card key={index} className="rounded-2xl border-0 shadow-md">
                <CardContent className="p-6 text-center">
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mx-auto mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ARKolamPage;
