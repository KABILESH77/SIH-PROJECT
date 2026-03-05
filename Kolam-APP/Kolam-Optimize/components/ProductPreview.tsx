import React, { useState, useRef, useEffect } from 'react';
import { Shirt, Smartphone, Coffee, Grid, AlignJustify, Sticker, Palette, Move, RotateCcw, ZoomIn, Minus, Plus, Mail, Download, Share2, Type, Monitor } from 'lucide-react';

interface ProductPreviewProps {
  refinedImage: string;
}

type ProductType = 'apparel' | 'phone' | 'mug' | 'saree' | 'tile' | 'sticker' | 'greeting';
type SurfaceColor = 'white' | 'black' | 'red' | 'navy' | 'cream';

export const ProductPreview: React.FC<ProductPreviewProps> = ({ refinedImage }) => {
  const [activeProduct, setActiveProduct] = useState<ProductType>('saree');
  const [surfaceColor, setSurfaceColor] = useState<SurfaceColor>('white');
  
  // Greeting Card States
  const [greetingText, setGreetingText] = useState('Happy Celebrations!');
  const [greetingSubtext, setGreetingSubtext] = useState('Wishing you joy and prosperity');
  const [fontSize, setFontSize] = useState(32);
  const [textColor, setTextColor] = useState('#1e293b');
  const [wallpaperSize, setWallpaperSize] = useState<'desktop' | 'mobile'>('desktop');
  const [kolamColorize, setKolamColorize] = useState(false);
  const [kolamColor1, setKolamColor1] = useState('#ff6b6b');
  const [kolamColor2, setKolamColor2] = useState('#4ecdc4');
  const [kolamColor3, setKolamColor3] = useState('#ffe66d');
  const [textPosition, setTextPosition] = useState({ x: 50, y: 50 }); // Percentage position
  const [isDraggingText, setIsDraggingText] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorizedCanvasRef = useRef<HTMLCanvasElement>(null);
  const greetingCardRef = useRef<HTMLDivElement>(null);
  const [displayImage, setDisplayImage] = useState(refinedImage);

  // Update display image when colorization changes
  useEffect(() => {
    const updateImage = async () => {
      if (kolamColorize) {
        const colorized = await colorizeKolam(refinedImage);
        setDisplayImage(colorized);
      } else {
        setDisplayImage(refinedImage);
      }
    };
    updateImage();
  }, [kolamColorize, kolamColor1, kolamColor2, kolamColor3, refinedImage]);
  
  // Transform State for Positioning & Scaling
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, initialX: 0, initialY: 0 });

  // Reset transform when changing product
  useEffect(() => {
    setTransform({ x: 0, y: 0, scale: 1 });
  }, [activeProduct]);

  // Drag Handlers
  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    dragStartRef.current = {
      x: clientX,
      y: clientY,
      initialX: transform.x,
      initialY: transform.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    const dx = clientX - dragStartRef.current.x;
    const dy = clientY - dragStartRef.current.y;

    setTransform(prev => ({
      ...prev,
      x: dragStartRef.current.initialX + dx,
      y: dragStartRef.current.initialY + dy
    }));
  };

  const handleMouseUp = () => setIsDragging(false);

  // Text drag handlers for greeting card
  const handleTextMouseDown = (e: React.MouseEvent) => {
    if (activeProduct !== 'greeting') return;
    e.stopPropagation();
    setIsDraggingText(true);
  };

  const handleTextMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingText || !greetingCardRef.current) return;
    
    const rect = greetingCardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Keep text within bounds (10% to 90%)
    setTextPosition({
      x: Math.max(10, Math.min(90, x)),
      y: Math.max(10, Math.min(90, y))
    });
  };

  const handleTextMouseUp = () => {
    setIsDraggingText(false);
  };

  // Helper to determine text/icon colors based on background
  const isDarkSurface = ['black', 'red', 'navy'].includes(surfaceColor);

  // CSS style to blend the black-on-white drawing onto the product
  const blendStyle: React.CSSProperties = isDarkSurface 
    ? { filter: 'invert(1)', mixBlendMode: 'screen' }
    : { mixBlendMode: 'multiply' };

  const bgColors: Record<SurfaceColor, string> = {
    white: '#ffffff',
    black: '#0f172a',
    red: '#991b1b',
    navy: '#312e81',
    cream: '#fffbeb',
  };

  const products = [
    { id: 'apparel', label: 'Apparel', icon: Shirt },
    { id: 'phone', label: 'Mobile Case', icon: Smartphone },
    { id: 'mug', label: 'Mug', icon: Coffee },
    { id: 'saree', label: 'Saree Border', icon: AlignJustify },
    { id: 'tile', label: 'Floor Tile', icon: Grid },
    { id: 'sticker', label: 'Sticker/Magnet', icon: Sticker },
    { id: 'greeting', label: 'Greeting Card', icon: Mail },
  ] as const;

  // Flood fill algorithm for paint bucket effect
  const floodFill = (imageData: ImageData, x: number, y: number, fillColor: { r: number; g: number; b: number }) => {
    const { width, height, data } = imageData;
    const targetColor = {
      r: data[(y * width + x) * 4],
      g: data[(y * width + x) * 4 + 1],
      b: data[(y * width + x) * 4 + 2]
    };

    // Don't fill if clicking on a dark edge (the kolam lines)
    const targetBrightness = (targetColor.r + targetColor.g + targetColor.b) / 3;
    if (targetBrightness < 128) return;

    // Don't fill if already the target color
    if (targetColor.r === fillColor.r && targetColor.g === fillColor.g && targetColor.b === fillColor.b) return;

    const stack: Array<[number, number]> = [[x, y]];
    const visited = new Set<number>();

    while (stack.length > 0) {
      const [cx, cy] = stack.pop()!;
      const idx = cy * width + cx;

      if (visited.has(idx)) continue;
      if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;

      const pixelIdx = idx * 4;
      const currentColor = {
        r: data[pixelIdx],
        g: data[pixelIdx + 1],
        b: data[pixelIdx + 2]
      };

      // Check if pixel matches target color (with tolerance)
      const tolerance = 30;
      if (
        Math.abs(currentColor.r - targetColor.r) > tolerance ||
        Math.abs(currentColor.g - targetColor.g) > tolerance ||
        Math.abs(currentColor.b - targetColor.b) > tolerance
      ) continue;

      // Check if it's a dark edge
      const brightness = (currentColor.r + currentColor.g + currentColor.b) / 3;
      if (brightness < 128) continue;

      visited.add(idx);

      // Fill this pixel
      data[pixelIdx] = fillColor.r;
      data[pixelIdx + 1] = fillColor.g;
      data[pixelIdx + 2] = fillColor.b;

      // Add neighbors to stack
      stack.push([cx + 1, cy]);
      stack.push([cx - 1, cy]);
      stack.push([cx, cy + 1]);
      stack.push([cx, cy - 1]);
    }
  };

  // Colorize Kolam Function with flood fill
  const colorizeKolam = async (sourceImage: string): Promise<string> => {
    const canvas = colorizedCanvasRef.current;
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
        
        // Find all white/light regions (petals/closed loops) and fill them
        const colors = [kolamColor1, kolamColor2, kolamColor3];
        let colorIndex = 0;
        const processedRegions = new Set<string>();

        // Scan for light regions to fill
        for (let y = 0; y < canvas.height; y += 10) { // Sample every 10 pixels for performance
          for (let x = 0; x < canvas.width; x += 10) {
            const idx = (y * canvas.width + x) * 4;
            const r = imageData.data[idx];
            const g = imageData.data[idx + 1];
            const b = imageData.data[idx + 2];
            const brightness = (r + g + b) / 3;

            // If it's a light region (not the dark kolam lines)
            if (brightness > 200) {
              const regionKey = `${Math.floor(x / 50)}-${Math.floor(y / 50)}`;
              if (!processedRegions.has(regionKey)) {
                processedRegions.add(regionKey);
                
                // Convert hex to RGB
                const color = colors[colorIndex % colors.length];
                const rgb = parseInt(color.slice(1), 16);
                const fillColor = {
                  r: (rgb >> 16) & 255,
                  g: (rgb >> 8) & 255,
                  b: rgb & 255
                };

                floodFill(imageData, x, y, fillColor);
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
  };

  // Greeting Card Functions
  const generateGreetingCard = async (forWallpaper: boolean = false): Promise<string> => {
    const canvas = canvasRef.current;
    if (!canvas) return '';

    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Set canvas dimensions based on type
    if (forWallpaper) {
      if (wallpaperSize === 'desktop') {
        canvas.width = 1920;
        canvas.height = 1080;
      } else {
        canvas.width = 1080;
        canvas.height = 1920;
      }
    } else {
      canvas.width = 800;
      canvas.height = 600;
    }

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    const bgColor = surfaceColor === 'white' ? '#ffffff' : 
                    surfaceColor === 'cream' ? '#FFFBEB' :
                    surfaceColor === 'black' ? '#0f172a' :
                    surfaceColor === 'navy' ? '#1e1b4b' : '#7f1d1d';
    gradient.addColorStop(0, bgColor);
    gradient.addColorStop(1, surfaceColor === 'white' ? '#f8fafc' : bgColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Load and draw kolam image as background
    return new Promise(async (resolve) => {
      // Colorize if enabled
      const imageToUse = kolamColorize ? await colorizeKolam(refinedImage) : refinedImage;
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // Draw kolam as full background with opacity
        ctx.globalAlpha = 0.15;
        
        // Apply blend mode for dark surfaces
        if (['black', 'red', 'navy'].includes(surfaceColor)) {
          ctx.globalCompositeOperation = 'screen';
          ctx.filter = 'invert(1)';
        }
        
        // Draw kolam pattern covering the entire canvas
        const pattern = ctx.createPattern(img, 'repeat');
        if (pattern) {
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        // Reset composite operations
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = 'none';
        ctx.globalAlpha = 1;

        // Draw centered kolam image with higher opacity
        ctx.globalAlpha = 0.3;
        const imgSize = forWallpaper ? Math.min(canvas.width, canvas.height) * 0.6 : canvas.height * 0.7;
        const imgX = (canvas.width - imgSize) / 2;
        const imgY = (canvas.height - imgSize) / 2;
        
        if (['black', 'red', 'navy'].includes(surfaceColor)) {
          ctx.globalCompositeOperation = 'screen';
          ctx.filter = 'invert(1)';
        }
        
        ctx.drawImage(img, imgX, imgY, imgSize, imgSize);
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = 'none';
        ctx.globalAlpha = 1;

        // Draw text over the kolam background using position
        const textX = (canvas.width * textPosition.x) / 100;
        const textY = (canvas.height * textPosition.y) / 100;
        
        // Add text background for better readability
        ctx.fillStyle = `${bgColor}99`; // Semi-transparent background
        const textBoxHeight = forWallpaper ? 200 : 120;
        ctx.fillRect(0, textY - textBoxHeight/2, canvas.width, textBoxHeight);
        
        // Draw text
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
        
        ctx.font = `bold ${forWallpaper ? fontSize * 1.5 : fontSize}px Georgia, serif`;
        ctx.fillText(greetingText, textX, textY - (forWallpaper ? 20 : 10));

        ctx.font = `${forWallpaper ? fontSize * 0.75 : fontSize * 0.6}px Georgia, serif`;
        ctx.fillText(greetingSubtext, textX, textY + (forWallpaper ? 40 : 25));

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Add decorative elements
        ctx.strokeStyle = textColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(textX - 100, textY - (forWallpaper ? 50 : 30));
        ctx.lineTo(textX + 100, textY - (forWallpaper ? 50 : 30));
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(textX - 100, textY + (forWallpaper ? 70 : 45));
        ctx.lineTo(textX + 100, textY + (forWallpaper ? 70 : 45));
        ctx.stroke();

        resolve(canvas.toDataURL('image/png'));
      };
      img.src = imageToUse;
    });
  };

  // Universal share function for all products
  const captureAndShareProduct = async () => {
    // Use greeting card generator for greeting type
    if (activeProduct === 'greeting') {
      return shareToSocial();
    }
    
    // Capture current product view
    const previewElement = document.querySelector('.md\\:col-span-9');
    if (!previewElement) return;

    try {
      // Use refined image for sharing
      const dataUrl = refinedImage;
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const fileName = `kolam-${activeProduct}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Kolam ${products.find(p => p.id === activeProduct)?.label}`,
          text: `Check out this beautiful Kolam design on ${products.find(p => p.id === activeProduct)?.label}!`,
          files: [file]
        });
      } else {
        alert('Sharing not supported. Please use the download button.');
      }
    } catch (err) {
      console.log('Share cancelled or failed:', err);
    }
  };

  const downloadGreetingCard = async () => {
    const dataUrl = await generateGreetingCard(false);
    const link = document.createElement('a');
    link.download = 'kolam-greeting-card.png';
    link.href = dataUrl;
    link.click();
  };

  const downloadWallpaper = async () => {
    const dataUrl = await generateGreetingCard(true);
    const link = document.createElement('a');
    link.download = `kolam-wallpaper-${wallpaperSize}.png`;
    link.href = dataUrl;
    link.click();
  };

  const shareToSocial = async () => {
    const dataUrl = await generateGreetingCard(false);
    
    // Convert to blob for sharing
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const file = new File([blob], 'kolam-greeting.png', { type: 'image/png' });

    if (navigator.share && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Kolam Greeting Card',
          text: greetingText,
          files: [file]
        });
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    } else {
      // Fallback for unsupported browsers
      alert('Sharing not supported on this browser.');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-8 animate-fadeIn select-none">
      {/* Hidden canvases for image generation */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <canvas ref={colorizedCanvasRef} style={{ display: 'none' }} />
      
      {/* Header & Color Picker */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Product Mockups</h3>
          <p className="text-sm text-slate-500">Visualize your Kolam on real-world items</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-200">
          <Palette className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-600 mr-2">Surface:</span>
          {(['white', 'cream', 'black', 'navy', 'red'] as SurfaceColor[]).map((c) => (
            <button
              key={c}
              onClick={() => setSurfaceColor(c)}
              style={{ backgroundColor: bgColors[c] }}
              className={`w-6 h-6 rounded-full border-2 shadow-sm transition-transform hover:scale-110 ${surfaceColor === c ? 'ring-2 ring-indigo-500 ring-offset-1 border-indigo-400' : 'border-slate-300'}`}
              aria-label={`Select ${c} color`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12" style={{ minHeight: '500px' }}>
        {/* Sidebar Navigation */}
        <div className="md:col-span-3 bg-slate-50 border-r border-slate-200 p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto z-10">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveProduct(p.id)}
              type="button"
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap
                ${activeProduct === p.id 
                  ? 'bg-white text-slate-900 shadow-md shadow-slate-200 border-2 border-indigo-500' 
                  : 'text-slate-900 hover:bg-slate-200 hover:text-slate-900 bg-slate-50'}
              `}
              style={{ 
                WebkitTapHighlightColor: 'transparent',
                outline: 'none',
                border: 'none',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                MozUserSelect: 'none',
                msUserSelect: 'none',
                boxShadow: activeProduct === p.id ? '0 4px 6px -1px rgb(129 140 248 / 0.2)' : 'none',
                appearance: 'none',
                WebkitAppearance: 'none'
              }}
              onFocus={(e) => e.currentTarget.blur()}
            >
              <p.icon className="w-5 h-5 flex-shrink-0" style={{ pointerEvents: 'none' }} />
              <span style={{ pointerEvents: 'none', display: 'inline-block' }}>{p.label}</span>
            </button>
          ))}
        </div>

        {/* Main Preview Area */}
        <div 
          className={`
            md:col-span-9 p-4 bg-slate-100 flex justify-center relative
            ${activeProduct === 'greeting' ? 'overflow-auto items-start' : 'overflow-hidden items-center'}
            ${activeProduct === 'greeting' ? '' : (isDragging ? 'cursor-grabbing' : 'cursor-grab')}
          `}
          style={{ height: '500px' }}
          onMouseDown={activeProduct === 'greeting' ? undefined : handleMouseDown}
          onMouseMove={activeProduct === 'greeting' ? undefined : handleMouseMove}
          onMouseUp={activeProduct === 'greeting' ? undefined : handleMouseUp}
          onMouseLeave={activeProduct === 'greeting' ? undefined : handleMouseUp}
          onTouchStart={activeProduct === 'greeting' ? undefined : handleMouseDown}
          onTouchMove={activeProduct === 'greeting' ? undefined : handleMouseMove}
          onTouchEnd={activeProduct === 'greeting' ? undefined : handleMouseUp}
        >
          
          {/* Background Grid Pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
          </div>

          {/* Floating Toolbar */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-full shadow-lg px-4 py-2 flex items-center gap-4 z-50 transition-opacity duration-300"
               onMouseDown={(e) => e.stopPropagation()} 
               onTouchStart={(e) => e.stopPropagation()}
               style={{ display: activeProduct === 'greeting' ? 'none' : 'flex' }}
          >
            <div className="flex items-center gap-2 border-r border-slate-200 pr-4">
               <Move className="w-4 h-4 text-slate-400" />
               <span className="text-xs font-medium text-slate-500">Drag to move</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Minus className="w-3 h-3 text-slate-400 cursor-pointer hover:text-indigo-600" onClick={() => setTransform(p => ({...p, scale: Math.max(0.5, p.scale - 0.1)}))} />
              <input 
                type="range" 
                min="0.5" 
                max="2.5" 
                step="0.1" 
                value={transform.scale}
                onChange={(e) => setTransform(p => ({ ...p, scale: parseFloat(e.target.value) }))}
                className="w-20 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <Plus className="w-3 h-3 text-slate-400 cursor-pointer hover:text-indigo-600" onClick={() => setTransform(p => ({...p, scale: Math.min(2.5, p.scale + 0.1)}))} />
            </div>

            <button 
              onClick={() => setTransform({ x: 0, y: 0, scale: 1 })}
              className="p-1 hover:bg-slate-100 rounded-full transition-colors ml-2"
              title="Reset Position"
            >
              <RotateCcw className="w-4 h-4 text-slate-600" />
            </button>

            <button 
              onClick={captureAndShareProduct}
              className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors ml-2"
              title="Share to Social Media"
            >
              <Share2 className="w-4 h-4" />
              <span className="text-xs font-medium">Share</span>
            </button>
          </div>

          {/* APPAREL MOCKUP - Realistic T-Shirt */}
          {activeProduct === 'apparel' && (
            <div className="relative" style={{ width: '400px', height: '500px' }}>
              {/* Studio Background */}
              <div className="absolute inset-0 bg-gradient-to-b from-slate-100 to-slate-200 rounded-lg"></div>
              
              {/* Ground Shadow */}
              <div 
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 h-12 rounded-full blur-2xl opacity-30"
                style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)' }}
              ></div>
              
              {/* T-Shirt Container */}
              <div className="absolute inset-0 flex items-center justify-center">
                <svg viewBox="0 0 200 240" className="w-full h-full" style={{ filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.2))' }}>
                  <defs>
                    {/* Fabric Texture */}
                    <pattern id="cottonTexture" x="0" y="0" width="3" height="3" patternUnits="userSpaceOnUse">
                      <rect width="3" height="3" fill={bgColors[surfaceColor]} />
                      <circle cx="0.5" cy="0.5" r="0.3" fill="rgba(0,0,0,0.015)" />
                      <circle cx="2" cy="2" r="0.3" fill="rgba(0,0,0,0.015)" />
                    </pattern>
                    
                    {/* Fabric Sheen */}
                    <linearGradient id="fabricSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
                      <stop offset="50%" stopColor="rgba(255,255,255,0.03)" />
                      <stop offset="100%" stopColor="rgba(0,0,0,0.08)" />
                    </linearGradient>
                    
                    {/* Wrinkle Shadow */}
                    <filter id="wrinkleShadow">
                      <feGaussianBlur in="SourceAlpha" stdDeviation="1" />
                      <feOffset dx="0" dy="1" result="offsetblur" />
                      <feFlood floodColor="rgba(0,0,0,0.2)" />
                      <feComposite in2="offsetblur" operator="in" />
                      <feMerge>
                        <feMergeNode />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  
                  {/* T-Shirt Body */}
                  <path 
                    d="M60,45 C60,45 70,45 75,35 C77,30 80,30 82,35 C87,45 97,45 97,45 L140,45 L155,65 L142,72 L142,220 L58,220 L58,72 L45,65 L60,45 Z" 
                    fill="url(#cottonTexture)"
                    stroke="rgba(0,0,0,0.1)"
                    strokeWidth="0.8"
                  />
                  
                  {/* Collar V-Neck */}
                  <path 
                    d="M75,35 C77,30 80,30 82,35 L82,50 C82,50 79,48 78.5,48 C78,48 75,50 75,50 Z" 
                    fill="url(#cottonTexture)"
                    stroke="rgba(0,0,0,0.15)"
                    strokeWidth="1"
                  />
                  
                  {/* Collar Stitching */}
                  <path 
                    d="M75,35 C77,30 80,30 82,35" 
                    fill="none"
                    stroke="rgba(0,0,0,0.2)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeDasharray="2,1"
                  />
                  
                  {/* Left Sleeve Seam */}
                  <line x1="58" y1="72" x2="58" y2="220" stroke="rgba(0,0,0,0.15)" strokeWidth="1" strokeDasharray="3,2" />
                  
                  {/* Right Sleeve Seam */}
                  <line x1="142" y1="72" x2="142" y2="220" stroke="rgba(0,0,0,0.15)" strokeWidth="1" strokeDasharray="3,2" />
                  
                  {/* Bottom Hem */}
                  <line x1="58" y1="217" x2="142" y2="217" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" strokeDasharray="2,1" />
                  
                  {/* Left Sleeve Wrinkles */}
                  <path d="M58,85 Q63,92 58,100" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="0.8" />
                  <path d="M52,78 Q56,85 52,92" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="0.6" />
                  <path d="M58,110 Q62,115 58,120" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.5" />
                  
                  {/* Right Sleeve Wrinkles */}
                  <path d="M142,85 Q137,92 142,100" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="0.8" />
                  <path d="M148,78 Q144,85 148,92" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="0.6" />
                  <path d="M142,110 Q138,115 142,120" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.5" />
                  
                  {/* Torso Wrinkles - Horizontal */}
                  <path d="M70,110 Q100,113 130,110" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="0.7" />
                  <path d="M68,140 Q100,143 132,140" fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth="0.6" />
                  <path d="M70,170 Q100,172 130,170" fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth="0.5" />
                  
                  {/* Fabric Sheen Overlay */}
                  <ellipse cx="85" cy="90" rx="25" ry="35" fill="url(#fabricSheen)" opacity="0.7" />
                  <ellipse cx="115" cy="100" rx="20" ry="30" fill="url(#fabricSheen)" opacity="0.5" />
                  
                  {/* Collar Shadow */}
                  <ellipse cx="78.5" cy="50" rx="12" ry="4" fill="rgba(0,0,0,0.12)" opacity="0.6" />
                  
                  {/* Sleeve Fold Shadows */}
                  <path d="M58,72 L58,80 Q62,78 58,72" fill="rgba(0,0,0,0.1)" />
                  <path d="M142,72 L142,80 Q138,78 142,72" fill="rgba(0,0,0,0.1)" />
                </svg>
                
                {/* Kolam Design - Auto-centered on Chest */}
                <div 
                  className="absolute flex items-center justify-center"
                  style={{
                    top: '38%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '140px',
                    height: '140px'
                  }}
                >
                  <img 
                    src={refinedImage} 
                    alt="Kolam Print" 
                    className="w-full h-full object-contain"
                    style={{
                      ...blendStyle,
                      transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                      opacity: 0.92,
                      filter: `${blendStyle.filter || ''} contrast(1.08) brightness(0.96) saturate(1.05)`,
                      imageRendering: 'crisp-edges'
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* MOBILE CASE MOCKUP - Android Phone */}
          {activeProduct === 'phone' && (
            <div className="relative pointer-events-none flex items-center justify-center">
              <div className="relative" style={{ width: '300px', height: '450px' }}>
                {/* Studio Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-100 to-slate-200 rounded-lg"></div>
                
                {/* Phone Shadow */}
                <div 
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 w-40 h-12 rounded-full blur-2xl opacity-35"
                  style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)' }}
                ></div>
                
                {/* Phone Container - Centered */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  {/* Android Phone Back Case */}
                  <div 
                    className="relative shadow-2xl"
                    style={{ 
                      width: '180px',
                      height: '360px',
                      backgroundColor: bgColors[surfaceColor],
                      borderRadius: '28px',
                      border: `3px solid ${surfaceColor === 'white' || surfaceColor === 'cream' ? '#cbd5e1' : 'rgba(0,0,0,0.2)'}`,
                      boxShadow: `
                        0 25px 50px -12px rgba(0,0,0,0.3),
                        inset 1px 0 3px rgba(255,255,255,0.15),
                        inset -1px 0 3px rgba(0,0,0,0.1)
                      `
                    }}
                  >
                    {/* Camera Module - Top Left */}
                    <div 
                      className="absolute top-4 left-4 w-16 h-16 rounded-2xl shadow-lg z-30"
                      style={{
                        backgroundColor: bgColors[surfaceColor],
                        border: '2px solid rgba(0,0,0,0.1)',
                        boxShadow: `
                          0 4px 12px rgba(0,0,0,0.25),
                          inset 0 1px 2px rgba(255,255,255,0.2),
                          inset 0 -1px 2px rgba(0,0,0,0.15)
                        `
                      }}
                    >
                      {/* Primary Camera Lens */}
                      <div 
                        className="absolute top-2 left-2 w-10 h-10 rounded-full"
                        style={{
                          background: 'radial-gradient(circle, #1a1a2e 0%, #0f0f1a 100%)',
                          border: '2px solid rgba(100,100,120,0.4)',
                          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.6), 0 1px 2px rgba(255,255,255,0.1)'
                        }}
                      >
                        {/* Lens Glass Reflection */}
                        <div 
                          className="absolute top-1 left-1 w-6 h-6 rounded-full"
                          style={{
                            background: 'radial-gradient(circle at 30% 30%, rgba(100,150,255,0.3) 0%, transparent 60%)',
                          }}
                        ></div>
                        {/* Center Lens */}
                        <div 
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full"
                          style={{
                            background: 'radial-gradient(circle, #000 0%, #1a1a2e 100%)',
                            border: '1px solid rgba(80,80,100,0.3)'
                          }}
                        ></div>
                      </div>
                      
                      {/* Secondary Camera/Flash */}
                      <div 
                        className="absolute bottom-2 right-2 w-4 h-4 rounded-full"
                        style={{
                          background: 'radial-gradient(circle, #2a2a3e 0%, #1a1a2e 100%)',
                          border: '1px solid rgba(80,80,100,0.3)',
                          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)'
                        }}
                      ></div>
                    </div>
                    
                    {/* Side Power Button */}
                    <div 
                      className="absolute right-0 top-24 w-1 h-12 rounded-l-sm z-20"
                      style={{
                        backgroundColor: bgColors[surfaceColor],
                        boxShadow: 'inset 1px 0 2px rgba(0,0,0,0.2), -1px 0 1px rgba(255,255,255,0.1)'
                      }}
                    ></div>
                    
                    {/* Volume Buttons */}
                    <div 
                      className="absolute right-0 top-32 w-1 h-8 rounded-l-sm z-20"
                      style={{
                        backgroundColor: bgColors[surfaceColor],
                        boxShadow: 'inset 1px 0 2px rgba(0,0,0,0.2), -1px 0 1px rgba(255,255,255,0.1)'
                      }}
                    ></div>
                    
                    {/* Kolam Design - Safe Printable Area (avoiding camera) */}
                    <div 
                      className="absolute flex items-center justify-center z-10"
                      style={{
                        top: '88px',
                        left: '12px',
                        right: '12px',
                        bottom: '12px'
                      }}
                    >
                      <div className="w-full h-full flex items-center justify-center p-2">
                        <img 
                          src={refinedImage} 
                          alt="Case Print" 
                          className="max-w-full max-h-full object-contain"
                          style={{
                            ...blendStyle,
                            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                            filter: `${blendStyle.filter || ''} contrast(1.1) brightness(0.95) saturate(1.05) drop-shadow(0 2px 3px rgba(0,0,0,0.12))`,
                            opacity: 0.88,
                            width: '140px',
                            height: '220px',
                            objectFit: 'contain'
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Glossy/Matte Finish Overlay */}
                    <div 
                      className="absolute inset-0 rounded-[25px] pointer-events-none z-20"
                      style={{
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.08) 100%)'
                      }}
                    ></div>
                    
                    {/* Left Edge Highlight */}
                    <div 
                      className="absolute top-8 left-2 w-8 h-64 rounded-full pointer-events-none z-25"
                      style={{
                        background: 'linear-gradient(90deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
                        filter: 'blur(6px)',
                        opacity: 0.6
                      }}
                    ></div>
                    
                    {/* Top Corner Reflection */}
                    <div 
                      className="absolute top-2 right-4 w-12 h-20 rounded-full pointer-events-none z-25"
                      style={{
                        background: 'radial-gradient(ellipse, rgba(255,255,255,0.2) 0%, transparent 70%)',
                        filter: 'blur(8px)'
                      }}
                    ></div>
                    
                    {/* Bottom Shadow */}
                    <div 
                      className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none z-20 rounded-b-[25px]"
                      style={{
                        background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.08) 100%)'
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MUG MOCKUP - Square Ceramic Mug */}
          {activeProduct === 'mug' && (
            <div className="relative pointer-events-none flex items-center justify-center">
              <div className="relative" style={{ width: '350px', height: '400px' }}>
                {/* Studio Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-100 to-slate-200 rounded-lg"></div>
                
                {/* Ground Shadow */}
                <div 
                  className="absolute bottom-8 left-1/2 -translate-x-1/2 w-56 h-10 rounded-full blur-2xl opacity-35"
                  style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)' }}
                ></div>
                
                {/* Mug Container - Centered */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  {/* Square Mug Body */}
                  <div 
                    className="relative shadow-2xl"
                    style={{ 
                      width: '240px',
                      height: '280px',
                      backgroundColor: bgColors[surfaceColor],
                      borderRadius: '8px 8px 12px 12px',
                      border: `2px solid ${surfaceColor === 'white' || surfaceColor === 'cream' ? '#d1d5db' : 'rgba(0,0,0,0.2)'}`,
                      boxShadow: `
                        0 20px 40px -10px rgba(0,0,0,0.3),
                        inset 2px 0 6px rgba(255,255,255,0.15),
                        inset -2px 0 6px rgba(0,0,0,0.1)
                      `
                    }}
                  >
                    {/* Top Rim */}
                    <div 
                      className="absolute -top-1 left-0 right-0 h-8 border-b-2"
                      style={{
                        backgroundColor: bgColors[surfaceColor],
                        borderRadius: '8px 8px 0 0',
                        borderBottomColor: 'rgba(0,0,0,0.15)',
                        boxShadow: 'inset 0 -3px 6px rgba(0,0,0,0.12), 0 -1px 3px rgba(255,255,255,0.25)'
                      }}
                    >
                      {/* Rim Highlight */}
                      <div 
                        className="absolute inset-0 rounded-t-lg"
                        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, transparent 60%)' }}
                      ></div>
                    </div>
                    
                    {/* Front Flat Panel - Printable Area */}
                    <div 
                      className="absolute left-0 right-0 top-12 bottom-8 flex items-center justify-center px-8 z-20"
                    >
                      {/* Kolam Design - Auto-centered with margins */}
                      <div className="w-full h-full flex items-center justify-center p-4">
                        <img 
                          src={refinedImage} 
                          alt="Ceramic Print" 
                          className="max-w-full max-h-full object-contain"
                          style={{
                            ...blendStyle,
                            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                            filter: `${blendStyle.filter || ''} contrast(1.12) brightness(0.94) drop-shadow(0 2px 3px rgba(0,0,0,0.15))`,
                            opacity: 0.9,
                            width: '160px',
                            height: '180px',
                            objectFit: 'contain'
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Left Edge Shadow */}
                    <div 
                      className="absolute top-0 bottom-0 left-0 w-12 pointer-events-none z-10"
                      style={{
                        background: 'linear-gradient(90deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.05) 50%, transparent 100%)'
                      }}
                    ></div>
                    
                    {/* Right Edge Shadow */}
                    <div 
                      className="absolute top-0 bottom-0 right-0 w-12 pointer-events-none z-10"
                      style={{
                        background: 'linear-gradient(270deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.04) 50%, transparent 100%)'
                      }}
                    ></div>
                    
                    {/* Left Highlight - Ceramic Reflection */}
                    <div 
                      className="absolute top-16 left-4 w-16 h-48 pointer-events-none z-30"
                      style={{
                        background: 'linear-gradient(90deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
                        filter: 'blur(12px)',
                        opacity: 0.7
                      }}
                    ></div>
                    
                    {/* Center Highlight */}
                    <div 
                      className="absolute top-20 left-1/2 -translate-x-1/2 w-20 h-40 pointer-events-none z-30"
                      style={{
                        background: 'radial-gradient(ellipse, rgba(255,255,255,0.25) 0%, transparent 70%)',
                        filter: 'blur(8px)'
                      }}
                    ></div>
                    
                    {/* Bottom Shadow */}
                    <div 
                      className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none z-10"
                      style={{
                        background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.1) 100%)',
                        borderRadius: '0 0 12px 12px'
                      }}
                    ></div>
                  </div>
                  
                  {/* Square Handle - Right Side */}
                  <div 
                    className="absolute -right-10 top-20 w-14 h-24 border-[10px] rounded-r-2xl shadow-xl z-0"
                    style={{ 
                      borderColor: bgColors[surfaceColor],
                      borderLeftColor: 'transparent',
                      backgroundColor: 'transparent',
                      boxShadow: `
                        0 6px 15px rgba(0,0,0,0.25),
                        inset -2px 0 6px rgba(0,0,0,0.12),
                        inset 2px 0 6px rgba(255,255,255,0.25)
                      `
                    }}
                  >
                    {/* Handle Inner Highlight */}
                    <div 
                      className="absolute inset-0 rounded-r-2xl"
                      style={{
                        background: 'radial-gradient(ellipse at 25% 50%, rgba(255,255,255,0.2) 0%, transparent 65%)'
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SAREE BORDER MOCKUP */}
          {activeProduct === 'saree' && (
            <div className="w-full max-w-2xl flex flex-col gap-0 shadow-2xl rounded-lg overflow-hidden pointer-events-none">
               {/* Saree Body */}
               <div className="h-64 w-full relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 50%, #f9a8d4 100%)' }}>
                  <div 
                    className="absolute inset-0 opacity-5 will-change-transform" 
                    style={{ 
                        backgroundImage: `url(${refinedImage})`, 
                        backgroundSize: '150px', 
                        backgroundRepeat: 'repeat',
                        backgroundPosition: `${transform.x}px ${transform.y}px`
                    }}
                  ></div>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-white/20"></div>
                  <div className="absolute bottom-4 left-4">
                    <span className="text-xs font-semibold uppercase tracking-widest text-pink-900/70 bg-white/80 px-3 py-1.5 rounded-full shadow">Saree Body</span>
                  </div>
               </div>
               
               {/* Saree Border with Kolam Pattern */}
               <div className="h-32 w-full relative flex items-center overflow-hidden border-t-2 border-yellow-600/30" style={{ backgroundColor: bgColors[surfaceColor] }}>
                  {/* Decorative top edge */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 via-yellow-600 to-yellow-500"></div>
                  
                  {/* Kolam Pattern on Border */}
                  <div 
                    className="absolute inset-0 w-full h-full will-change-transform"
                    style={{
                      backgroundImage: `url(${refinedImage})`,
                      backgroundSize: `${120 * transform.scale}px auto`,
                      backgroundRepeat: 'repeat-x',
                      backgroundPosition: `${transform.x}px center`,
                      ...blendStyle
                    }}
                  ></div>
                  
                  {/* Gold thread effect */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 via-yellow-600 to-yellow-500"></div>
                  
                  <div className="absolute top-2 left-2 z-10">
                     <span className="text-xs font-semibold uppercase tracking-widest text-yellow-700 bg-yellow-100/90 px-3 py-1.5 rounded-full shadow-sm">Saree Border</span>
                  </div>
               </div>
            </div>
          )}

          {/* TILE MOCKUP */}
          {activeProduct === 'tile' && (
            <div className="grid grid-cols-2 gap-1 bg-slate-300 p-1 shadow-2xl pointer-events-none">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-32 h-32 relative overflow-hidden" style={{ backgroundColor: bgColors[surfaceColor] }}>
                  <div 
                    className="absolute inset-0 will-change-transform"
                    style={{
                        backgroundImage: `url(${refinedImage})`,
                        backgroundSize: `${80 * transform.scale}%`,
                        backgroundPosition: `center`,
                        backgroundRepeat: 'no-repeat',
                        transform: `translate(${transform.x}px, ${transform.y}px)`, // Use translate for individual tile centering
                        ...blendStyle
                    }}
                  ></div>
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/30"></div>
                </div>
              ))}
            </div>
          )}

          {/* STICKER MOCKUP */}
          {activeProduct === 'sticker' && (
            <div className="relative pointer-events-none">
              <div 
                className="absolute inset-0 bg-black/30 blur-lg rounded-full transition-transform"
                style={{ transform: `translate(${transform.x}px, ${transform.y + 10}px) scale(${transform.scale})` }}
              ></div>
              
              <div 
                className="relative bg-white p-2 rounded-2xl shadow-sm border-4 border-white ring-1 ring-slate-200 will-change-transform"
                style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})` }}
              >
                <img 
                  src={refinedImage} 
                  className="w-48 h-48 object-contain"
                />
              </div>
            </div>
          )}

          {/* GREETING CARD MOCKUP */}
          {activeProduct === 'greeting' && (
            <div className="w-full flex flex-row gap-4 p-4 items-start" style={{ pointerEvents: 'auto' }}>
              {/* Greeting Card Preview */}
              <div 
                ref={greetingCardRef}
                className={`relative rounded-xl shadow-xl border-2 border-white ring-1 ring-slate-200 overflow-hidden flex-shrink-0 ${isDraggingText ? 'cursor-move' : 'cursor-default'}`}
                style={{ width: '300px', height: '220px', backgroundColor: bgColors[surfaceColor] }}
                onMouseMove={handleTextMouseMove}
                onMouseUp={handleTextMouseUp}
                onMouseLeave={handleTextMouseUp}
              >
                {/* Kolam Background Pattern */}
                <div 
                  className="absolute inset-0 opacity-15"
                  style={{
                    backgroundImage: `url(${displayImage})`,
                    backgroundRepeat: 'repeat',
                    backgroundSize: '50px 50px',
                    ...(kolamColorize ? {} : (['black', 'red', 'navy'].includes(surfaceColor) ? { filter: 'invert(1)', mixBlendMode: 'screen' } : { mixBlendMode: 'multiply' }))
                  }}
                ></div>
                
                {/* Central Kolam Image */}
                <div 
                  className="absolute inset-0 flex items-center justify-center opacity-30"
                  style={{
                    ...(kolamColorize ? {} : (['black', 'red', 'navy'].includes(surfaceColor) ? { filter: 'invert(1)', mixBlendMode: 'screen' } : { mixBlendMode: 'multiply' }))
                  }}
                >
                  <img 
                    src={displayImage} 
                    alt="Kolam Design"
                    className="w-[60%] h-[60%] object-contain"
                  />
                </div>

                {/* Greeting Text Overlay - Now Draggable */}
                <div 
                  className="absolute z-10 text-center space-y-1 cursor-move select-none"
                  style={{
                    left: `${textPosition.x}%`,
                    top: `${textPosition.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  onMouseDown={handleTextMouseDown}
                >
                  <div 
                    className="w-12 h-0.5 mx-auto mb-1"
                    style={{ backgroundColor: textColor, opacity: 0.5 }}
                  ></div>
                  <h2 
                    className="font-bold font-serif whitespace-nowrap"
                    style={{ 
                      fontSize: `${Math.min(fontSize, 16)}px`, 
                      color: textColor,
                      textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                    }}
                  >
                    {greetingText}
                  </h2>
                  <p 
                    className="font-serif whitespace-nowrap"
                    style={{ 
                      fontSize: `${Math.min(fontSize * 0.5, 10)}px`, 
                      color: textColor,
                      opacity: 0.9,
                      textShadow: '0 1px 1px rgba(0,0,0,0.2)'
                    }}
                  >
                    {greetingSubtext}
                  </p>
                  <div className="flex justify-center pt-1">
                    <div 
                      className="w-12 h-0.5"
                      style={{ backgroundColor: textColor, opacity: 0.5 }}
                    ></div>
                  </div>
                </div>
              </div>

                {/* Customization Panel - Now on the Right */}
                <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-lg p-3 space-y-2 border border-slate-200 shadow-md overflow-y-auto" style={{ maxHeight: '450px' }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Type className="w-4 h-4 text-indigo-600" />
                      <h3 className="font-semibold text-slate-900 text-sm">Customize Card</h3>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      <Move className="w-3 h-3" />
                      Drag text
                    </div>
                  </div>

                  {/* Text Inputs */}
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Main Greeting</label>
                      <input 
                        type="text"
                        value={greetingText}
                        onChange={(e) => setGreetingText(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                        placeholder="Enter greeting..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Sub-text</label>
                      <input 
                        type="text"
                        value={greetingSubtext}
                        onChange={(e) => setGreetingSubtext(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                        placeholder="Enter sub-text..."
                      />
                    </div>
                  </div>

                  {/* Font Size & Color */}
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600 mb-1">Size: {fontSize}px</label>
                      <input 
                        type="range"
                        min="20"
                        max="64"
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Color</label>
                      <input 
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-10 h-8 rounded border border-slate-300 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Kolam Colorization */}
                  <div className="border-t border-slate-200 pt-2 space-y-1">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox"
                        id="colorize-kolam"
                        checked={kolamColorize}
                        onChange={(e) => setKolamColorize(e.target.checked)}
                        className="w-3 h-3 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                      />
                      <label htmlFor="colorize-kolam" className="text-xs font-medium text-slate-700 flex items-center gap-1">
                        <Palette className="w-3 h-3 text-indigo-600" />
                        Colorize Kolam
                      </label>
                    </div>

                    {kolamColorize && (
                      <div className="flex gap-2 pl-5">
                        <input type="color" value={kolamColor1} onChange={(e) => setKolamColor1(e.target.value)} className="w-8 h-6 rounded border border-slate-300 cursor-pointer" />
                        <input type="color" value={kolamColor2} onChange={(e) => setKolamColor2(e.target.value)} className="w-8 h-6 rounded border border-slate-300 cursor-pointer" />
                        <input type="color" value={kolamColor3} onChange={(e) => setKolamColor3(e.target.value)} className="w-8 h-6 rounded border border-slate-300 cursor-pointer" />
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => { downloadGreetingCard(); }}
                      className="flex items-center gap-1 px-2 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium text-xs border border-blue-700 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => { shareToSocial(); }}
                      className="flex items-center gap-1 px-2 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm font-medium text-xs border border-green-700 cursor-pointer"
                    >
                      <Share2 className="w-3 h-3" />
                      Share
                    </button>

                    <button
                      type="button"
                      onClick={() => { setTextPosition({ x: 50, y: 50 }); }}
                      className="flex items-center gap-2 px-3 py-2 bg-white text-gray-800 rounded-lg hover:bg-gray-100 transition-colors shadow-md font-medium text-sm border border-gray-300 cursor-pointer"
                      title="Reset text position"
                    >
                      <RotateCcw className="w-4 h-4 text-gray-600" />
                      Reset
                    </button>
                  </div>

                  {/* Wallpaper Section */}
                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200">
                    <select
                      value={wallpaperSize}
                      onChange={(e) => setWallpaperSize(e.target.value as 'desktop' | 'mobile')}
                      className="px-1.5 py-1 border border-gray-300 rounded text-xs text-gray-800 focus:ring-1 focus:ring-indigo-500 focus:border-transparent bg-white shadow-sm cursor-pointer"
                    >
                      <option value="desktop">Desktop</option>
                      <option value="mobile">Mobile</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => { downloadWallpaper(); }}
                      className="flex items-center gap-1 px-2 py-1.5 bg-white text-gray-800 rounded-lg hover:bg-gray-100 transition-colors shadow-sm font-medium text-xs border border-gray-300 cursor-pointer"
                    >
                      <Monitor className="w-3 h-3 text-gray-600" />
                      Wallpaper
                    </button>
                  </div>
                </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
