import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Play, Download, RotateCcw, ArrowLeft, ArrowRight } from 'lucide-react';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '../../styles/generator-layout.css';

// All styles defined inline to avoid CSS conflicts - Aipan Dark Theme
const styles = {
  root: {
    minHeight: '100vh',
    backgroundColor: '#1a1a1a',
    color: '#f0f0f0',
    padding: '1rem',
    fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
  },
  header: {
    background: 'linear-gradient(90deg, #6B0F1A 0%, #8B0000 100%)',
    borderBottom: '4px solid #DAA520',
    padding: '1rem 2rem',
    marginBottom: '1rem',
    borderRadius: '8px',
  },
  title: {
    textAlign: 'center' as const,
    color: '#DAA520',
    fontSize: '2.5rem',
    marginBottom: '0',
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center' as const,
    color: '#f0f0f0',
    fontSize: '0.9rem',
    marginTop: '0.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr 380px',
    gap: '0',
    maxWidth: '100%',
    margin: 0,
    alignItems: 'stretch',
  },
  panel: {
    backgroundColor: '#2d2d2d',
    borderRadius: '0',
    padding: '1.25rem',
    borderRight: '2px solid #404040',
  },
  centerPanel: {
    backgroundColor: '#1a1a1a',
    borderRadius: '0',
    padding: '1.25rem',
  },
  rightPanel: {
    backgroundColor: '#2d2d2d',
    borderRadius: '0',
    padding: '1.25rem',
    borderLeft: '2px solid #404040',
  },
  panelTitle: {
    color: '#DAA520',
    fontSize: '1.4rem',
    fontWeight: 'bold',
    marginBottom: '1rem',
    borderBottom: '1px solid #404040',
    paddingBottom: '0.5rem',
  },
  expander: {
    backgroundColor: '#1a1a1a',
    border: '1px solid #404040',
    borderRadius: '8px',
    marginBottom: '0.75rem',
    overflow: 'hidden',
  },
  expanderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    color: '#f0f0f0',
  },
  expanderContent: {
    padding: '0.5rem 1rem 1rem',
    borderTop: '1px solid #404040',
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.4rem 0',
    cursor: 'pointer',
    color: '#f0f0f0',
  },
  inputGroup: {
    marginBottom: '1rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontSize: '1rem',
    color: '#DAA520',
    fontWeight: '500',
  },
  input: {
    width: '100%',
    padding: '0.6rem 0.75rem',
    border: '2px solid #404040',
    borderRadius: '6px',
    backgroundColor: '#ffffff',
    color: '#000000',
    fontSize: '1rem',
  },
  generateBtn: {
    width: '100%',
    padding: '0.85rem 1.5rem',
    background: '#8B0000',
    border: '2px solid #DAA520',
    borderRadius: '8px',
    color: '#DAA520',
    fontWeight: '600',
    fontSize: '1.1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  actionButtons: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '1rem',
    flexWrap: 'wrap' as const,
  },
  actionBtn: {
    padding: '0.6rem 1.25rem',
    borderRadius: '8px',
    fontWeight: '500',
    fontSize: '1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    border: 'none',
  },
  primaryBtn: {
    background: '#8B0000',
    color: '#DAA520',
    border: '2px solid #DAA520',
  },
  secondaryBtn: {
    background: '#1a1a1a',
    border: '2px solid #DAA520',
    color: '#DAA520',
  },
  navRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1.5rem',
    marginBottom: '1.5rem',
    padding: '1rem 0',
  },
  navBtn: {
    padding: '1rem 2rem',
    background: '#8B0000',
    border: '2px solid #DAA520',
    borderRadius: '12px',
    color: '#DAA520',
    cursor: 'pointer',
    fontSize: '1.15rem',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 15px rgba(218, 165, 32, 0.2)',
  },
  layerIndicator: {
    background: 'linear-gradient(135deg, #8B0000 0%, #6B0F1A 100%)',
    color: '#DAA520',
    padding: '1.25rem 2.5rem',
    borderRadius: '50px',
    textAlign: 'center' as const,
    fontWeight: '800',
    fontSize: '1.4rem',
    letterSpacing: '0.5px',
    boxShadow: '0 6px 25px rgba(139, 0, 0, 0.4)',
    border: '3px solid #DAA520',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
  },
  imageContainer: {
    backgroundColor: '#2d2d2d',
    borderRadius: '10px',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '550px',
    position: 'relative' as const,
    border: '2px solid #404040',
  },
  image: {
    maxWidth: '100%',
    maxHeight: '600px',
    borderRadius: '8px',
  },
  mathSection: {
    backgroundColor: '#1a1a1a',
    borderRadius: '8px',
    padding: '1.25rem',
    marginBottom: '1.25rem',
    border: '1px solid #404040',
  },
  formulaText: {
    color: '#DAA520',
    fontFamily: "'Courier New', monospace",
    fontSize: '1.05rem',
    background: '#1a1a1a',
    padding: '0.75rem',
    borderRadius: '4px',
    margin: '0.6rem 0',
    lineHeight: '1.5',
    border: '1px solid #404040',
  },
};

// Mathematical explanations
const MATH_EXPLANATIONS: Record<string, any> = {
  "spiral": {
    name: "Spiral",
    concept: "Archimedean Spiral",
    description: "Radius increases linearly with angle.",
    formula: "θᵢ = (2π · i) / n",
    properties: ["Continuous curve", "Constant spacing"]
  },
  "triangles_filled": {
    name: "Filled Triangles",
    concept: "Radial Polygon Tessellation",
    description: "Triangles arranged radially with bases on inner circle.",
    formula: "θᵢ = (2π · i) / n",
    properties: ["n triangles", "Radial symmetry"]
  },
  // ... (add all other patterns from the original)
};

interface Layer {
  layer: number;
  key: string;
  name: string;
  inner_r: number;
  outer_r: number;
}

interface PatternOption {
  key: string;
  name: string;
}

import { API_BASE_URL as ALPONA_API_URL, apiFetch, getAuthHeaders } from '../../config';

const AlponaGeneratorPage: React.FC = () => {
  const [filledPatternsExpanded, setFilledPatternsExpanded] = useState(false);
  const [outlinedPatternsExpanded, setOutlinedPatternsExpanded] = useState(false);
  const [numLayers, setNumLayers] = useState(12);
  const [canvasSize, setCanvasSize] = useState(512);
  const [filledPatterns, setFilledPatterns] = useState<PatternOption[]>([]);
  const [outlinedPatterns, setOutlinedPatterns] = useState<PatternOption[]>([]);
  const [selectedFilled, setSelectedFilled] = useState<Set<string>>(new Set());
  const [selectedOutlined, setSelectedOutlined] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [seed, setSeed] = useState(0);
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    checkApiAndLoadPatterns();
  }, []);

  const checkApiAndLoadPatterns = async () => {
    try {
      const healthRes = await apiFetch(`${ALPONA_API_URL}/api/alpona/health`);
      if (healthRes.ok) {
        setApiOnline(true);
        const patternsRes = await apiFetch(`${ALPONA_API_URL}/api/alpona/patterns`);
        if (patternsRes.ok) {
          const data = await patternsRes.json();
          setFilledPatterns(data.filled_patterns);
          setOutlinedPatterns(data.outlined_patterns);
          setSelectedFilled(new Set(data.filled_patterns.map((p: PatternOption) => p.key)));
          setSelectedOutlined(new Set(data.outlined_patterns.map((p: PatternOption) => p.key)));
        }
      }
    } catch (error) {
      console.error('API not available:', error);
      setApiOnline(false);
    }
  };

  const toggleFilledPattern = (key: string) => {
    setSelectedFilled(prev => {
      const newSet = new Set(prev);
      newSet.has(key) ? newSet.delete(key) : newSet.add(key);
      return newSet;
    });
  };

  const toggleOutlinedPattern = (key: string) => {
    setSelectedOutlined(prev => {
      const newSet = new Set(prev);
      newSet.has(key) ? newSet.delete(key) : newSet.add(key);
      return newSet;
    });
  };

  const generatePattern = async () => {
    if (!apiOnline) return;
    setIsGenerating(true);
    const newSeed = Math.floor(Math.random() * 10000);
    
    try {
      const response = await fetch(`${ALPONA_API_URL}/api/alpona/generate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          canvas_size: canvasSize,
          num_layers: numLayers,
          seed: newSeed,
          filled_patterns: Array.from(selectedFilled),
          outlined_patterns: Array.from(selectedOutlined)
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setLayers(data.layers);
        setSeed(data.seed);
        
        const stepResponse = await fetch(`${ALPONA_API_URL}/api/alpona/generate-step`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            canvas_size: canvasSize,
            num_layers: numLayers,
            current_step: 0,
            seed: data.seed,
            layers: data.layers
          })
        });
        
        if (stepResponse.ok) {
          const stepData = await stepResponse.json();
          setGeneratedImage(`data:image/png;base64,${stepData.image}`);
          setCurrentStep(0);
        }
      }
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const autoPlay = async () => {
    if (!apiOnline || layers.length === 0) return;
    setIsAutoPlaying(true);
    
    try {
      for (let step = 0; step < layers.length; step++) {
        const stepResponse = await fetch(`${ALPONA_API_URL}/api/alpona/generate-step`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            canvas_size: canvasSize,
            num_layers: numLayers,
            current_step: step,
            seed: seed,
            layers: layers
          })
        });
        
        if (stepResponse.ok) {
          const stepData = await stepResponse.json();
          setGeneratedImage(`data:image/png;base64,${stepData.image}`);
          setCurrentStep(step);
        }
        await new Promise(resolve => setTimeout(resolve, 400));
      }
    } catch (error) {
      console.error('Auto-play failed:', error);
    } finally {
      setIsAutoPlaying(false);
    }
  };

  const navigateStep = async (step: number) => {
    if (!apiOnline || step < 0 || step >= layers.length) return;
    
    try {
      const response = await fetch(`${ALPONA_API_URL}/api/alpona/generate-step`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          canvas_size: canvasSize,
          num_layers: numLayers,
          current_step: step,
          seed: seed,
          layers: layers
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setGeneratedImage(`data:image/png;base64,${data.image}`);
        setCurrentStep(step);
      }
    } catch (error) {
      console.error('Navigation failed:', error);
    }
  };

  const downloadPattern = async () => {
    if (!apiOnline) return;
    
    try {
      const response = await fetch(`${ALPONA_API_URL}/api/alpona/download`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          canvas_size: 1024,
          num_layers: numLayers,
          seed: seed,
          filled_patterns: Array.from(selectedFilled),
          outlined_patterns: Array.from(selectedOutlined)
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `alpona_kolam_${seed}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const currentLayerInfo = layers[currentStep];

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      {!apiOnline && (
        <div style={{ 
          background: 'rgba(139, 0, 0, 0.1)', 
          padding: '12px', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '16px',
          textAlign: 'center',
          border: '1px solid rgba(139, 0, 0, 0.3)',
        }}>
          <p style={{ color: 'var(--color-primary)', marginBottom: '4px', fontSize: '0.875rem', fontWeight: 600 }}>⚠️ Backend API is offline</p>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.75rem' }}>
            Start the backend: <code style={{ background: 'rgba(0,0,0,0.1)', padding: '2px 6px', borderRadius: '4px', color: 'var(--color-primary)' }}>cd backend && python api.py</code>
          </p>
        </div>
      )}

      <GeneratorSection title="Filled Patterns" icon={<Grid3X3 size={18} />}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
          {filledPatterns.map(pattern => (
            <label key={pattern.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedFilled.has(pattern.key)}
                onChange={() => toggleFilledPattern(pattern.key)}
                style={{ cursor: 'pointer' }}
              />
              {pattern.name}
            </label>
          ))}
        </div>
      </GeneratorSection>

      <GeneratorSection title="Outlined Patterns" icon={<Grid3X3 size={18} />}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
          {outlinedPatterns.map(pattern => (
            <label key={pattern.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedOutlined.has(pattern.key)}
                onChange={() => toggleOutlinedPattern(pattern.key)}
                style={{ cursor: 'pointer' }}
              />
              {pattern.name}
            </label>
          ))}
        </div>
      </GeneratorSection>

      <GeneratorSection title="Pattern Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Number of Layers (n)</label>
          <input
            type="number"
            min={5}
            max={25}
            value={numLayers}
            onChange={(e) => setNumLayers(parseInt(e.target.value) || 12)}
            className="generator-input"
          />
        </div>
        
        <div className="generator-form-group">
          <label className="generator-label">Canvas Size</label>
          <select value={canvasSize} onChange={(e) => setCanvasSize(parseInt(e.target.value))} className="generator-select">
            <option value={512}>512 × 512</option>
            <option value={768}>768 × 768</option>
            <option value={1024}>1024 × 1024</option>
          </select>
        </div>

        {selectedFilled.size + selectedOutlined.size < 2 && (
          <p style={{ color: 'var(--color-primary)', fontSize: '0.75rem', marginTop: '8px', textAlign: 'center' }}>
            Select at least 2 patterns!
          </p>
        )}

        <button 
          className="generator-btn generator-btn-primary"
          onClick={generatePattern}
          disabled={!apiOnline || isGenerating || isAutoPlaying || selectedFilled.size + selectedOutlined.size < 2}
          style={{ width: '100%', marginTop: '8px', opacity: (!apiOnline || isGenerating || isAutoPlaying || selectedFilled.size + selectedOutlined.size < 2) ? 0.6 : 1 }}
        >
          🎨 Generate
        </button>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Select at least 2 patterns (filled or outlined)',
        'Adjust number of layers for complexity',
        'Use auto-play to see the pattern build layer by layer',
        'Navigate manually with Previous/Next buttons'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
      {layers.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: '8px', width: '100%', justifyContent: 'center' }}>
            <button className="generator-btn generator-btn-primary" onClick={autoPlay} disabled={isAutoPlaying || isGenerating}>
              <Play size={16} style={{ marginRight: '4px' }} /> Auto-Play
            </button>
            <button className="generator-btn generator-btn-secondary" onClick={downloadPattern} disabled={isAutoPlaying}>
              <Download size={16} style={{ marginRight: '4px' }} /> Download
            </button>
            <button className="generator-btn generator-btn-secondary" onClick={() => navigateStep(0)} disabled={isAutoPlaying}>
              <RotateCcw size={16} style={{ marginRight: '4px' }} /> Restart
            </button>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', width: '100%', justifyContent: 'center' }}>
            <button 
              className="generator-btn generator-btn-secondary"
              onClick={() => navigateStep(currentStep - 1)}
              disabled={currentStep === 0 || isAutoPlaying}
              style={{ opacity: currentStep === 0 || isAutoPlaying ? 0.4 : 1 }}
            >
              <ArrowLeft size={16} style={{ marginRight: '4px' }} /> Previous
            </button>
            <div style={{ padding: '8px 16px', background: 'rgba(122, 31, 61, 0.1)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600 }}>
              Layer {currentStep + 1} / {layers.length}
            </div>
            <button 
              className="generator-btn generator-btn-secondary"
              onClick={() => navigateStep(currentStep + 1)}
              disabled={currentStep >= layers.length - 1 || isAutoPlaying}
              style={{ opacity: currentStep >= layers.length - 1 || isAutoPlaying ? 0.4 : 1 }}
            >
              Next <ArrowRight size={16} style={{ marginLeft: '4px' }} />
            </button>
          </div>
        </>
      )}
      
      <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        {generatedImage ? (
          <div style={{ padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'var(--color-surface)' }}>
            <img src={generatedImage} alt="Generated Alpona Pattern" style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
            <div style={{ width: '100px', height: '100px', border: '2px solid rgba(0,0,0,0.1)', borderRadius: '50%', margin: '0 auto 1rem' }}></div>
            <p>👈 Select patterns and click 'Generate' to begin!</p>
          </div>
        )}
        
        {(isGenerating || isAutoPlaying) && (
          <div style={{ position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--color-surface)', padding: '0.75rem 1.5rem', borderRadius: '50px', border: '1px solid var(--color-primary)', boxShadow: 'var(--shadow-soft)' }}>
            <div style={{ width: '24px', height: '24px', border: '3px solid rgba(0,0,0,0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <p style={{ margin: 0, color: 'var(--color-primary)', fontSize: '0.875rem' }}>{isAutoPlaying ? `Drawing layer ${currentStep + 1}...` : 'Generating...'}</p>
          </div>
        )}
      </div>
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      {layers.length > 0 && currentLayerInfo ? (
        <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '4px' }}>Sequence Formula</div>
              <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                n = {numLayers}<br/>
                Color(r,i) = C[(a·r + b·i + c) mod K]
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '8px' }}>Current Layer</div>
              <PatternProperty label="Pattern" value={currentLayerInfo.name} />
              <PatternProperty label="Ring (r)" value={currentStep + 1} />
              <PatternProperty label="Radius" value={`${currentLayerInfo.inner_r.toFixed(0)} → ${currentLayerInfo.outer_r.toFixed(0)}px`} />
            </div>
          </div>
        </GeneratorSection>
      ) : (
        <GeneratorSection title="Mathematical Details" icon={<Info size={18} />}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '4px' }}>Sequence Formula</div>
              <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                n = layers<br/>
                θᵢ = (2π · i) / n
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '8px' }}>Core Concepts</div>
              <ul style={{ listStyle: 'disc', paddingLeft: '20px', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <li>Polar Coordinates</li>
                <li>Trigonometry (sin, cos)</li>
                <li>Linear Interpolation</li>
                <li>Bézier Curves</li>
                <li>Modular Arithmetic</li>
              </ul>
            </div>
          </div>
        </GeneratorSection>
      )}

      <ProTipsPanel tips={[
        'Patterns are drawn layer by layer using polar coordinates',
        'Each layer uses mathematical formulas for precise placement',
        'Auto-play shows the generation process in real-time',
        'Combine different pattern types for unique designs'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>AlponaGen - Mathematical Kolam Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
          Generate beautiful mathematical patterns with layered designs
        </p>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={!generatedImage && !isGenerating}
        placeholderText="👈 Select patterns and click 'Generate' to begin!"
        rightSidebar={rightSidebarContent}
      />
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AlponaGeneratorPage;
