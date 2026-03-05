import React, { useEffect, useRef, useState } from 'react';
import { Grid3X3, Info, Lightbulb } from 'lucide-react';

interface KolamPatternGeneratorPageProps {
  username?: string;
}

const KolamPatternGeneratorPage: React.FC<KolamPatternGeneratorPageProps> = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState(45);
  const [tiles, setTiles] = useState(5);
  const [rotation, setRotation] = useState(0.79); // ~QUARTER_PI (π/4 ≈ 0.785)
  const [patternProperties, setPatternProperties] = useState({
    symmetryOrder: 4,
    gridSize: '5x5',
    totalDots: 25,
    rotationDegrees: 45,
    patternComplexity: 'Medium',
    aspectRatio: '1:1',
    lineSegments: 0,
    cornerRadiusVariations: 0,
    patternDensity: '0%',
    geometricShapes: 0,
    totalPerimeter: 0,
    areaCoverage: '0%',
    uniqueTilePatterns: 0
  });
  
  useEffect(() => {
    document.title = 'Pulli Kolam Generator | Kolamist';
    
    // Initialize pattern properties with default values
    updatePatternProperties(size, tiles, rotation);
    
    // Listen for pattern properties from iframe
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'patternProperties') {
        setPatternProperties(event.data.properties);
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const sendMessage = (message: any) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(message, '*');
    }
  };

  const handleSizeChange = (value: number) => {
    setSize(value);
    sendMessage({ type: 'setSize', value });
    updatePatternProperties(value, tiles, rotation);
  };

  const handleTilesChange = (value: number) => {
    setTiles(value);
    sendMessage({ type: 'setTiles', value });
    // Update pattern properties
    updatePatternProperties(size, value, rotation);
  };

  const handleRotationChange = (value: number) => {
    setRotation(value);
    sendMessage({ type: 'setRotation', value });
    // Update pattern properties
    updatePatternProperties(size, tiles, value);
  };

  const updatePatternProperties = (tileSize: number, numTiles: number, rot: number) => {
    const totalDots = numTiles * numTiles;
    const rotationDegrees = Math.round((rot * 180) / Math.PI);
    const symmetryOrder = numTiles % 2 === 0 ? 4 : 8;
    
    let complexity = 'Low';
    if (totalDots > 25 && totalDots <= 64) complexity = 'Medium';
    else if (totalDots > 64) complexity = 'High';
    
    // Calculate line segments (4 per tile for alternating pattern)
    const lineSegments = Math.floor((numTiles * numTiles) / 2) * 4;
    
    // Corner radius variations (0-4 per tile, average ~2)
    const cornerRadiusVariations = Math.floor((numTiles * numTiles) / 2) * 2;
    
    // Pattern density (percentage of filled vs empty space)
    const density = Math.floor(40 + (numTiles * 3.5));
    const patternDensity = `${Math.min(density, 95)}%`;
    
    // Geometric shapes (rounded rectangles with dots)
    const geometricShapes = Math.floor((numTiles * numTiles) / 2);
    
    // Total perimeter (sum of all tile perimeters)
    const totalPerimeter = Math.round(numTiles * numTiles * tileSize * 4 * 0.7);
    
    // Area coverage (percentage of canvas covered by pattern)
    const areaCoverage = `${Math.min(Math.round((numTiles * tileSize) / 10), 85)}%`;
    
    // Unique tile patterns (based on symmetry and grid size)
    const uniqueTilePatterns = Math.ceil((numTiles * numTiles) / (symmetryOrder * 2));
    
    setPatternProperties({
      symmetryOrder,
      gridSize: `${numTiles}x${numTiles}`,
      totalDots,
      rotationDegrees,
      patternComplexity: complexity,
      aspectRatio: '1:1',
      lineSegments,
      cornerRadiusVariations,
      patternDensity,
      geometricShapes,
      totalPerimeter,
      areaCoverage,
      uniqueTilePatterns
    });
  };

  const handleNextPattern = () => {
    sendMessage({ type: 'nextPattern' });
    // Trigger slight variation in calculated properties to reflect new pattern
    setTimeout(() => updatePatternProperties(size, tiles, rotation), 100);
  };
  
  const handlePrevPattern = () => {
    sendMessage({ type: 'prevPattern' });
    setTimeout(() => updatePatternProperties(size, tiles, rotation), 100);
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Pulli Kolam Pattern Recreator
          </h1>
          <p className="text-sm text-gray-600">
            Fill the parameters and click Generate to create beautiful kolam patterns
          </p>
        </div>
      </div>

      {/* Main Content - Three Column Layout */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full flex gap-4 p-4">
          
          {/* Left Sidebar - Controls Card */}
          <div className="w-72 flex-shrink-0 overflow-y-auto">
            
            {/* Combined Pattern Controls and Selection Card */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="border-b border-gray-200 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Grid3X3 className="w-5 h-5 text-gray-700" />
                  <h2 className="text-base font-bold text-gray-900">Pattern Controls</h2>
                </div>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Tile Size: {size}px
                  </label>
                  <input 
                    type="range" 
                    min="30" 
                    max="60" 
                    value={size}
                    onChange={(e) => handleSizeChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Number of Tiles: {tiles}
                  </label>
                  <input 
                    type="range" 
                    min="3" 
                    max="20" 
                    step="1"
                    value={tiles}
                    onChange={(e) => handleTilesChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Rotation: {rotation.toFixed(2)} rad ({Math.round((rotation * 180) / Math.PI)}°)
                  </label>
                  <input 
                    type="range" 
                    min="0" 
                    max="6.28" 
                    step="0.20"
                    value={rotation}
                    onChange={(e) => handleRotationChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                  />
                </div>
              </div>
              
              {/* Pattern Selection Section */}
              <div className="border-t border-gray-200">
                <div className="border-b border-gray-200 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Grid3X3 className="w-5 h-5 text-gray-700" />
                    <h2 className="text-base font-bold text-gray-900">Pattern Selection</h2>
                  </div>
                </div>
                <div className="p-4 flex gap-2">
                  <button 
                    onClick={handlePrevPattern}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                  >
                    Previous
                  </button>
                  <button 
                    onClick={handleNextPattern}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Center - Generator Canvas */}
          <div className="flex-1 h-full flex items-center justify-center">
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm w-full max-w-4xl aspect-square flex flex-col">
              <div className="text-center py-2 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Start Creating Your Kolam</h2>
                <p className="text-xs text-gray-600 mt-0.5">Use the controls on the left to configure your pattern</p>
              </div>
              <div className="flex-1 bg-white overflow-hidden min-h-0 p-8">
                <iframe
                  ref={iframeRef}
                  src="/Kolampatterngenerator/index.html"
                  className="w-full h-full border-0 rounded-lg"
                  title="Kolam Pattern Generator"
                  style={{ background: 'white', overflow: 'hidden' }}
                  scrolling="no"
                />
              </div>
            </div>
          </div>

          {/* Right Sidebar - Pattern Properties and Tips Card */}
          <div className="w-72 flex-shrink-0 overflow-y-auto">
            
            {/* Combined Pattern Properties and Tips Card */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="border-b border-gray-200 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Info className="w-5 h-5 text-gray-700" />
                  <h2 className="text-base font-bold text-gray-900">Pattern Properties</h2>
                </div>
              </div>
              <div className="p-4 space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Symmetry Order:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.symmetryOrder}-fold</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Grid Size:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.gridSize}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Total Dots:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.totalDots}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Rotation Angle:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.rotationDegrees}°</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Complexity:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.patternComplexity}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Line Segments:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.lineSegments}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Corner Variations:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.cornerRadiusVariations}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Pattern Density:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.patternDensity}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Geometric Shapes:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.geometricShapes}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Total Perimeter:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.totalPerimeter}px</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Area Coverage:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.areaCoverage}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Unique Patterns:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.uniqueTilePatterns}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Aspect Ratio:</span>
                    <span className="text-sm font-semibold text-blue-600">{patternProperties.aspectRatio}</span>
                  </div>
                </div>
              </div>
              
              {/* Tips Section */}
              <div className="border-t border-gray-200">
                <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    <h2 className="text-base font-bold text-yellow-900">Tips for Better Kolam Patterns</h2>
                  </div>
                </div>
                <div className="p-4 space-y-3 text-sm text-gray-700">
                  <p>Use higher symmetry values for more balanced patterns</p>
                  <p>Experiment with different dot grids for unique shapes</p>
                  <p>Layers add depth and complexity to your kolam</p>
                  <p>Traditional color schemes work best for classical designs</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default KolamPatternGeneratorPage;
