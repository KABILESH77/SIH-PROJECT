/**
 * Aipan Art Generator Page
 * Integrated frontend from Aipan-Kolam with Flask backend
 * Traditional Folk Art from Kumaon, Uttarakhand
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import './AipanGeneratorPage.css';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Palette, Settings, Grid3X3, Info, Lightbulb, Play, Pause, Download } from 'lucide-react';
import '../../styles/generator-layout.css';
import { API_BASE_URL, apiFetch, createAuthenticatedSSE } from '../../config';

// Types
interface Preset {
  name: string;
  pattern_type: string;
  background_color: string;
  outer_border?: boolean;
  outer_radius?: number;
  outer_dots?: boolean;
  outer_dot_count?: number;
  zigzag_border?: boolean;
  zigzag_inner?: number;
  zigzag_outer?: number;
  zigzag_count?: number;
  lotus_petals?: boolean;
  petal_symmetry?: number;
  petal_inner_radius?: number;
  petal_outer_radius?: number;
  spirals?: boolean;
  spiral_radius?: number;
  spiral_count?: number;
  central_symbol?: string;
  symbol_size?: number;
  footprints?: boolean;
  inner_dots?: boolean;
  square_size?: number;
  border_width?: number;
  floral_border?: boolean;
  flower_count?: number;
  scallop_radius?: number;
  scallop_count?: number;
  scallop_depth?: number;
  hatching?: boolean;
  flower_ring?: boolean;
  paisley_ring?: boolean;
  diyas?: boolean;
  bells?: boolean;
  chain_pattern?: boolean;
  rice_grains?: boolean;
  wave_border?: boolean;
  star_pattern?: boolean;
  double_lotus?: boolean;
  [key: string]: any;
}

interface Operation {
  type: string;
  formula: string;
  params: Record<string, any>;
  description: string;
}

interface Config {
  pattern_type: string;
  background_color: string;
  outer_border: boolean;
  outer_radius: number;
  outer_dots: boolean;
  outer_dot_count: number;
  zigzag_border: boolean;
  zigzag_inner: number;
  zigzag_outer: number;
  zigzag_count: number;
  lotus_petals: boolean;
  petal_symmetry: number;
  petal_inner_radius: number;
  petal_outer_radius: number;
  spirals: boolean;
  spiral_radius: number;
  spiral_count: number;
  flower_ring: boolean;
  paisley_ring: boolean;
  diyas: boolean;
  bells: boolean;
  chain_pattern: boolean;
  rice_grains: boolean;
  wave_border: boolean;
  star_pattern: boolean;
  double_lotus: boolean;
  central_symbol: string;
  symbol_size: number;
  footprints: boolean;
  inner_dots: boolean;
  square_size?: number;
  border_width?: number;
  floral_border?: boolean;
  flower_count?: number;
  scallop_radius?: number;
  scallop_count?: number;
  scallop_depth?: number;
  hatching?: boolean;
}

interface DrawingStep {
  image: string;
  operation: Operation;
  step_number: number;
}

const AipanGeneratorPage: React.FC = () => {
  // Presets
  const [presets, setPresets] = useState<Record<string, Preset>>({});
  const [selectedPreset, setSelectedPreset] = useState<string>('');

  // Pattern controls
  const [patternType, setPatternType] = useState<string>('mandala');
  const [bgColor, setBgColor] = useState<string>('#8B0000');

  // Outer border controls
  const [outerBorder, setOuterBorder] = useState<boolean>(true);
  const [outerRadius, setOuterRadius] = useState<number>(0.95);
  const [outerDots, setOuterDots] = useState<boolean>(true);
  const [outerDotCount, setOuterDotCount] = useState<number>(40);

  // Zigzag controls
  const [zigzagBorder, setZigzagBorder] = useState<boolean>(true);
  const [zigzagInner, setZigzagInner] = useState<number>(0.82);
  const [zigzagOuter, setZigzagOuter] = useState<number>(0.88);
  const [zigzagCount, setZigzagCount] = useState<number>(24);

  // Lotus petal controls
  const [lotusPetals, setLotusPetals] = useState<boolean>(true);
  const [petalSymmetry, setPetalSymmetry] = useState<number>(12);
  const [petalInner, setPetalInner] = useState<number>(0.35);
  const [petalOuter, setPetalOuter] = useState<number>(0.55);

  // Spiral controls
  const [spirals, setSpirals] = useState<boolean>(false);
  const [spiralRadius, setSpiralRadius] = useState<number>(0.72);
  const [spiralCount, setSpiralCount] = useState<number>(16);

  // Decorative elements
  const [flowerRing, setFlowerRing] = useState<boolean>(false);
  const [paisleyRing, setPaisleyRing] = useState<boolean>(false);
  const [diyas, setDiyas] = useState<boolean>(false);
  const [bells, setBells] = useState<boolean>(false);
  const [chainPattern, setChainPattern] = useState<boolean>(false);
  const [riceGrains, setRiceGrains] = useState<boolean>(false);
  const [waveBorder, setWaveBorder] = useState<boolean>(false);
  const [starPattern, setStarPattern] = useState<boolean>(false);
  const [doubleLotus, setDoubleLotus] = useState<boolean>(false);

  // Central symbol
  const [centralSymbol, setCentralSymbol] = useState<string>('hexagram');
  const [symbolSize, setSymbolSize] = useState<number>(0.22);
  const [footprints, setFootprints] = useState<boolean>(true);

  // Square controls
  const [squareSize, setSquareSize] = useState<number>(0.95);
  const [borderWidth, setBorderWidth] = useState<number>(0.08);
  const [floralBorder, setFloralBorder] = useState<boolean>(true);
  const [flowerCount, setFlowerCount] = useState<number>(10);

  // Circular controls
  const [scallopRadius, setScallopRadius] = useState<number>(0.95);
  const [scallopCount, setScallopCount] = useState<number>(32);
  const [scallopDepth, setScallopDepth] = useState<number>(0.025);
  const [hatching, setHatching] = useState<boolean>(true);

  // Animation controls
  const [stepByStep, setStepByStep] = useState<boolean>(false);
  const [animationSpeed, setAnimationSpeed] = useState<number>(300);

  // UI state
  const [loading, setLoading] = useState<boolean>(false);
  const [currentImage, setCurrentImage] = useState<string>('');
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);
  const [drawingSteps, setDrawingSteps] = useState<DrawingStep[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [totalSteps, setTotalSteps] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [mathOperations, setMathOperations] = useState<Operation[]>([]);
  const [stats, setStats] = useState({
    circles: 0,
    dots: 0,
    petals: 0,
    symbols: 0,
    spirals: 0,
    borders: 0
  });
  const [showStats, setShowStats] = useState<boolean>(false);

  // Refs
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const sseAbortRef = useRef<{ abort: () => void } | null>(null);
  const mathContainerRef = useRef<HTMLDivElement>(null);

  // Load presets on mount
  useEffect(() => {
    loadPresets();
  }, []);

  const loadPresets = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/presets`);
      const data = await response.json();
      setPresets(data);
    } catch (error) {
      console.error('Error loading presets:', error);
    }
  };

  // Build config from current state
  const buildConfig = useCallback((): Config => {
    const config: Config = {
      pattern_type: patternType,
      background_color: bgColor,
      outer_border: outerBorder,
      outer_radius: outerRadius,
      outer_dots: outerDots,
      outer_dot_count: outerDotCount,
      zigzag_border: zigzagBorder,
      zigzag_inner: zigzagInner,
      zigzag_outer: zigzagOuter,
      zigzag_count: zigzagCount,
      lotus_petals: lotusPetals,
      petal_symmetry: petalSymmetry,
      petal_inner_radius: petalInner,
      petal_outer_radius: petalOuter,
      spirals: spirals,
      spiral_radius: spiralRadius,
      spiral_count: spiralCount,
      flower_ring: flowerRing,
      paisley_ring: paisleyRing,
      diyas: diyas,
      bells: bells,
      chain_pattern: chainPattern,
      rice_grains: riceGrains,
      wave_border: waveBorder,
      star_pattern: starPattern,
      double_lotus: doubleLotus,
      central_symbol: centralSymbol,
      symbol_size: symbolSize,
      footprints: footprints,
      inner_dots: true
    };

    if (patternType === 'square') {
      config.square_size = squareSize;
      config.border_width = borderWidth;
      config.floral_border = floralBorder;
      config.flower_count = flowerCount;
    }

    if (patternType === 'circular') {
      config.scallop_radius = scallopRadius;
      config.scallop_count = scallopCount;
      config.scallop_depth = scallopDepth;
      config.hatching = hatching;
    }

    return config;
  }, [patternType, bgColor, outerBorder, outerRadius, outerDots, outerDotCount,
      zigzagBorder, zigzagInner, zigzagOuter, zigzagCount, lotusPetals,
      petalSymmetry, petalInner, petalOuter, spirals, spiralRadius, spiralCount,
      flowerRing, paisleyRing, diyas, bells, chainPattern, riceGrains,
      waveBorder, starPattern, doubleLotus, centralSymbol, symbolSize, footprints,
      squareSize, borderWidth, floralBorder, flowerCount, scallopRadius,
      scallopCount, scallopDepth, hatching]);

  // Apply preset
  const applyPreset = (presetKey: string) => {
    const preset = presets[presetKey];
    if (!preset) return;

    setPatternType(preset.pattern_type);
    if (preset.background_color) setBgColor(preset.background_color);
    if (preset.outer_border !== undefined) setOuterBorder(preset.outer_border);
    if (preset.outer_radius !== undefined) setOuterRadius(preset.outer_radius);
    if (preset.outer_dots !== undefined) setOuterDots(preset.outer_dots);
    if (preset.outer_dot_count !== undefined) setOuterDotCount(preset.outer_dot_count);
    if (preset.zigzag_border !== undefined) setZigzagBorder(preset.zigzag_border);
    if (preset.zigzag_inner !== undefined) setZigzagInner(preset.zigzag_inner);
    if (preset.zigzag_outer !== undefined) setZigzagOuter(preset.zigzag_outer);
    if (preset.zigzag_count !== undefined) setZigzagCount(preset.zigzag_count);
    if (preset.lotus_petals !== undefined) setLotusPetals(preset.lotus_petals);
    if (preset.petal_symmetry !== undefined) setPetalSymmetry(preset.petal_symmetry);
    if (preset.petal_inner_radius !== undefined) setPetalInner(preset.petal_inner_radius);
    if (preset.petal_outer_radius !== undefined) setPetalOuter(preset.petal_outer_radius);
    if (preset.spirals !== undefined) setSpirals(preset.spirals);
    if (preset.spiral_radius !== undefined) setSpiralRadius(preset.spiral_radius);
    if (preset.spiral_count !== undefined) setSpiralCount(preset.spiral_count);
    if (preset.flower_ring !== undefined) setFlowerRing(preset.flower_ring);
    if (preset.paisley_ring !== undefined) setPaisleyRing(preset.paisley_ring);
    if (preset.diyas !== undefined) setDiyas(preset.diyas);
    if (preset.bells !== undefined) setBells(preset.bells);
    if (preset.chain_pattern !== undefined) setChainPattern(preset.chain_pattern);
    if (preset.rice_grains !== undefined) setRiceGrains(preset.rice_grains);
    if (preset.wave_border !== undefined) setWaveBorder(preset.wave_border);
    if (preset.star_pattern !== undefined) setStarPattern(preset.star_pattern);
    if (preset.double_lotus !== undefined) setDoubleLotus(preset.double_lotus);
    if (preset.central_symbol !== undefined) setCentralSymbol(preset.central_symbol);
    if (preset.symbol_size !== undefined) setSymbolSize(preset.symbol_size);
    if (preset.footprints !== undefined) setFootprints(preset.footprints);
    if (preset.square_size !== undefined) setSquareSize(preset.square_size);
    if (preset.border_width !== undefined) setBorderWidth(preset.border_width);
    if (preset.floral_border !== undefined) setFloralBorder(preset.floral_border);
    if (preset.flower_count !== undefined) setFlowerCount(preset.flower_count);
    if (preset.scallop_radius !== undefined) setScallopRadius(preset.scallop_radius);
    if (preset.scallop_count !== undefined) setScallopCount(preset.scallop_count);
    if (preset.scallop_depth !== undefined) setScallopDepth(preset.scallop_depth);
    if (preset.hatching !== undefined) setHatching(preset.hatching);
  };

  // Stop animation
  const stopAnimation = () => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = null;
    }
    if (sseAbortRef.current) {
      sseAbortRef.current.abort();
      sseAbortRef.current = null;
    }
    setIsAnimating(false);
  };

  // Update element stats from operations
  const updateElementStats = (operations: Operation[]) => {
    const counts = { circles: 0, dots: 0, petals: 0, symbols: 0, spirals: 0, borders: 0 };
    
    operations.forEach(op => {
      if (!op) return;
      if (op.type.includes('Circle')) counts.circles++;
      if (op.type.includes('Dot')) counts.dots++;
      if (op.type.includes('Petal') || op.type.includes('Lotus')) counts.petals++;
      if (op.type.includes('Hexagram') || op.type.includes('Om') || 
          op.type.includes('Swastik') || op.type.includes('Footprint') ||
          op.type.includes('Kalash')) counts.symbols++;
      if (op.type.includes('Spiral')) counts.spirals++;
      if (op.type.includes('Border') || op.type.includes('Zigzag') || 
          op.type.includes('Scallop') || op.type.includes('Hatch')) counts.borders++;
    });
    
    setStats(counts);
  };

  // Generate art
  const generateArt = () => {
    stopAnimation();
    setLoading(true);
    setShowPlaceholder(false);
    setDrawingSteps([]);
    setMathOperations([]);
    setCurrentStep(0);
    setTotalSteps(0);

    const config = buildConfig();
    const configParam = encodeURIComponent(JSON.stringify(config));

    // Use authenticated SSE for streaming (supports private HuggingFace Spaces)
    const url = `${API_BASE_URL}/generate-stream?config=${configParam}`;
    
    const newSteps: DrawingStep[] = [];
    const newOperations: Operation[] = [];

    const sse = createAuthenticatedSSE(url, {
      onMessage: (data: unknown) => {
        const typedData = data as { complete?: boolean; image?: string; operation?: Operation; step?: number };
        
        if (typedData.complete) {
          // All steps loaded
          setTotalSteps(newSteps.length);
          setCurrentImage(`data:image/png;base64,${typedData.image}`);
          updateElementStats(newOperations);
          setShowStats(true);
          
          sseAbortRef.current = null;
          setLoading(false);

          // Start display based on mode
          if (stepByStep) {
            setCurrentStep(0);
          } else {
            startAutoAnimation(newSteps);
          }
        } else {
          // Store each step
          const step: DrawingStep = {
            image: typedData.image || '',
            operation: typedData.operation!,
            step_number: typedData.step || 0
          };
          newSteps.push(step);
          if (typedData.operation) {
            newOperations.push(typedData.operation);
          }
          
          setDrawingSteps([...newSteps]);
          setMathOperations([...newOperations]);
          setCurrentImage(`data:image/png;base64,${typedData.image}`);
          setCurrentStep(typedData.step || 0);

          // Scroll math operations
          if (mathContainerRef.current) {
            mathContainerRef.current.scrollTop = mathContainerRef.current.scrollHeight;
          }
        }
      },
      onError: (error: Error) => {
        console.error('SSE Error:', error);
        sseAbortRef.current = null;
        setLoading(false);
        alert('Error loading steps. Please check if the backend is running and accessible.');
      },
      onComplete: () => {
        sseAbortRef.current = null;
      }
    });

    sseAbortRef.current = sse;
  };

  // Auto animation
  const startAutoAnimation = (steps: DrawingStep[]) => {
    setIsAnimating(true);
    let stepIndex = 0;

    animationRef.current = setInterval(() => {
      if (stepIndex < steps.length) {
        setCurrentStep(stepIndex + 1);
        setCurrentImage(`data:image/png;base64,${steps[stepIndex].image}`);
        stepIndex++;
      } else {
        stopAnimation();
      }
    }, animationSpeed);
  };

  // Play animation
  const playAnimation = () => {
    if (drawingSteps.length === 0) return;
    setIsAnimating(true);
    
    let stepIndex = currentStep;
    animationRef.current = setInterval(() => {
      if (stepIndex < drawingSteps.length) {
        setCurrentStep(stepIndex + 1);
        setCurrentImage(`data:image/png;base64,${drawingSteps[stepIndex].image}`);
        stepIndex++;
      } else {
        stopAnimation();
      }
    }, animationSpeed);
  };

  // Pause animation
  const pauseAnimation = () => {
    stopAnimation();
  };

  // Previous step
  const previousStep = () => {
    if (currentStep > 1) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      setCurrentImage(`data:image/png;base64,${drawingSteps[newStep - 1].image}`);
    } else if (currentStep === 1) {
      setCurrentStep(0);
      setCurrentImage('');
    }
  };

  // Next step
  const nextStep = () => {
    if (currentStep < drawingSteps.length) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      setCurrentImage(`data:image/png;base64,${drawingSteps[newStep - 1].image}`);
    }
  };

  // Download image
  const downloadImage = () => {
    if (!currentImage) {
      alert('Please generate an image first!');
      return;
    }

    const link = document.createElement('a');
    link.href = currentImage;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    link.download = `aipan_${patternType}_${timestamp}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format params for display
  const formatParams = (params: Record<string, any>): string => {
    if (!params || Object.keys(params).length === 0) return '';
    
    const formatted = Object.entries(params)
      .map(([key, value]) => {
        let formattedValue = value;
        if (typeof value === 'number') {
          formattedValue = value.toFixed(3);
        }
        return `${key}=${formattedValue}`;
      })
      .join(', ');
    
    return `Parameters: ${formatted}`;
  };

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Quick Presets" icon={<Grid3X3 size={18} />}>
        <select 
          className="generator-select"
          value={selectedPreset}
          onChange={(e) => {
            setSelectedPreset(e.target.value);
            if (e.target.value) applyPreset(e.target.value);
          }}
        >
          <option value="">-- Select Preset --</option>
          {Object.entries(presets).map(([key, preset]) => (
            <option key={key} value={key}>{preset.name}</option>
          ))}
        </select>
      </GeneratorSection>

      <GeneratorSection title="Pattern Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Pattern Type</label>
          <select 
            className="generator-select"
            value={patternType}
            onChange={(e) => setPatternType(e.target.value)}
          >
            <option value="mandala">Mandala (Circular)</option>
            <option value="square">Square Border</option>
            <option value="circular">Circular Plate</option>
          </select>
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Background Color</label>
          <select 
            className="generator-select"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
          >
            <option value="#8B0000">Dark Red (Traditional)</option>
            <option value="#6B0F1A">Deep Red</option>
            <option value="#A0522D">Sienna</option>
            <option value="#800020">Burgundy</option>
          </select>
        </div>
      </GeneratorSection>

      {(patternType === 'mandala' || patternType === 'square' || patternType === 'circular') && (
        <>
          <GeneratorSection title="Outer Border" icon={<Settings size={18} />}>
            <div className="generator-switch-group">
              <label className="generator-switch-label">Enable Outer Border</label>
              <input 
                type="checkbox" 
                checked={outerBorder}
                onChange={(e) => setOuterBorder(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            {outerBorder && (
              <>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Radius</span>
                    <span className="generator-slider-value">{outerRadius.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.7" max="0.98" step="0.01"
                    value={outerRadius}
                    onChange={(e) => setOuterRadius(parseFloat(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="generator-switch-group">
                  <label className="generator-switch-label">Dot Ring</label>
                  <input 
                    type="checkbox" 
                    checked={outerDots}
                    onChange={(e) => setOuterDots(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
                {outerDots && (
                  <div className="generator-slider-group">
                    <label className="generator-slider-label">
                      <span>Dot Count</span>
                    </label>
                    <input 
                      type="number" 
                      min={12} max={60} step={4}
                      value={outerDotCount}
                      onChange={(e) => setOuterDotCount(Math.min(60, Math.max(12, parseInt(e.target.value) || 12)))}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' }}
                    />
                  </div>
                )}
              </>
            )}
          </GeneratorSection>

          <GeneratorSection title="Zigzag Border" icon={<Settings size={18} />}>
            <div className="generator-switch-group">
              <label className="generator-switch-label">Enable Zigzag</label>
              <input 
                type="checkbox" 
                checked={zigzagBorder}
                onChange={(e) => setZigzagBorder(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            {zigzagBorder && (
              <>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Inner Radius</span>
                    <span className="generator-slider-value">{zigzagInner.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.6" max="0.9" step="0.01"
                    value={zigzagInner}
                    onChange={(e) => setZigzagInner(parseFloat(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Outer Radius</span>
                    <span className="generator-slider-value">{zigzagOuter.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.65" max="0.95" step="0.01"
                    value={zigzagOuter}
                    onChange={(e) => setZigzagOuter(parseFloat(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Zigzag Count</span>
                  </label>
                  <input 
                    type="number" 
                    min={8} max={48} step={4}
                    value={zigzagCount}
                    onChange={(e) => setZigzagCount(Math.min(48, Math.max(8, parseInt(e.target.value) || 8)))}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' }}
                  />
                </div>
              </>
            )}
          </GeneratorSection>

          <GeneratorSection title="Lotus Petals" icon={<Settings size={18} />}>
            <div className="generator-switch-group">
              <label className="generator-switch-label">Enable Lotus Petals</label>
              <input 
                type="checkbox" 
                checked={lotusPetals}
                onChange={(e) => setLotusPetals(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            {lotusPetals && (
              <>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Symmetry (Petals)</span>
                  </label>
                  <input 
                    type="number" 
                    min={4} max={24} step={1}
                    value={petalSymmetry}
                    onChange={(e) => setPetalSymmetry(Math.min(24, Math.max(4, parseInt(e.target.value) || 4)))}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' }}
                  />
                </div>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Inner Radius</span>
                    <span className="generator-slider-value">{petalInner.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.2" max="0.5" step="0.01"
                    value={petalInner}
                    onChange={(e) => setPetalInner(parseFloat(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Outer Radius</span>
                    <span className="generator-slider-value">{petalOuter.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.3" max="0.7" step="0.01"
                    value={petalOuter}
                    onChange={(e) => setPetalOuter(parseFloat(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              </>
            )}
          </GeneratorSection>

          <GeneratorSection title="Spirals" icon={<Settings size={18} />}>
            <div className="generator-switch-group">
              <label className="generator-switch-label">Enable Spirals</label>
              <input 
                type="checkbox" 
                checked={spirals}
                onChange={(e) => setSpirals(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            {spirals && (
              <>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Spiral Radius</span>
                    <span className="generator-slider-value">{spiralRadius.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.5" max="0.85" step="0.01"
                    value={spiralRadius}
                    onChange={(e) => setSpiralRadius(parseFloat(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="generator-slider-group">
                  <label className="generator-slider-label">
                    <span>Spiral Count</span>
                    <span className="generator-slider-value">{spiralCount}</span>
                  </label>
                  <input 
                    type="range" 
                    min="8" max="24" step="2"
                    value={spiralCount}
                    onChange={(e) => setSpiralCount(parseInt(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              </>
            )}
          </GeneratorSection>

          <GeneratorSection title="Decorative Elements" icon={<Palette size={18} />}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={flowerRing} onChange={(e) => setFlowerRing(e.target.checked)} style={{ cursor: 'pointer' }} />
                Flower Ring
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={paisleyRing} onChange={(e) => setPaisleyRing(e.target.checked)} style={{ cursor: 'pointer' }} />
                Paisley Motifs
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={diyas} onChange={(e) => setDiyas(e.target.checked)} style={{ cursor: 'pointer' }} />
                Diyas (Oil Lamps)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={bells} onChange={(e) => setBells(e.target.checked)} style={{ cursor: 'pointer' }} />
                Temple Bells
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={chainPattern} onChange={(e) => setChainPattern(e.target.checked)} style={{ cursor: 'pointer' }} />
                Chain Pattern
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={riceGrains} onChange={(e) => setRiceGrains(e.target.checked)} style={{ cursor: 'pointer' }} />
                Rice Grains
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={waveBorder} onChange={(e) => setWaveBorder(e.target.checked)} style={{ cursor: 'pointer' }} />
                Wave Border
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={starPattern} onChange={(e) => setStarPattern(e.target.checked)} style={{ cursor: 'pointer' }} />
                Star Pattern
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={doubleLotus} onChange={(e) => setDoubleLotus(e.target.checked)} style={{ cursor: 'pointer' }} />
                Double Lotus
              </label>
            </div>
          </GeneratorSection>

          <GeneratorSection title="Central Symbol" icon={<Settings size={18} />}>
            <div className="generator-form-group">
              <label className="generator-label">Symbol Type</label>
              <select 
                className="generator-select"
                value={centralSymbol}
                onChange={(e) => setCentralSymbol(e.target.value)}
              >
                <option value="hexagram">Hexagram (Star)</option>
                <option value="om">Om (ॐ)</option>
                <option value="swastik">Swastik</option>
                <option value="kalash">Kalash (Sacred Pot)</option>
              </select>
            </div>
            <div className="generator-slider-group">
              <label className="generator-slider-label">
                <span>Symbol Size</span>
                <span className="generator-slider-value">{symbolSize.toFixed(2)}</span>
              </label>
              <input 
                type="range" 
                min="0.1" max="0.35" step="0.01"
                value={symbolSize}
                onChange={(e) => setSymbolSize(parseFloat(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
            <div className="generator-switch-group">
              <label className="generator-switch-label">Add Footprints</label>
              <input 
                type="checkbox" 
                checked={footprints}
                onChange={(e) => setFootprints(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
            </div>
          </GeneratorSection>
        </>
      )}

      {patternType === 'square' && (
        <GeneratorSection title="Square Border" icon={<Settings size={18} />}>
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Size</span>
              <span className="generator-slider-value">{squareSize.toFixed(2)}</span>
            </label>
            <input 
              type="range" 
              min="0.7" max="0.98" step="0.01"
              value={squareSize}
              onChange={(e) => setSquareSize(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Border Width</span>
              <span className="generator-slider-value">{borderWidth.toFixed(2)}</span>
            </label>
            <input 
              type="range" 
              min="0.04" max="0.15" step="0.01"
              value={borderWidth}
              onChange={(e) => setBorderWidth(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="generator-switch-group">
            <label className="generator-switch-label">Floral Border</label>
            <input 
              type="checkbox" 
              checked={floralBorder}
              onChange={(e) => setFloralBorder(e.target.checked)}
              style={{ cursor: 'pointer' }}
            />
          </div>
          {floralBorder && (
            <div className="generator-slider-group">
              <label className="generator-slider-label">
                <span>Flower Count</span>
                <span className="generator-slider-value">{flowerCount}</span>
              </label>
              <input 
                type="range" 
                min="6" max="16" step="2"
                value={flowerCount}
                onChange={(e) => setFlowerCount(parseInt(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          )}
        </GeneratorSection>
      )}

      {patternType === 'circular' && (
        <GeneratorSection title="Scalloped Edge" icon={<Settings size={18} />}>
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Radius</span>
              <span className="generator-slider-value">{scallopRadius.toFixed(2)}</span>
            </label>
            <input 
              type="range" 
              min="0.7" max="0.98" step="0.01"
              value={scallopRadius}
              onChange={(e) => setScallopRadius(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Scallop Count</span>
              <span className="generator-slider-value">{scallopCount}</span>
            </label>
            <input 
              type="range" 
              min="12" max="48" step="4"
              value={scallopCount}
              onChange={(e) => setScallopCount(parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Scallop Depth</span>
              <span className="generator-slider-value">{scallopDepth.toFixed(3)}</span>
            </label>
            <input 
              type="range" 
              min="0.01" max="0.05" step="0.005"
              value={scallopDepth}
              onChange={(e) => setScallopDepth(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="generator-switch-group">
            <label className="generator-switch-label">Hatching Pattern</label>
            <input 
              type="checkbox" 
              checked={hatching}
              onChange={(e) => setHatching(e.target.checked)}
              style={{ cursor: 'pointer' }}
            />
          </div>
        </GeneratorSection>
      )}

      <GeneratorSection title="Animation" icon={<Play size={18} />}>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Manual Step-by-Step Mode</label>
          <input 
            type="checkbox" 
            checked={stepByStep}
            onChange={(e) => setStepByStep(e.target.checked)}
            style={{ cursor: 'pointer' }}
          />
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '-8px', marginBottom: '8px' }}>
          {stepByStep ? 'Manual mode: use Next/Prev buttons' : 'Auto-animation: plays all steps automatically'}
        </p>
        
        {!stepByStep && (
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Animation Speed</span>
              <span className="generator-slider-value">{animationSpeed}ms</span>
            </label>
            <input 
              type="range" 
              min="50" max="1500" step="50"
              value={animationSpeed}
              onChange={(e) => setAnimationSpeed(parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        )}

        {stepByStep && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem' }}>Step: {currentStep} / {totalSteps || '?'}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="generator-btn generator-btn-secondary"
                  onClick={previousStep}
                  disabled={currentStep <= 0}
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  ⬅️ Prev
                </button>
                <button 
                  className="generator-btn generator-btn-secondary"
                  onClick={nextStep}
                  disabled={currentStep >= drawingSteps.length}
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  Next ➡️
                </button>
              </div>
            </div>
          </div>
        )}
      </GeneratorSection>

      <GeneratorSection title="Actions" icon={<Settings size={18} />}>
        <button 
          className="generator-btn generator-btn-primary"
          onClick={generateArt}
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? '⏳ Generating...' : '✨ Generate Aipan Art'}
        </button>
        
        {!stepByStep && drawingSteps.length > 0 && (
          <>
            {!isAnimating ? (
              <button className="generator-btn generator-btn-secondary" onClick={playAnimation} style={{ width: '100%', marginTop: '8px' }}>
                ▶️ Play Animation
              </button>
            ) : (
              <button className="generator-btn generator-btn-secondary" onClick={pauseAnimation} style={{ width: '100%', marginTop: '8px' }}>
                ⏸️ Pause
              </button>
            )}
          </>
        )}
        
        <button className="generator-btn generator-btn-secondary" onClick={downloadImage} style={{ width: '100%', marginTop: '8px' }}>
          💾 Download PNG
        </button>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Start with a preset to see example configurations',
        'Choose pattern type: Mandala, Square, or Circular',
        'Enable decorative elements for richer designs',
        'Use step-by-step mode to see each drawing operation'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '48px' }}>
          <div className="aipan-spinner" style={{ width: '48px', height: '48px', border: '4px solid rgba(122, 31, 61, 0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <p style={{ color: 'var(--color-muted)' }}>Generating your Aipan art...</p>
        </div>
      )}
      
      {currentImage && (
        <div style={{ padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'var(--color-surface)' }}>
          <img 
            src={currentImage} 
            alt="Aipan Art" 
            style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      )}

      {showStats && (
        <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'var(--color-surface)', width: '100%' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>📊 Pattern Statistics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>⭕ Circles:</span>
              <span style={{ fontWeight: 600 }}>{stats.circles}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>⚫ Dots:</span>
              <span style={{ fontWeight: 600 }}>{stats.dots}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>🌸 Petals:</span>
              <span style={{ fontWeight: 600 }}>{stats.petals}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>🕉️ Symbols:</span>
              <span style={{ fontWeight: 600 }}>{stats.symbols}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>🌀 Spirals:</span>
              <span style={{ fontWeight: 600 }}>{stats.spirals}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>📐 Borders:</span>
              <span style={{ fontWeight: 600 }}>{stats.borders}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      <GeneratorSection title="Mathematical Generation" icon={<Info size={18} />}>
        <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '8px' }} ref={mathContainerRef}>
          {mathOperations.length === 0 ? (
            <p style={{ color: 'var(--color-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '24px' }}>
              🧮 Mathematical operations will appear here after generation
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mathOperations.map((op, index) => (
                <div 
                  key={index} 
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${index === currentStep - 1 ? 'var(--color-primary)' : 'rgba(0,0,0,0.1)'}`,
                    backgroundColor: index === currentStep - 1 ? 'rgba(122, 31, 61, 0.05)' : 'var(--color-surface)',
                    fontSize: '0.875rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{op.type}</span>
                    <span style={{ color: 'var(--color-muted)' }}>#{index + 1}</span>
                  </div>
                  <div style={{ fontFamily: 'monospace', marginBottom: '4px', color: 'var(--color-text)' }}>{op.formula}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '4px' }}>{formatParams(op.params)}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>{op.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </GeneratorSection>

      <ProTipsPanel tips={[
        'Each element is generated using precise mathematical formulas',
        'Track operations in real-time as the pattern is drawn',
        'Use step-by-step mode to understand the generation process',
        'Mathematical details help understand traditional art patterns'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Aipan Art Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
          Traditional Folk Art from Kumaon, Uttarakhand - Generated Mathematically
        </p>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={showPlaceholder && !currentImage && !loading}
        placeholderText="🪷 Welcome to Aipan Art Recreator. Select a preset or customize the controls to generate your unique Aipan art"
        rightSidebar={rightSidebarContent}
      />
    </div>
  );
};

export default AipanGeneratorPage;
