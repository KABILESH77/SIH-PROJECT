import React, { useEffect, useRef, useState, useCallback } from 'react';
import './ChowkpuranaKolamPage.css';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '../../styles/generator-layout.css';
import { API_BASE_URL, apiFetch, createAuthenticatedSSE } from '../../config';

// Backend API URL
const API_BASE = `${API_BASE_URL}/chowkpurana`;

// Presets from backend
interface Presets {
  color_schemes: string[];
  dot_grids: string[];
  central_patterns: string[];
  l_system_presets: string[];
}

// Form state
interface FormState {
  size: string;
  symmetry: string;
  layers: number;
  color_scheme: string;
  dot_grid_type: string;
  dot_count: number;
  seed: string;
  output_name: string;
  dpi: number;
  preview: boolean;
  central_pattern: string;
  central_petals: number;
  include_diyas: boolean;
  l_system_pattern: string;
  l_system_iterations: number;
  border_pattern: string;
  border_iterations: number;
  include_swastika: boolean;
}

// Math info from backend
interface MathInfo {
  title?: string;
  description?: string;
  approach?: string;
  equations?: string[];
  nodes?: number;
  edges?: number;
}

// Drawing command types
interface DrawCommand {
  type: string;
  [key: string]: unknown;
}

const ChowkpuranaKolamPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Presets from backend
  const [presets, setPresets] = useState<Presets>({
    color_schemes: ['traditional', 'diwali', 'holi', 'modern', 'earthen'],
    dot_grids: ['fibonacci', 'square', 'triangular', 'circular'],
    central_patterns: ['rose', 'maurer', 'epicycloid', 'spirograph', 'lissajous', 'superellipse'],
    l_system_presets: ['vine', 'kolam_square', 'lotus_fractal', 'tree', 'sierpinski']
  });
  
  // Form state
  const [formState, setFormState] = useState<FormState>({
    size: '12',
    symmetry: '8',
    layers: 5,
    color_scheme: 'traditional',
    dot_grid_type: 'fibonacci',
    dot_count: 150,
    seed: '',
    output_name: '',
    dpi: 300,
    preview: false,
    central_pattern: 'rose',
    central_petals: 8,
    include_diyas: true,
    l_system_pattern: 'vine',
    l_system_iterations: 4,
    border_pattern: 'vine',
    border_iterations: 3,
    include_swastika: false
  });
  
  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState('Ready to generate');
  const [progress, setProgress] = useState(0);
  
  // Step-by-step mode
  const [stepByStepMode, setStepByStepMode] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(0.3);
  const [currentStep, setCurrentStep] = useState(-1);
  const [stepGroups, setStepGroups] = useState<DrawCommand[][]>([]);
  const [isStreamingComplete, setIsStreamingComplete] = useState(false);
  
  // Math info
  const [mathInfo, setMathInfo] = useState<MathInfo | null>(null);
  
  // Drawing state
  const [palette, setPalette] = useState<Record<string, string>>({});
  const [xlim, setXlim] = useState<[number, number]>([-1.15, 1.15]);
  const [ylim, setYlim] = useState<[number, number]>([-1.15, 1.15]);
  
  // SSE abort ref
  const sseAbortRef = useRef<{ abort: () => void } | null>(null);
  
  // Stop generation handler
  const handleStopGeneration = useCallback(() => {
    if (sseAbortRef.current) {
      sseAbortRef.current.abort();
      sseAbortRef.current = null;
    }
    setIsGenerating(false);
    setStatus('⏹ Generation stopped by user');
  }, []);
  
  // Fetch presets on mount
  useEffect(() => {
    apiFetch(`${API_BASE}/presets`)
      .then(res => res.json())
      .then(data => setPresets(data))
      .catch(err => console.error('Failed to load presets:', err));
    
    // Add body class for light theme
    document.body.classList.add('chowkpurana-page');
    return () => {
      document.body.classList.remove('chowkpurana-page');
    };
  }, []);
  
  // Coordinate transformation
  const worldToCanvas = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const width = canvas.width;
    const height = canvas.height;
    const xRange = xlim[1] - xlim[0];
    const yRange = ylim[1] - ylim[0];
    const scale = Math.min(width / xRange, height / yRange);
    const centerX = width / 2;
    const centerY = height / 2;
    
    return {
      x: centerX + (x - (xlim[0] + xlim[1]) / 2) * scale,
      y: centerY - (y - (ylim[0] + ylim[1]) / 2) * scale
    };
  }, [xlim, ylim]);
  
  // Helper functions
  const hexToRgba = (hex: string, alpha: number = 1): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };
  
  const clearCanvas = useCallback((backgroundColor: string = '#1a0a0a') => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);
  
  // Drawing functions
  const drawDot = useCallback((x: number, y: number, color: string, size: number, alpha: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    const pos = worldToCanvas(x, y);
    const scale = Math.min(canvas.width / (xlim[1] - xlim[0]), canvas.height / (ylim[1] - ylim[0]));
    const radius = (size / 100) * scale;
    
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, Math.max(1, radius), 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(color, alpha || 1);
    ctx.fill();
  }, [worldToCanvas, xlim, ylim]);
  
  const drawCircle = useCallback((center: [number, number], radius: number, color: string, fill: boolean, lineWidth?: number, strokeColor?: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    const pos = worldToCanvas(center[0], center[1]);
    const scale = Math.min(canvas.width / (xlim[1] - xlim[0]), canvas.height / (ylim[1] - ylim[0]));
    const r = radius * scale;
    
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    
    if (fill) {
      ctx.fillStyle = hexToRgba(color, 1);
      ctx.fill();
    }
    
    if (strokeColor && lineWidth) {
      ctx.strokeStyle = hexToRgba(strokeColor, 1);
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }, [worldToCanvas, xlim, ylim]);
  
  const drawLine = useCallback((from: [number, number], to: [number, number], color: string, lineWidth: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    
    const fromPos = worldToCanvas(from[0], from[1]);
    const toPos = worldToCanvas(to[0], to[1]);
    
    ctx.beginPath();
    ctx.moveTo(fromPos.x, fromPos.y);
    ctx.lineTo(toPos.x, toPos.y);
    ctx.strokeStyle = hexToRgba(color, 1);
    ctx.lineWidth = lineWidth || 1;
    ctx.stroke();
  }, [worldToCanvas]);
  
  const drawPolyline = useCallback((points: [number, number][], color: string, lineWidth: number, alpha: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || points.length < 2) return;
    
    ctx.beginPath();
    const start = worldToCanvas(points[0][0], points[0][1]);
    ctx.moveTo(start.x, start.y);
    
    for (let i = 1; i < points.length; i++) {
      const pos = worldToCanvas(points[i][0], points[i][1]);
      ctx.lineTo(pos.x, pos.y);
    }
    
    ctx.strokeStyle = hexToRgba(color, alpha || 1);
    ctx.lineWidth = lineWidth || 1;
    ctx.stroke();
  }, [worldToCanvas]);
  
  const drawPolygon = useCallback((points: [number, number][], fillColor?: string, strokeColor?: string, lineWidth?: number, alpha?: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || points.length < 3) return;
    
    ctx.beginPath();
    const start = worldToCanvas(points[0][0], points[0][1]);
    ctx.moveTo(start.x, start.y);
    
    for (let i = 1; i < points.length; i++) {
      const pos = worldToCanvas(points[i][0], points[i][1]);
      ctx.lineTo(pos.x, pos.y);
    }
    ctx.closePath();
    
    if (fillColor) {
      ctx.fillStyle = hexToRgba(fillColor, alpha || 1);
      ctx.fill();
    }
    
    if (strokeColor && lineWidth) {
      ctx.strokeStyle = hexToRgba(strokeColor, 1);
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }, [worldToCanvas]);
  
  const drawEllipse = useCallback((center: [number, number], width: number, height: number, fillColor?: string, strokeColor?: string, lineWidth?: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    const pos = worldToCanvas(center[0], center[1]);
    const scale = Math.min(canvas.width / (xlim[1] - xlim[0]), canvas.height / (ylim[1] - ylim[0]));
    const w = width * scale;
    const h = height * scale;
    
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y, w / 2, h / 2, 0, 0, Math.PI * 2);
    
    if (fillColor) {
      ctx.fillStyle = hexToRgba(fillColor, 1);
      ctx.fill();
    }
    
    if (strokeColor && lineWidth) {
      ctx.strokeStyle = hexToRgba(strokeColor, 1);
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }, [worldToCanvas, xlim, ylim]);
  
  // Execute drawing command
  const executeCommand = useCallback((cmd: DrawCommand) => {
    switch (cmd.type) {
      case 'init':
        setPalette(cmd.palette as Record<string, string>);
        setXlim(cmd.xlim as [number, number]);
        setYlim(cmd.ylim as [number, number]);
        clearCanvas(cmd.background as string);
        if (cmd.math) {
          setMathInfo(cmd.math as MathInfo);
        }
        break;
        
      case 'layer':
        setStatus(`Drawing: ${cmd.name}`);
        if (cmd.math) {
          setMathInfo(cmd.math as MathInfo);
        }
        break;
        
      case 'dots':
        for (const point of cmd.points as [number, number][]) {
          drawDot(point[0], point[1], cmd.color as string, (cmd.size as number) || 1.5, (cmd.alpha as number) || 0.3);
        }
        break;
        
      case 'circle':
        drawCircle(
          cmd.center as [number, number],
          cmd.radius as number,
          cmd.color as string,
          cmd.fill as boolean,
          cmd.lineWidth as number,
          cmd.strokeColor as string
        );
        break;
        
      case 'line':
        drawLine(
          cmd.from as [number, number],
          cmd.to as [number, number],
          cmd.color as string,
          cmd.lineWidth as number
        );
        break;
        
      case 'polyline':
        drawPolyline(
          cmd.points as [number, number][],
          cmd.color as string,
          cmd.lineWidth as number,
          cmd.alpha as number
        );
        break;
        
      case 'polygon':
        drawPolygon(
          cmd.points as [number, number][],
          cmd.fillColor as string,
          cmd.strokeColor as string,
          cmd.lineWidth as number,
          cmd.alpha as number
        );
        break;
        
      case 'ellipse':
        drawEllipse(
          cmd.center as [number, number],
          cmd.width as number,
          cmd.height as number,
          cmd.fillColor as string,
          cmd.strokeColor as string,
          cmd.lineWidth as number
        );
        break;
        
      case 'error':
        setStatus(`Error: ${cmd.message}`);
        setIsGenerating(false);
        break;
    }
  }, [clearCanvas, drawDot, drawCircle, drawLine, drawPolyline, drawPolygon, drawEllipse]);
  
  // Render step (for step-by-step mode)
  const renderStep = useCallback((stepIndex: number, groups: DrawCommand[][]) => {
    clearCanvas('#1a0a0a');
    
    for (let i = 0; i <= stepIndex && i < groups.length; i++) {
      for (const cmd of groups[i]) {
        executeCommand(cmd);
      }
    }
    
    if (groups.length > 0) {
      setProgress(((stepIndex + 1) / groups.length) * 100);
    }
  }, [clearCanvas, executeCommand]);
  
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormState(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormState(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormState(prev => ({ ...prev, [name]: value }));
    }
  };
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Close existing connection
    if (sseAbortRef.current) {
      sseAbortRef.current.abort();
    }
    
    // Reset state
    setStepGroups([]);
    setCurrentStep(-1);
    setIsStreamingComplete(false);
    setMathInfo(null);
    clearCanvas('#1a0a0a');
    setIsGenerating(true);
    setStatus('Starting generation...');
    setProgress(0);
    
    // Build query params
    const params = new URLSearchParams();
    Object.entries(formState).forEach(([key, value]) => {
      if (value !== '' && value !== false) {
        params.append(key, String(value));
      }
    });
    
    // Use authenticated SSE for streaming (supports private HuggingFace Spaces)
    const url = `${API_BASE}/generate_stream?${params.toString()}`;
    
    let allCommands: DrawCommand[] = [];
    let groups: DrawCommand[][] = [];
    let currentGroupCommands: DrawCommand[] = [];
    let inCentralPatternGroup = false;
    
    const processCommand = (command: DrawCommand) => {
      if (command.type === 'init') {
        allCommands.push(command);
        setCurrentStep(-1);
        
        if (stepByStepMode) {
          executeCommand(command);
          setStatus('Canvas initialized. Click "Next Step" to begin drawing.');
        } else {
          executeCommand(command);
        }
      } else if (command.type === 'complete') {
        // Finalize pending group
        if (currentGroupCommands.length > 0) {
          groups.push([...currentGroupCommands]);
          currentGroupCommands = [];
        }
        
        setStepGroups(groups);
        setIsStreamingComplete(true);
        
        if (!stepByStepMode) {
          setStatus('✨ Kolam generation complete!');
        } else {
          setStatus(`Ready for step-by-step navigation (${groups.length} steps)`);
        }
        
        setProgress(100);
        setIsGenerating(false);
        sseAbortRef.current = null;
      } else if (command.type === 'error') {
        setStatus(`Error: ${command.message}`);
        setIsGenerating(false);
      } else if (command.type === 'layer') {
        const isCentralPatternLayer = command.name === 'Central Mandala Pattern';
        
        if (isCentralPatternLayer) {
          if (currentGroupCommands.length > 0) {
            groups.push([...currentGroupCommands]);
            currentGroupCommands = [];
          }
          inCentralPatternGroup = true;
          currentGroupCommands.push(command);
        } else if (!inCentralPatternGroup) {
          if (currentGroupCommands.length > 0) {
            groups.push([...currentGroupCommands]);
            currentGroupCommands = [];
          }
          currentGroupCommands.push(command);
        }
        
        if (command.math) {
          setMathInfo(command.math as MathInfo);
        }
        
        if (!stepByStepMode) {
          const baseDelay = 5000;
          const delay = Math.max(100, baseDelay / animationSpeed);
          setTimeout(() => executeCommand(command), delay);
        }
      } else {
        // Drawing command
        let shouldFinalizeGroup = false;
        
        if (inCentralPatternGroup) {
          const isCenterDot = command.type === 'circle' && 
              command.center && 
              Math.abs((command.center as [number, number])[0]) < 0.01 && 
              Math.abs((command.center as [number, number])[1]) < 0.01 &&
              command.radius && (command.radius as number) <= 0.1;
          
          if (isCenterDot) {
            currentGroupCommands.push(command);
            shouldFinalizeGroup = true;
            inCentralPatternGroup = false;
          } else {
            currentGroupCommands.push(command);
          }
        } else {
          currentGroupCommands.push(command);
          shouldFinalizeGroup = true;
        }
        
        if (shouldFinalizeGroup && currentGroupCommands.length > 0) {
          groups.push([...currentGroupCommands]);
          setStepGroups([...groups]);
          
          if (!stepByStepMode) {
            const baseDelay = 5000;
            const delayPerCommand = Math.max(100, baseDelay / animationSpeed);
            
            currentGroupCommands.forEach((cmd, index) => {
              setTimeout(() => executeCommand(cmd), index * delayPerCommand);
            });
          }
          
          currentGroupCommands = [];
        } else if (!stepByStepMode) {
          const baseDelay = 5000;
          const delay = Math.max(100, baseDelay / animationSpeed);
          setTimeout(() => executeCommand(command), delay);
        }
        
        // Update progress
        const totalSteps = groups.length + (currentGroupCommands.length > 0 ? 1 : 0);
        setProgress(Math.min(100, (totalSteps / 200) * 100));
      }
    };

    const sse = createAuthenticatedSSE(url, {
      onMessage: (data: unknown) => {
        try {
          const command = data as DrawCommand;
          processCommand(command);
        } catch (err) {
          console.error('Error parsing command:', err);
          setStatus(`Error: ${err}`);
          setIsGenerating(false);
        }
      },
      onError: (error: Error) => {
        console.error('SSE Error:', error);
        setStatus('Connection error. Please try again.');
        setIsGenerating(false);
        sseAbortRef.current = null;
      },
      onComplete: () => {
        sseAbortRef.current = null;
      }
    });

    sseAbortRef.current = sse;
  };
  
  // Step navigation handlers
  const handlePrevStep = () => {
    if (currentStep >= 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      renderStep(newStep, stepGroups);
    }
  };
  
  const handleNextStep = () => {
    if (currentStep < stepGroups.length - 1 || !isStreamingComplete) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      renderStep(newStep, stepGroups);
    }
  };
  
  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Grid / Pattern Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Canvas Size (inches)</label>
          <select name="size" value={formState.size} onChange={handleInputChange} className="generator-select">
            <option value="8">8</option>
            <option value="12">12</option>
            <option value="16">16</option>
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Symmetry</label>
          <select name="symmetry" value={formState.symmetry} onChange={handleInputChange} className="generator-select">
            <option value="4">4</option>
            <option value="6">6</option>
            <option value="8">8</option>
            <option value="12">12</option>
            <option value="16">16</option>
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Layers</label>
          <input 
            type="number" 
            name="layers" 
            value={formState.layers} 
            min={3} 
            max={10} 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Dot Grid</label>
          <select name="dot_grid_type" value={formState.dot_grid_type} onChange={handleInputChange} className="generator-select">
            {presets.dot_grids.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Dot Count</label>
          <input 
            type="number" 
            name="dot_count" 
            value={formState.dot_count} 
            min={50} 
            max={500} 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Seed (optional)</label>
          <input 
            type="text" 
            name="seed" 
            value={formState.seed} 
            placeholder="numeric seed or leave empty" 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Color Scheme" icon={<Palette size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Color Scheme</label>
          <select name="color_scheme" value={formState.color_scheme} onChange={handleInputChange} className="generator-select">
            {presets.color_schemes.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </GeneratorSection>

      <GeneratorSection title="Central Pattern" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Central Pattern</label>
          <select name="central_pattern" value={formState.central_pattern} onChange={handleInputChange} className="generator-select">
            {presets.central_patterns.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Central Petals</label>
          <input 
            type="number" 
            name="central_petals" 
            value={formState.central_petals} 
            min={4} 
            max={32} 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Include Diyas</label>
          <input 
            type="checkbox" 
            name="include_diyas" 
            checked={formState.include_diyas} 
            onChange={handleInputChange}
            style={{ cursor: 'pointer' }}
          />
        </div>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Include Swastika</label>
          <input 
            type="checkbox" 
            name="include_swastika" 
            checked={formState.include_swastika} 
            onChange={handleInputChange}
            style={{ cursor: 'pointer' }}
          />
        </div>
      </GeneratorSection>

      <GeneratorSection title="L-System Patterns" icon={<Grid3X3 size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">L-System Pattern</label>
          <select name="l_system_pattern" value={formState.l_system_pattern} onChange={handleInputChange} className="generator-select">
            {presets.l_system_presets.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">L-System Iterations</label>
          <input 
            type="number" 
            name="l_system_iterations" 
            value={formState.l_system_iterations} 
            min={1} 
            max={6} 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Border Pattern</label>
          <select name="border_pattern" value={formState.border_pattern} onChange={handleInputChange} className="generator-select">
            {presets.l_system_presets.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Border Iterations</label>
          <input 
            type="number" 
            name="border_iterations" 
            value={formState.border_iterations} 
            min={1} 
            max={6} 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Output Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Output filename (optional)</label>
          <input 
            type="text" 
            name="output_name" 
            value={formState.output_name} 
            placeholder="my_rangoli (no extension)" 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">DPI (image resolution)</label>
          <input 
            type="number" 
            name="dpi" 
            value={formState.dpi} 
            min={72} 
            max={1200} 
            onChange={handleInputChange}
            className="generator-input"
          />
        </div>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Quick preview</label>
          <input 
            type="checkbox" 
            name="preview" 
            checked={formState.preview} 
            onChange={handleInputChange}
            style={{ cursor: 'pointer' }}
          />
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '-8px' }}>Faster, lower-detail render</p>
      </GeneratorSection>

      <GeneratorSection title="Animation" icon={<Settings size={18} />}>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Step-by-step mode</label>
          <input 
            type="checkbox" 
            checked={stepByStepMode} 
            onChange={(e) => setStepByStepMode(e.target.checked)} 
            disabled={isGenerating}
            style={{ cursor: 'pointer' }}
          />
        </div>
        {!stepByStepMode && (
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Animation Speed</span>
              <span className="generator-slider-value">{animationSpeed.toFixed(2)}x</span>
            </label>
            <input 
              type="range" 
              min={0.01} 
              max={5} 
              step={0.01} 
              value={animationSpeed} 
              onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        )}
      </GeneratorSection>

      <GeneratorSection title="Actions" icon={<Settings size={18} />}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button type="submit" className="generator-btn generator-btn-primary" disabled={isGenerating} style={{ width: '100%' }}>
            {isGenerating ? 'Generating...' : 'Generate'}
          </button>
          {isGenerating && (
            <button 
              type="button" 
              className="generator-btn generator-btn-secondary"
              onClick={handleStopGeneration}
              style={{ width: '100%' }}
            >
              ⏹ Stop
            </button>
          )}
        </form>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Fill the form and click Generate to watch the kolam draw step by step',
        'Adjust symmetry for different rotational patterns',
        'Use L-System patterns for decorative vines',
        'Enable step-by-step mode to see each drawing operation'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
      {/* Status and Progress Bar - Outside canvas at the top */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', gap: '12px' }}>
          <div style={{ 
            background: 'var(--color-surface)', 
            padding: '8px 16px', 
            borderRadius: 'var(--radius-md)', 
            fontSize: '0.875rem', 
            boxShadow: 'var(--shadow-soft)', 
            border: '1px solid rgba(0,0,0,0.1)',
            textAlign: 'center',
            whiteSpace: 'nowrap'
          }}>
            {status}
          </div>
          {progress > 0 && (
            <div style={{ 
              width: '100%', 
              height: '4px', 
              background: 'rgba(0,0,0,0.1)', 
              borderRadius: '2px', 
              overflow: 'hidden'
            }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--color-primary)', transition: 'width 0.3s ease' }} />
            </div>
          )}
        </div>
      </div>

      {/* Canvas Container */}
      <div
        style={{ 
          padding: '32px', 
          borderRadius: 'var(--radius-lg)', 
          border: '1px solid rgba(0,0,0,0.1)', 
          backgroundColor: 'var(--color-surface)',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <canvas 
          ref={canvasRef} 
          className="chowkpurana-canvas" 
          width={800} 
          height={800}
          style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
        />
      </div>
      {stepByStepMode && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.1)', width: '100%', justifyContent: 'center' }}>
          <button 
            className="generator-btn generator-btn-secondary"
            onClick={handlePrevStep} 
            disabled={currentStep < 0}
            style={{ fontSize: '0.875rem', padding: '6px 12px' }}
          >
            ◀ Previous Step
          </button>
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Step {currentStep + 1} / {Math.max(1, stepGroups.length)}
          </span>
          <button 
            className="generator-btn generator-btn-secondary"
            onClick={handleNextStep} 
            disabled={(currentStep >= stepGroups.length - 1) && isStreamingComplete}
            style={{ fontSize: '0.875rem', padding: '6px 12px' }}
          >
            Next Step ▶
          </button>
        </div>
      )}
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
        {mathInfo ? (
          <>
            {mathInfo.title && (
              <div style={{ marginBottom: '12px' }}>
                <h4 style={{ color: 'var(--color-primary)', marginBottom: '4px', fontSize: '1rem', fontWeight: 600 }}>{mathInfo.title}</h4>
                {mathInfo.description && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{mathInfo.description}</p>
                )}
              </div>
            )}
            {mathInfo.approach && (
              <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', marginBottom: '12px' }}>
                <strong style={{ fontSize: '0.875rem', display: 'block', marginBottom: '4px' }}>Mathematical Approach:</strong>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>{mathInfo.approach}</p>
              </div>
            )}
            {mathInfo.equations && mathInfo.equations.length > 0 && (
              <div style={{ marginBottom: '12px' }}>
                <strong style={{ fontSize: '0.875rem', display: 'block', marginBottom: '8px' }}>Formulas & Equations:</strong>
                {mathInfo.equations.map((eq, i) => (
                  <div key={i} style={{ padding: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', marginTop: '8px', fontFamily: 'monospace', fontSize: '0.75rem' }} dangerouslySetInnerHTML={{ __html: eq }} />
                ))}
              </div>
            )}
            {mathInfo.nodes && (
              <PatternProperty label="Nodes" value={mathInfo.nodes} />
            )}
            {mathInfo.edges && (
              <PatternProperty label="Edges" value={mathInfo.edges} />
            )}
          </>
        ) : (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.875rem' }}>Generate a kolam to see analysis</p>
        )}
      </GeneratorSection>

      <ProTipsPanel tips={[
        'Change Symmetry and Iterations for radically different styles',
        'Use Seed for reproducible results',
        'L-System patterns create decorative vine elements',
        'Step-by-step mode shows each drawing operation'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Chowkpurana Rangoli Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
          Fill the form and click <strong>Generate</strong> to watch the kolam draw in realtime step by step!
        </p>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={false}
        rightSidebar={rightSidebarContent}
      />
    </div>
  );
};

export default ChowkpuranaKolamPage;
