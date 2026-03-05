/**
 * Hridaya Kolam Pattern Generator Page
 * Mathematical generation of traditional Indian floor art using modular arithmetic
 * Integrated from hridaya-kolam with Flask backend
 */

import React, { useState, useEffect, useCallback } from 'react';
import './HridayaKolamPage.css';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '../../styles/generator-layout.css';
import { API_BASE_URL, apiFetch } from '../../config';

interface HridayaKolamPageProps {
  onPageChange?: (page: string) => void;
}

const HridayaKolamPage: React.FC<HridayaKolamPageProps> = () => {
  const [m, setM] = useState(4);
  const [n, setN] = useState(5);
  const [connectionType, setConnectionType] = useState('outward');
  const [showDots, setShowDots] = useState(true);
  const [lineColor, setLineColor] = useState('#2563eb');
  const [dotColor, setDotColor] = useState('#dc2626');
  const [centerColor, setCenterColor] = useState('#059669');
  const [animationSpeed, setAnimationSpeed] = useState(50);
  const [stepByStep, setStepByStep] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [sequence, setSequence] = useState<number[]>([]);
  const [matrix, setMatrix] = useState<number[][]>([]);
  const [radii, setRadii] = useState<number[]>([]);
  const [angles, setAngles] = useState<number[]>([]);
  const [error, setError] = useState('');

  // Fetch Kolam data from backend
  useEffect(() => {
    const fetchKolam = async () => {
      try {
        const res = await apiFetch(`${API_BASE_URL}/hridaya/generate_kolam?m=${m}&n=${n}`);
        const data = await res.json();
        if (data.error) {
          setError(data.error);
          setSequence([]);
          setMatrix([]);
          setRadii([]);
          setAngles([]);
        } else {
          setError('');
          setSequence(data.sequence);
          setMatrix(data.matrix);
          setRadii(data.radii);
          setAngles(data.angles);
          setCurrentStep(0);
          if (!stepByStep) {
            setIsAnimating(true);
          }
        }
      } catch (e) {
        setError('Failed to fetch from backend. Make sure the server is running on port 5001.');
        setSequence([]);
        setMatrix([]);
        setRadii([]);
        setAngles([]);
      }
    };
    fetchKolam();
  }, [m, n]);

  // Animation loop
  useEffect(() => {
    if (!isAnimating || stepByStep || !radii.length) return;
    
    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= radii.length - 1) {
          setIsAnimating(false);
          return radii.length - 1;
        }
        return prev + 1;
      });
    }, 1000 / animationSpeed);

    return () => clearInterval(interval);
  }, [isAnimating, stepByStep, animationSpeed, radii.length]);

  const handleNext = useCallback(() => {
    if (currentStep < radii.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  }, [currentStep, radii.length]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleReset = useCallback(() => {
    setCurrentStep(0);
    if (!stepByStep) {
      setIsAnimating(true);
    }
  }, [stepByStep]);

  const handleStepByStepToggle = useCallback((checked: boolean) => {
    setStepByStep(checked);
    if (checked) {
      setIsAnimating(false);
    } else {
      setCurrentStep(0);
      setIsAnimating(true);
    }
  }, []);

  // Convert polar to cartesian
  const polarToCartesian = (r: number, theta: number, scale: number, centerX: number, centerY: number) => {
    return {
      x: centerX + r * scale * Math.cos(theta),
      y: centerY + r * scale * Math.sin(theta)
    };
  };

  const drawKolam = () => {
    if (!radii.length || !angles.length) return null;

    // Calculate maximum radius to determine scale
    const maxRadius = Math.max(...radii);
    
    // Base size for calculations
    const baseSize = 800;
    const center = baseSize / 2;
    
    // Calculate scale to fit pattern with padding (use 45% of canvas for pattern)
    // Ensure pattern fits regardless of m and n values
    const paddingFactor = 0.45; // Use 45% of canvas to leave padding
    const scale = (baseSize * paddingFactor) / (maxRadius || m);
    
    const allPoints = radii.map((r, i) => polarToCartesian(r, angles[i], scale, center, center));
    const visiblePoints = allPoints.slice(0, currentStep + 1);

    const createPath = () => {
      if (visiblePoints.length < 2) return '';
      
      if (connectionType === 'straight') {
        return visiblePoints.map((p, i) =>
          `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
        ).join(' ');
      } else {
        let path = `M ${visiblePoints[0].x} ${visiblePoints[0].y}`;
        for (let i = 1; i < visiblePoints.length; i++) {
          const p1 = visiblePoints[i - 1];
          const p2 = visiblePoints[i];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const curvature = connectionType === 'outward' ? 0.3 : -0.3;
          const cx = (p1.x + p2.x) / 2 + dy * curvature;
          const cy = (p1.y + p2.y) / 2 - dx * curvature;
          path += ` Q ${cx} ${cy} ${p2.x} ${p2.y}`;
        }
        return path;
      }
    };

    // Use viewBox for responsive scaling
    return (
      <svg 
        viewBox={`0 0 ${baseSize} ${baseSize}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: 'auto', maxWidth: '100%' }}
        className="hridaya-svg"
      >
        {visiblePoints.length > 1 && (
          <path
            d={createPath()}
            fill="none"
            stroke={lineColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {showDots && visiblePoints.slice(0, -1).map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3"
            fill={dotColor}
            stroke={dotColor}
            strokeWidth="1"
          />
        ))}
        <circle
          cx={center}
          cy={center}
          r="4"
          fill={centerColor}
          stroke={centerColor}
          strokeWidth="1"
        />
      </svg>
    );
  };

  const presets = [
    { m: 4, n: 3 }, { m: 4, n: 5 }, { m: 6, n: 5 },
    { m: 8, n: 5 }, { m: 10, n: 7 }, { m: 12, n: 5 }
  ];

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Grid / Pattern Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Dots per arm (m)</label>
          <input
            type="number"
            min="2"
            max="100"
            value={m}
            onChange={(e) => setM(Math.max(2, parseInt(e.target.value) || 2))}
            className="generator-input"
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '4px' }}>
            Increase for more dots per arm (larger pattern)
          </p>
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Number of arms (n)</label>
          <input
            type="number"
            min="2"
            max="100"
            value={n}
            onChange={(e) => setN(Math.max(2, parseInt(e.target.value) || 2))}
            className="generator-input"
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '4px' }}>
            Increase for more arms (star-like)
          </p>
        </div>

        {error && (
          <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)', color: '#dc2626', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <div className="generator-form-group">
          <label className="generator-label">Connection Style</label>
          <select
            value={connectionType}
            onChange={(e) => setConnectionType(e.target.value)}
            className="generator-select"
          >
            <option value="straight">Straight Lines</option>
            <option value="outward">Bulging Outward</option>
            <option value="inward">Bulging Inward</option>
          </select>
        </div>

        <div className="generator-switch-group">
          <label className="generator-switch-label">Show dots</label>
          <input
            type="checkbox"
            checked={showDots}
            onChange={(e) => setShowDots(e.target.checked)}
            style={{ cursor: 'pointer' }}
          />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Color Scheme" icon={<Palette size={18} />}>
        <div className="generator-color-group">
          <div className="generator-color-item">
            <label className="generator-color-label">Line</label>
            <input
              type="color"
              value={lineColor}
              onChange={(e) => setLineColor(e.target.value)}
              className="generator-color-input"
            />
          </div>
          <div className="generator-color-item">
            <label className="generator-color-label">Dots</label>
            <input
              type="color"
              value={dotColor}
              onChange={(e) => setDotColor(e.target.value)}
              className="generator-color-input"
            />
          </div>
          <div className="generator-color-item">
            <label className="generator-color-label">Center</label>
            <input
              type="color"
              value={centerColor}
              onChange={(e) => setCenterColor(e.target.value)}
              className="generator-color-input"
            />
          </div>
        </div>
      </GeneratorSection>

      <GeneratorSection title="Animation" icon={<Grid3X3 size={18} />}>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Step-by-step mode</label>
          <input
            type="checkbox"
            checked={stepByStep}
            onChange={(e) => handleStepByStepToggle(e.target.checked)}
            style={{ cursor: 'pointer' }}
          />
        </div>

        {!stepByStep && (
          <div className="generator-slider-group">
            <label className="generator-slider-label">
              <span>Animation Speed</span>
              <span className="generator-slider-value">{animationSpeed}x</span>
            </label>
            <input
              type="range"
              min="10"
              max="200"
              value={animationSpeed}
              onChange={(e) => setAnimationSpeed(parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        )}

        {stepByStep && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem' }}>Step {currentStep + 1} of {radii.length}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className="generator-btn generator-btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  ← Prev
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentStep >= radii.length - 1}
                  className="generator-btn generator-btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  Next →
                </button>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="generator-btn generator-btn-primary"
              style={{ width: '100%' }}
            >
              Reset to Start
            </button>
          </div>
        )}

        {!stepByStep && (
          <button
            onClick={handleReset}
            className="generator-btn generator-btn-primary"
            style={{ width: '100%' }}
          >
            Restart Animation
          </button>
        )}

        <div style={{ marginTop: '16px' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Quick Presets</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {presets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => { setM(preset.m); setN(preset.n); }}
                className="generator-btn generator-btn-secondary"
                style={{ fontSize: '0.75rem', padding: '6px 8px' }}
              >
                {preset.m}×{preset.n}
              </button>
            ))}
          </div>
        </div>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Start with preset values like 4×5 or 6×5',
        'Adjust m for pattern size, n for number of arms',
        'Use step-by-step mode to see each connection',
        'Try different connection styles for variety'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ 
        padding: '32px', 
        borderRadius: 'var(--radius-lg)', 
        border: '1px solid rgba(0,0,0,0.1)', 
        backgroundColor: 'var(--color-surface)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '600px'
      }}>
        {drawKolam()}
      </div>
      {matrix.length > 0 && (
        <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'var(--color-surface)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>Dot-Arm Matrix</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr>
                  <th style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', textAlign: 'left' }}>Row</th>
                  {Array.from({ length: n }, (_, i) => (
                    <th key={i} style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', textAlign: 'center' }}>Arm {i + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={i} style={{ backgroundColor: i % 2 === 0 ? 'rgba(0,0,0,0.02)' : 'transparent' }}>
                    <td style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', fontWeight: 600 }}>{i + 1}</td>
                    {row.map((val, j) => (
                      <td key={j} style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', textAlign: 'center' }}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      {sequence.length > 0 ? (
        <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '4px' }}>Sequence Formula</div>
              <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                a₀ = {m}<br/>
                aₖ = (k × {n}) mod {m}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '4px' }}>Generated Sequence</div>
              <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', wordBreak: 'break-all' }}>
                {sequence.join(' → ')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '8px' }}>Properties</div>
              <ul style={{ listStyle: 'disc', paddingLeft: '20px', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <li>gcd({m}, {n}) = 1 (coprime)</li>
                <li>Eulerian circuit exists</li>
                <li>Single-stroke drawable</li>
                <li>Total points: {m * n}</li>
              </ul>
            </div>
          </div>
        </GeneratorSection>
      ) : (
        <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.875rem' }}>Generate a pattern to see properties</p>
        </GeneratorSection>
      )}

      <ProTipsPanel tips={[
        'm and n must be coprime (gcd = 1) for valid patterns',
        'Even values of m create symmetric designs',
        'Higher n values create star-like patterns',
        'Use step-by-step mode to understand the drawing sequence'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Hridaya Pattern Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
          Mathematical generation of traditional Indian floor art using modular arithmetic
        </p>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={false}
        rightSidebar={rightSidebarContent}
      />

      <div style={{ maxWidth: '1200px', margin: '24px auto', padding: '16px', background: 'rgba(122, 31, 61, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(122, 31, 61, 0.1)' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <Info size={20} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <p style={{ fontWeight: 600, marginBottom: '4px', fontSize: '0.875rem' }}>About Hridaya</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', lineHeight: '1.6' }}>
              This recreator creates mathematically precise Hridaya patterns using modular arithmetic.
              The pattern forms an Eulerian circuit, allowing it to be drawn in a single continuous stroke.
              Adjust m (even) and n (coprime to m) to explore different symmetric designs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HridayaKolamPage;
