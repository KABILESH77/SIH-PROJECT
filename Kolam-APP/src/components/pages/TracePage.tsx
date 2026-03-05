import React, { useRef, useState, useCallback, useEffect } from 'react';
import './TracePage.css';
import { API_BASE_URL, getAuthHeaders } from '../../config';

interface TracePageProps {
  onPageChange?: (page: string) => void;
  username?: string;
}

type Tool = 'pen' | 'brush' | 'eraser' | 'line' | 'circle' | 'fill';

interface HistoryState {
  imageData: ImageData;
}

interface DetectedDot {
  x: number;
  y: number;
  radius: number;
}

const TracePage: React.FC<TracePageProps> = () => {
  // Canvas refs
  const backgroundCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Image state
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [originalImageBase64, setOriginalImageBase64] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isTraced, setIsTraced] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 800 });
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedDots, setDetectedDots] = useState<DetectedDot[]>([]);
  const [detectionInfo, setDetectionInfo] = useState<{ dots: number; contours: number } | null>(null);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  
  // Background color presets
  const bgColorPresets = [
    { color: '#ffffff', name: 'White' },
    { color: '#f5f5dc', name: 'Beige' },
    { color: '#fffacd', name: 'Lemon' },
    { color: '#e6e6fa', name: 'Lavender' },
    { color: '#f0fff0', name: 'Honeydew' },
    { color: '#fff0f5', name: 'Pink' },
    { color: '#f5f5f5', name: 'Light Gray' },
    { color: '#1a1a2e', name: 'Dark' },
  ];
  
  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState<Tool>('pen');
  const [brushColor, setBrushColor] = useState('#e94560');
  const [brushSize, setBrushSize] = useState(3);
  const [opacity, setOpacity] = useState(100);
  
  // Layer controls
  const [dotOpacity, setDotOpacity] = useState(100);
  const [lineOpacity, setLineOpacity] = useState(30);
  const [showDots, setShowDots] = useState(true);
  const [showLines, setShowLines] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);
  
  // Zoom
  const [zoom, setZoom] = useState(100);
  
  // History for undo/redo
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Line tool state
  const [lineStart, setLineStart] = useState<{ x: number; y: number } | null>(null);
  
  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  
  // Preset colors
  const presetColors = [
    '#e94560', '#ff6b6b', '#ffa502', '#ffd700',
    '#2ed573', '#1e90ff', '#5352ed', '#a55eea',
    '#ffffff', '#000000', '#ff1493', '#00ff7f'
  ];
  
  // Process uploaded image using Python OpenCV backend
  const processImageWithBackend = useCallback(async (imageBase64: string) => {
    const bgCanvas = backgroundCanvasRef.current;
    const drawCanvas = drawingCanvasRef.current;
    if (!bgCanvas || !drawCanvas) return;
    
    const bgCtx = bgCanvas.getContext('2d');
    const drawCtx = drawCanvas.getContext('2d');
    if (!bgCtx || !drawCtx) return;
    
    // If showing original, just display the original image
    if (showOriginal) {
      const img = new Image();
      img.onload = () => {
        const maxWidth = Math.min(img.width, 800);
        const scale = maxWidth / img.width;
        const width = Math.floor(img.width * scale);
        const height = Math.floor(img.height * scale);
        
        setCanvasSize({ width, height });
        bgCanvas.width = width;
        bgCanvas.height = height;
        drawCanvas.width = width;
        drawCanvas.height = height;
        
        bgCtx.drawImage(img, 0, 0, width, height);
        drawCtx.clearRect(0, 0, width, height);
        
        const initialState = drawCtx.getImageData(0, 0, width, height);
        setHistory([{ imageData: initialState }]);
        setHistoryIndex(0);
      };
      img.src = imageBase64;
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Call Python backend for OpenCV processing
      const response = await fetch(`${API_BASE_URL}/trace/process`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          image: imageBase64,
          show_dots: showDots,
          show_lines: showLines,
          dot_opacity: dotOpacity,
          line_opacity: lineOpacity,
          background_color: backgroundColor,
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Load the traced image from backend
        const tracedImg = new Image();
        tracedImg.onload = () => {
          const width = tracedImg.width;
          const height = tracedImg.height;
          
          setCanvasSize({ width, height });
          bgCanvas.width = width;
          bgCanvas.height = height;
          drawCanvas.width = width;
          drawCanvas.height = height;
          
          // Draw traced image on background canvas
          bgCtx.drawImage(tracedImg, 0, 0);
          
          // Clear drawing canvas
          drawCtx.clearRect(0, 0, width, height);
          
          // Save initial state to history
          const initialState = drawCtx.getImageData(0, 0, width, height);
          setHistory([{ imageData: initialState }]);
          setHistoryIndex(0);
          
          // Store detection info
          setDetectedDots(result.dots.map((d: number[]) => ({ x: d[0], y: d[1], radius: d[2] })));
          setDetectionInfo({ dots: result.num_dots, contours: result.num_contours });
        };
        tracedImg.src = result.traced_image;
      } else {
        console.error('Trace processing failed:', result.error);
        // Fallback to showing original image
        const img = new Image();
        img.onload = () => {
          const maxWidth = Math.min(img.width, 800);
          const scale = maxWidth / img.width;
          const width = Math.floor(img.width * scale);
          const height = Math.floor(img.height * scale);
          
          setCanvasSize({ width, height });
          bgCanvas.width = width;
          bgCanvas.height = height;
          drawCanvas.width = width;
          drawCanvas.height = height;
          
          bgCtx.drawImage(img, 0, 0, width, height);
          drawCtx.clearRect(0, 0, width, height);
        };
        img.src = imageBase64;
      }
    } catch (error) {
      console.error('Failed to connect to trace backend:', error);
      // Fallback to showing original image
      const img = new Image();
      img.onload = () => {
        const maxWidth = Math.min(img.width, 800);
        const scale = maxWidth / img.width;
        const width = Math.floor(img.width * scale);
        const height = Math.floor(img.height * scale);
        
        setCanvasSize({ width, height });
        bgCanvas.width = width;
        bgCanvas.height = height;
        drawCanvas.width = width;
        drawCanvas.height = height;
        
        bgCtx.drawImage(img, 0, 0, width, height);
        drawCtx.clearRect(0, 0, width, height);
      };
      img.src = imageBase64;
    } finally {
      setIsProcessing(false);
    }
  }, [dotOpacity, lineOpacity, showDots, showLines, showOriginal, backgroundColor]);
  
  // Reprocess image when layer settings change (only if already traced)
  useEffect(() => {
    if (originalImageBase64 && imageLoaded && isTraced) {
      processImageWithBackend(originalImageBase64);
    }
  }, [dotOpacity, lineOpacity, showDots, showLines, showOriginal, backgroundColor, originalImageBase64, imageLoaded, isTraced, processImageWithBackend]);
  
  // Display original image on canvas (without tracing)
  const displayOriginalImage = useCallback((base64: string) => {
    const bgCanvas = backgroundCanvasRef.current;
    const drawCanvas = drawingCanvasRef.current;
    if (!bgCanvas || !drawCanvas) return;
    
    const bgCtx = bgCanvas.getContext('2d');
    const drawCtx = drawCanvas.getContext('2d');
    if (!bgCtx || !drawCtx) return;
    
    const img = new Image();
    img.onload = () => {
      const maxWidth = Math.min(img.width, 800);
      const scale = maxWidth / img.width;
      const width = Math.floor(img.width * scale);
      const height = Math.floor(img.height * scale);
      
      setCanvasSize({ width, height });
      bgCanvas.width = width;
      bgCanvas.height = height;
      drawCanvas.width = width;
      drawCanvas.height = height;
      
      // Draw background color first
      bgCtx.fillStyle = backgroundColor;
      bgCtx.fillRect(0, 0, width, height);
      
      // Draw the original image
      bgCtx.drawImage(img, 0, 0, width, height);
      drawCtx.clearRect(0, 0, width, height);
      
      // Save initial state to history
      const initialState = drawCtx.getImageData(0, 0, width, height);
      setHistory([{ imageData: initialState }]);
      setHistoryIndex(0);
    };
    img.src = base64;
  }, [backgroundColor]);
  
  // Update background when color changes (for non-traced state)
  useEffect(() => {
    if (originalImageBase64 && imageLoaded && !isTraced) {
      displayOriginalImage(originalImageBase64);
    }
  }, [backgroundColor, originalImageBase64, imageLoaded, isTraced, displayOriginalImage]);
  
  // Handle file upload - just display the original image
  const handleFileUpload = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setOriginalImageBase64(base64);
      setIsTraced(false);
      setDetectionInfo(null);
      setDetectedDots([]);
      
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        setImageLoaded(true);
        displayOriginalImage(base64);
      };
      img.src = base64;
    };
    reader.readAsDataURL(file);
  }, [displayOriginalImage]);
  
  // Handle trace button click
  const handleTrace = useCallback(() => {
    if (originalImageBase64) {
      setIsTraced(true);
      processImageWithBackend(originalImageBase64);
    }
  }, [originalImageBase64, processImageWithBackend]);
  
  // Handle drag and drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);
  
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  
  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);
  
  // Save to history
  const saveToHistory = useCallback(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Remove any redo states
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ imageData });
    
    // Limit history size
    if (newHistory.length > 50) {
      newHistory.shift();
    }
    
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);
  
  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const newIndex = historyIndex - 1;
    ctx.putImageData(history[newIndex].imageData, 0, 0);
    setHistoryIndex(newIndex);
  }, [history, historyIndex]);
  
  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const newIndex = historyIndex + 1;
    ctx.putImageData(history[newIndex].imageData, 0, 0);
    setHistoryIndex(newIndex);
  }, [history, historyIndex]);
  
  // Get mouse position relative to canvas
  const getMousePos = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX: number, clientY: number;
    
    if ('touches' in e) {
      // Touch event
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if (e.changedTouches && e.changedTouches.length > 0) {
        // For touchend event
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
      } else {
        return { x: 0, y: 0 };
      }
    } else {
      // Mouse event
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }, []);
  
  // Start drawing
  const startDrawing = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault(); // Prevent scrolling on touch devices
    
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const pos = getMousePos(e);
    
    if (currentTool === 'line' || currentTool === 'circle') {
      setLineStart(pos);
    }
    
    setIsDrawing(true);
    
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    
    ctx.strokeStyle = currentTool === 'eraser' ? '#ffffff' : brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = currentTool === 'eraser' ? 1 : opacity / 100;
    
    if (currentTool === 'pen' || currentTool === 'brush' || currentTool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
  }, [currentTool, brushColor, brushSize, opacity, getMousePos]);
  
  // Continue drawing
  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    e.preventDefault(); // Prevent scrolling on touch devices
    
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const pos = getMousePos(e);
    
    if (currentTool === 'pen' || currentTool === 'brush' || currentTool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
  }, [isDrawing, currentTool, getMousePos]);
  
  // Stop drawing
  const stopDrawing = useCallback((e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    if (e) {
      e.preventDefault(); // Prevent scrolling on touch devices
    }
    
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Only calculate position for line/circle tools if we have an event
    if (e && (currentTool === 'line' || currentTool === 'circle') && lineStart) {
      const pos = getMousePos(e);
      
      if (currentTool === 'line') {
        ctx.beginPath();
        ctx.moveTo(lineStart.x, lineStart.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
        ctx.globalAlpha = opacity / 100;
        ctx.stroke();
      } else if (currentTool === 'circle') {
        const radius = Math.sqrt(
          Math.pow(pos.x - lineStart.x, 2) + Math.pow(pos.y - lineStart.y, 2)
        );
        ctx.beginPath();
        ctx.arc(lineStart.x, lineStart.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
        ctx.globalAlpha = opacity / 100;
        ctx.stroke();
      }
    }
    
    setIsDrawing(false);
    setLineStart(null);
    ctx.globalAlpha = 1;
    
    // Save to history after drawing
    saveToHistory();
  }, [isDrawing, currentTool, lineStart, brushColor, brushSize, opacity, getMousePos, saveToHistory]);

  // Cancel drawing (for mouse leave - no position needed)
  const cancelDrawing = useCallback(() => {
    if (!isDrawing) return;
    
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    setIsDrawing(false);
    setLineStart(null);
    ctx.globalAlpha = 1;
    
    // Save to history after drawing
    saveToHistory();
  }, [isDrawing, saveToHistory]);
  
  // Clear drawing
  const handleClear = useCallback(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveToHistory();
  }, [saveToHistory]);
  
  // Download combined image
  const handleDownload = useCallback(() => {
    const bgCanvas = backgroundCanvasRef.current;
    const drawCanvas = drawingCanvasRef.current;
    if (!bgCanvas || !drawCanvas) return;
    
    // Create a temporary canvas to combine both layers
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = bgCanvas.width;
    tempCanvas.height = bgCanvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;
    
    // Draw white background
    tempCtx.fillStyle = '#ffffff';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // Draw background (the processed kolam image)
    tempCtx.drawImage(bgCanvas, 0, 0);
    
    // Draw the user's drawing on top
    tempCtx.drawImage(drawCanvas, 0, 0);
    
    // Create download link
    const link = document.createElement('a');
    link.download = 'traced-kolam.png';
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
  }, []);
  
  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev + 10, 200));
  }, []);
  
  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev - 10, 50));
  }, []);
  
  const handleResetZoom = useCallback(() => {
    setZoom(100);
  }, []);
  
  return (
    <div className="trace-page-wrapper">
      {/* Header */}
      <div style={{ textAlign: 'center', paddingTop: '5rem', paddingBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.75rem', color: '#1a1a1a' }}>
          Trace
        </h1>
        <p style={{ fontSize: '1.125rem', color: '#666666' }}>
          Upload a Kolam image and trace over it to create your own design
        </p>
      </div>
      
      <div className="trace-container">
        {/* Left Panel - Tools */}
        <aside className="trace-tools-panel">
          <h2>🎨 Trace Tool</h2>
          
          {/* Upload Section */}
          <div className="trace-upload-section">
            <div 
              className={`trace-upload-area ${isDragging ? 'drag-over' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <div className="trace-upload-icon">📁</div>
              <p>Drop kolam image here</p>
              <p>or click to upload</p>
              <small>PNG, JPG, WEBP supported</small>
              <input 
                id="file-input"
                type="file" 
                accept="image/*" 
                style={{ display: 'none' }}
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
            </div>
          </div>
          
          <h3>Drawing Tools</h3>
          <div className="trace-tool-group">
            <button 
              className={`trace-tool-btn ${currentTool === 'pen' ? 'active' : ''}`}
              onClick={() => setCurrentTool('pen')}
            >
              ✏️
              <span>Pen</span>
            </button>
            <button 
              className={`trace-tool-btn ${currentTool === 'brush' ? 'active' : ''}`}
              onClick={() => setCurrentTool('brush')}
            >
              🖌️
              <span>Brush</span>
            </button>
            <button 
              className={`trace-tool-btn ${currentTool === 'eraser' ? 'active' : ''}`}
              onClick={() => setCurrentTool('eraser')}
            >
              🧽
              <span>Eraser</span>
            </button>
          </div>
          <div className="trace-tool-group">
            <button 
              className={`trace-tool-btn ${currentTool === 'line' ? 'active' : ''}`}
              onClick={() => setCurrentTool('line')}
            >
              📏
              <span>Line</span>
            </button>
            <button 
              className={`trace-tool-btn ${currentTool === 'circle' ? 'active' : ''}`}
              onClick={() => setCurrentTool('circle')}
            >
              ⭕
              <span>Circle</span>
            </button>
          </div>
          
          <h3>Color</h3>
          <div className="trace-color-section">
            <div className="trace-color-row">
              <label>Brush Color:</label>
              <input 
                type="color" 
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
              />
            </div>
            <div className="trace-preset-colors">
              {presetColors.map((color, index) => (
                <button
                  key={index}
                  className={`trace-preset-color ${brushColor === color ? 'selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setBrushColor(color)}
                />
              ))}
            </div>
          </div>
          
          <h3>Brush Settings</h3>
          <div className="trace-brush-section">
            <label>Brush Size:</label>
            <div className="trace-brush-row">
              <input 
                type="range"
                min="1"
                max="50"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
              />
              <span>{brushSize}px</span>
            </div>
          </div>
          
          <div className="trace-opacity-section">
            <label>Opacity:</label>
            <div className="trace-brush-row">
              <input 
                type="range"
                min="10"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(parseInt(e.target.value))}
              />
              <span>{opacity}%</span>
            </div>
          </div>
          
          <div className="trace-action-buttons">
            <button className="trace-action-btn primary" onClick={handleDownload} disabled={!imageLoaded}>
              💾 Download Traced Image
            </button>
            <button className="trace-action-btn danger" onClick={handleClear} disabled={!imageLoaded}>
              🗑️ Clear Drawing
            </button>
          </div>
        </aside>
        
        {/* Canvas Area */}
        <main className="trace-canvas-area">
          {isProcessing && (
            <div className="trace-processing-overlay">
              <div className="trace-processing-spinner"></div>
              <p>Processing image with OpenCV...</p>
            </div>
          )}
          {imageLoaded ? (
            <>
              {/* Trace Button - shown when image is uploaded but not yet traced */}
              {!isTraced && (
                <div className="trace-action-overlay">
                  <button 
                    className="trace-main-btn"
                    onClick={handleTrace}
                    disabled={isProcessing}
                  >
                    🔍 Trace Kolam
                  </button>
                  <p>Click to detect dots and lines using OpenCV</p>
                </div>
              )}
              <div 
                ref={containerRef}
                className="trace-canvas-container"
                style={{ 
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'center center',
                  backgroundColor: backgroundColor
                }}
              >
                <canvas 
                  ref={backgroundCanvasRef}
                  className="trace-background-canvas"
                  width={canvasSize.width}
                  height={canvasSize.height}
                  style={{ backgroundColor: backgroundColor }}
                />
                <canvas 
                  ref={drawingCanvasRef}
                  className="trace-drawing-canvas"
                  width={canvasSize.width}
                  height={canvasSize.height}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={cancelDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  onTouchCancel={cancelDrawing}
                  style={{ touchAction: 'none' }}
                />
              </div>
            </>
          ) : (
            <div className="trace-empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3>Upload a Kolam Image</h3>
              <p>Upload any kolam or rangoli image to start tracing. OpenCV will detect dots and curves automatically.</p>
            </div>
          )}
        </main>
        
        {/* Right Panel - Controls */}
        <aside className="trace-controls-panel">
          <h3>Layer Controls</h3>
          
          <div className="trace-toggle trace-toggle-highlight">
            <label>Show Original Image</label>
            <label className="trace-toggle-switch">
              <input 
                type="checkbox"
                checked={showOriginal}
                onChange={(e) => setShowOriginal(e.target.checked)}
              />
              <span className="trace-toggle-slider"></span>
            </label>
          </div>
          
          {!showOriginal && (
            <>
              <div className="trace-toggle">
                <label>Show Dots</label>
                <label className="trace-toggle-switch">
                  <input 
                    type="checkbox"
                    checked={showDots}
                    onChange={(e) => setShowDots(e.target.checked)}
                  />
                  <span className="trace-toggle-slider"></span>
                </label>
              </div>
              
              <div className="trace-layer-control">
                <label>Dot Visibility:</label>
                <div className="trace-layer-row">
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={dotOpacity}
                    onChange={(e) => setDotOpacity(parseInt(e.target.value))}
                  />
                  <span>{dotOpacity}%</span>
                </div>
              </div>
              
              <div className="trace-toggle">
                <label>Show Lines</label>
                <label className="trace-toggle-switch">
                  <input 
                    type="checkbox"
                    checked={showLines}
                    onChange={(e) => setShowLines(e.target.checked)}
                  />
                  <span className="trace-toggle-slider"></span>
                </label>
              </div>
          
              <div className="trace-layer-control">
                <label>Line Visibility:</label>
                <div className="trace-layer-row">
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={lineOpacity}
                    onChange={(e) => setLineOpacity(parseInt(e.target.value))}
                  />
                  <span>{lineOpacity}%</span>
                </div>
              </div>
            </>
          )}
          
          <h3>Zoom</h3>
          <div className="trace-zoom-controls">
            <button className="trace-zoom-btn" onClick={handleZoomOut}>−</button>
            <span className="trace-zoom-level" onClick={handleResetZoom}>{zoom}%</span>
            <button className="trace-zoom-btn" onClick={handleZoomIn}>+</button>
          </div>
          
          <h3>Background Color</h3>
          <div className="trace-bg-colors">
            {bgColorPresets.map((preset) => (
              <button
                key={preset.color}
                className={`trace-bg-color-btn ${backgroundColor === preset.color ? 'active' : ''}`}
                style={{ backgroundColor: preset.color }}
                onClick={() => setBackgroundColor(preset.color)}
                title={preset.name}
              />
            ))}
          </div>
          <div className="trace-bg-custom">
            <label>Custom:</label>
            <input 
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
            />
          </div>
          
          <h3>History</h3>
          <div className="trace-history-btns">
            <button 
              className="trace-history-btn"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
            >
              ↩️ Undo
            </button>
            <button 
              className="trace-history-btn"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
            >
              ↪️ Redo
            </button>
          </div>
          
          {detectionInfo && (
            <div className="trace-detection-info">
              <h3>Detection Results</h3>
              <p>🔴 Dots detected: <strong>{detectionInfo.dots}</strong></p>
              <p>〰️ Line segments: <strong>{detectionInfo.contours}</strong></p>
            </div>
          )}
          
          <div className="trace-info-box">
            <p><strong>OpenCV Processing:</strong></p>
            <p>• Adaptive thresholding for dot detection</p>
            <p>• Canny edge detection for lines</p>
            <p>• Contour analysis for curves</p>
            <p>• Dots are shown dark, lines are mild</p>
            <p>• Toggle "Show Original" to see the source</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default TracePage;
