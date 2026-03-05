import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Sparkles } from 'lucide-react';
import '@/styles/jothi-kolam.css';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '../../styles/generator-layout.css';

interface JothiKolamPageProps {
  onBack?: () => void;
}

interface KolamMetrics {
  style?: string;
  style_english?: string;
  symmetry_type?: string;
  symmetry_order?: number;
  total_elements?: number;
  variation_seed?: number;
  petal_count?: number;
  layer_count?: number;
  mathematical_analysis?: {
    symmetry_axes?: number;
    curves_used?: string[];
    total_bezier_curves?: number;
  };
  formulas?: string[];
}

interface KolamElement {
  type: 'path' | 'circle';
  path?: string;
  cx?: number;
  cy?: number;
  r?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  order?: number;
}

import { API_BASE_URL as BACKEND_URL } from '../../config';

const JothiKolamPage: React.FC<JothiKolamPageProps> = ({ onBack }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Controls state
  const [style, setStyle] = useState('lotus');
  const [petals, setPetals] = useState(8);
  const [layers, setLayers] = useState(3);
  const [size, setSize] = useState(550);
  const [animationEnabled, setAnimationEnabled] = useState(true);
  
  // Results state
  const [elements, setElements] = useState<KolamElement[]>([]);
  const [metrics, setMetrics] = useState<KolamMetrics | null>(null);
  const [background, setBackground] = useState('#2d2d2d');

  // Check backend health on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/jothi/api/health`);
        if (!response.ok) throw new Error('Backend not available');
        setError(null);
      } catch (err) {
        setError('Jothi Chita backend is not running. Please start the backend server.');
      }
    };
    checkBackend();
  }, []);

  const generateKolam = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${BACKEND_URL}/jothi/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ style, petals, layers, size })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setElements(data.elements);
        setMetrics(data.metrics);
        setBackground(data.background || '#2d2d2d');
      } else {
        setError(data.error || 'Failed to generate pattern');
      }
    } catch (err) {
      console.error('Generation error:', err);
      setError('Connection error. Is the server running?');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadSVG = () => {
    if (!svgRef.current || elements.length === 0) {
      setError('No pattern to download. Generate one first!');
      return;
    }
    
    const svgClone = svgRef.current.cloneNode(true) as SVGSVGElement;
    svgClone.querySelectorAll('*').forEach(el => {
      (el as HTMLElement).style.strokeDasharray = '';
      (el as HTMLElement).style.strokeDashoffset = '';
      (el as HTMLElement).style.opacity = '';
      (el as HTMLElement).style.transform = '';
      (el as HTMLElement).style.transition = '';
    });
    
    const svgData = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([
      '<?xml version="1.0" encoding="UTF-8"?>\n',
      svgData
    ], { type: 'image/svg+xml;charset=utf-8' });
    
    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(svgBlob);
    const timestamp = new Date().toISOString().slice(0, 10);
    downloadLink.download = `jothi-kolam-${style}-${timestamp}.svg`;
    
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadLink.href);
  };

  // Render SVG elements with animation
  const renderElements = () => {
    const sortedElements = [...elements].sort((a, b) => (a.order || 0) - (b.order || 0));
    
    return sortedElements.map((element, index) => {
      const delay = animationEnabled ? index * 50 : 0;
      
      if (element.type === 'path') {
        return (
          <path
            key={index}
            d={element.path}
            stroke={element.stroke || '#ffffff'}
            strokeWidth={element.strokeWidth || 2}
            fill={element.fill || 'none'}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animationEnabled ? 'jothi-kolam-path' : ''}
            style={{
              animationDelay: `${delay}ms`
            }}
          />
        );
      } else if (element.type === 'circle') {
        return (
          <circle
            key={index}
            cx={element.cx}
            cy={element.cy}
            r={element.r}
            stroke={element.stroke || '#ffffff'}
            strokeWidth={element.strokeWidth || 1}
            fill={element.fill || '#ffffff'}
            className={animationEnabled ? 'jothi-kolam-circle' : ''}
            style={{
              animationDelay: `${delay}ms`,
              transformOrigin: `${element.cx}px ${element.cy}px`
            }}
          />
        );
      }
      return null;
    });
  };

  const escapeHtml = (text: string) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      {error && (
        <div style={{ 
          background: 'rgba(139, 0, 0, 0.1)', 
          padding: '12px', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '16px',
          textAlign: 'center',
          border: '1px solid rgba(139, 0, 0, 0.3)',
        }}>
          <p style={{ color: 'var(--color-primary)', marginBottom: '4px', fontSize: '0.875rem', fontWeight: 600 }}>{error}</p>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.75rem', marginBottom: '8px' }}>
            Run the backend server using: <code style={{ background: 'rgba(0,0,0,0.1)', padding: '2px 6px', borderRadius: '4px', color: 'var(--color-primary)' }}>python backend/app.py</code>
          </p>
          <button className="generator-btn generator-btn-secondary" onClick={() => window.location.reload()} style={{ width: '100%', fontSize: '0.875rem' }}>
            Retry Connection
          </button>
        </div>
      )}

      <GeneratorSection title="Pattern Controls" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Style</label>
          <select 
            value={style} 
            onChange={(e) => setStyle(e.target.value)}
            className="generator-select"
          >
            <option value="diya">Diya (Oil Lamp)</option>
            <option value="lotus">Lotus Mandala</option>
            <option value="diamond">Diamond Frame</option>
            <option value="floral">Floral Swirl</option>
            <option value="star">Star Geometric</option>
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">
            <span>Petals</span>
            <span className="generator-input-hint">(6 - 12)</span>
          </label>
          <input 
            type="number" 
            min="6" 
            max="12" 
            value={petals}
            onChange={(e) => {
              let val = parseInt(e.target.value) || 6;
              if (val < 6) val = 6;
              if (val > 12) val = 12;
              setPetals(val);
            }}
            className="generator-number-input"
          />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">
            <span>Layers</span>
            <span className="generator-input-hint">(2 - 5)</span>
          </label>
          <input 
            type="number" 
            min="2" 
            max="5" 
            value={layers}
            onChange={(e) => {
              let val = parseInt(e.target.value) || 2;
              if (val < 2) val = 2;
              if (val > 5) val = 5;
              setLayers(val);
            }}
            className="generator-number-input"
          />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">
            <span>Size (px)</span>
            <span className="generator-input-hint">(400 - 700)</span>
          </label>
          <input 
            type="number" 
            min="400" 
            max="700" 
            value={size}
            step="50"
            onChange={(e) => {
              let val = parseInt(e.target.value) || 400;
              if (val < 400) val = 400;
              if (val > 700) val = 700;
              setSize(val);
            }}
            className="generator-number-input"
          />
        </div>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Draw Animation</label>
          <input 
            type="checkbox" 
            checked={animationEnabled}
            onChange={(e) => setAnimationEnabled(e.target.checked)}
            style={{ cursor: 'pointer' }}
          />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Actions" icon={<Settings size={18} />}>
        <button 
          className="generator-btn generator-btn-primary"
          onClick={generateKolam}
          disabled={isLoading}
          style={{ width: '100%' }}
        >
          <Sparkles size={16} style={{ marginRight: '4px', display: 'inline' }} />
          {isLoading ? 'Generating...' : 'Generate'}
        </button>
        <button 
          className="generator-btn generator-btn-secondary"
          onClick={downloadSVG}
          disabled={elements.length === 0}
          style={{ width: '100%', marginTop: '8px' }}
        >
          <Download size={16} style={{ marginRight: '4px', display: 'inline' }} />
          Download SVG
        </button>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '8px', textAlign: 'center' }}>
          Each click generates a unique pattern!
        </p>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Select a style to see different kolam patterns',
        'Adjust petals and layers for complexity',
        'Enable animation to see the drawing process',
        'Download your pattern as SVG'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px', position: 'relative' }}>
      <div style={{ padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'var(--color-surface)' }}>
        <svg 
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          style={{ width: size, height: size, maxWidth: '100%', display: 'block' }}
          className="jothi-kolam-svg"
        >
          <rect width="100%" height="100%" fill={background} />
          {elements.length === 0 ? (
            <text x="50%" y="50%" textAnchor="middle" fill="var(--color-muted)" fontSize="16">
              Click "Generate" to create a Kolam
            </text>
          ) : (
            renderElements()
          )}
        </svg>
        {isLoading && (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', background: 'var(--color-surface)', padding: '24px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-soft)' }}>
            <div className="jothi-spinner" style={{ width: '48px', height: '48px', border: '4px solid rgba(0,0,0,0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <p style={{ color: 'var(--color-primary)', fontSize: '0.875rem' }}>Creating your Kolam...</p>
          </div>
        )}
      </div>
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      <GeneratorSection title="Mathematical Analysis" icon={<Info size={18} />}>
        <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '8px' }}>
          {!metrics ? (
            <p style={{ color: 'var(--color-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '24px' }}>
              Generate a pattern to see mathematical analysis
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Pattern Style</h4>
                <PatternProperty label="Tamil Name" value={metrics.style || 'N/A'} />
                <PatternProperty label="English" value={metrics.style_english || 'N/A'} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Symmetry Analysis</h4>
                <PatternProperty label="Symmetry Type" value={metrics.symmetry_type || 'N/A'} />
                {metrics.symmetry_order && (
                  <PatternProperty label="Rotational Order" value={`${metrics.symmetry_order}-fold`} />
                )}
                {metrics.mathematical_analysis?.symmetry_axes && (
                  <PatternProperty label="Symmetry Axes" value={String(metrics.mathematical_analysis.symmetry_axes)} />
                )}
              </div>
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Pattern Metrics</h4>
                <PatternProperty label="Total Elements" value={metrics.total_elements || 0} />
                {metrics.variation_seed && (
                  <PatternProperty label="Variation Seed" value={String(metrics.variation_seed)} />
                )}
                {metrics.petal_count && (
                  <PatternProperty label="Petal Count" value={metrics.petal_count} />
                )}
                {metrics.layer_count && (
                  <PatternProperty label="Layer Count" value={metrics.layer_count} />
                )}
              </div>
              {metrics.mathematical_analysis?.curves_used && (
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Curves Used</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {metrics.mathematical_analysis.curves_used.map((curve, i) => (
                      <span key={i} style={{ padding: '4px 8px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontSize: '0.75rem' }}>
                        {curve}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {metrics.formulas && metrics.formulas.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Mathematical Formulas</h4>
                  {metrics.formulas.map((formula, i) => (
                    <div key={i} style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', marginBottom: '8px', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {escapeHtml(formula)}
                    </div>
                  ))}
                </div>
              )}
              {metrics.mathematical_analysis?.total_bezier_curves && (
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Bézier Analysis</h4>
                  <PatternProperty label="Total Curves" value={metrics.mathematical_analysis.total_bezier_curves} />
                </div>
              )}
            </div>
          )}
        </div>
      </GeneratorSection>

      <ProTipsPanel tips={[
        'Each style uses different mathematical curves',
        'Symmetry analysis shows rotational patterns',
        'Bézier curves create smooth kolam lines',
        'Formulas reveal the mathematical foundation'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '8px' }}>
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} style={{ marginRight: 'auto' }}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <span>✦</span> Jothi Chita
            </h1>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.875rem' }}>Sacred Mathematical Art of Tamil Nadu</p>
          </div>
        </div>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={elements.length === 0 && !isLoading}
        placeholderText="Click 'Generate' to create a Kolam"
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

export default JothiKolamPage;
