import React, { useState, useEffect } from 'react';
import { Download, Info } from 'lucide-react';

const HridayaKolamGenerator = () => {
  const [m, setM] = useState(4);
  const [n, setN] = useState(5);
  const [connectionType, setConnectionType] = useState('straight');
  const [showDots, setShowDots] = useState(true);
  const [lineColor, setLineColor] = useState('#DAA520');
  const [dotColor, setDotColor] = useState('#8B0000');
  const [centerColor, setCenterColor] = useState('#DAA520');
  const [animationSpeed, setAnimationSpeed] = useState(50);
  const [stepByStep, setStepByStep] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [sequence, setSequence] = useState([]);
  const [matrix, setMatrix] = useState([]);
  const [radii, setRadii] = useState([]);
  const [angles, setAngles] = useState([]);
  const [error, setError] = useState('');

  // Fetch Kolam data from backend
  useEffect(() => {
    const fetchKolam = async () => {
      try {
        const res = await fetch(`http://localhost:8000/generate_kolam?m=${m}&n=${n}`);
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
        setError('Failed to fetch from backend.');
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

  const handleNext = () => {
    if (currentStep < radii.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    if (!stepByStep) {
      setIsAnimating(true);
    }
  };

  const handleStepByStepToggle = (checked) => {
    setStepByStep(checked);
    if (checked) {
      setIsAnimating(false);
    } else {
      setCurrentStep(0);
      setIsAnimating(true);
    }
  };

  // Convert polar to cartesian
  const polarToCartesian = (r, theta, scale, centerX, centerY) => {
    return {
      x: centerX + r * scale * Math.cos(theta),
      y: centerY + r * scale * Math.sin(theta)
    };
  };

  const drawKolam = () => {
    if (!radii.length || !angles.length) return null;

    const size = 800;
    const center = size / 2;
    const scale = (size * 0.4) / m;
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

    return (
      <svg width={size} height={size} className="rounded-lg" style={{ background: '#1a1a1a' }}>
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

  return (
    <div className="min-h-screen" style={{ background: '#1a1a1a', fontFamily: 'Poppins, sans-serif' }}>
      {/* Header */}
      <header style={{ 
        background: 'linear-gradient(135deg, #6B0F1A, #8B0000)', 
        padding: '20px 30px',
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)'
      }}>
        <h1 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#ffffff'
        }}>
          🎨 Hridaya Kolam Pattern Generator
        </h1>
        <p style={{ color: '#b0b0b0', margin: '8px 0 0 0', fontSize: '0.9rem' }}>
          Mathematical generation of traditional Indian floor art using modular arithmetic
        </p>
      </header>

      {/* Main Content - 3 Column Layout */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '320px 1fr 380px', 
        height: 'calc(100vh - 90px)',
        gap: '0'
      }}>
        {/* LEFT SIDEBAR - Controls */}
        <div style={{ 
          background: '#1a1a1a', 
          padding: '20px', 
          overflowY: 'auto',
          borderRight: '1px solid #3d3d3d'
        }}>
          <h2 style={{ 
            color: '#DAA520', 
            fontSize: '1.2rem', 
            marginBottom: '20px',
            paddingBottom: '10px',
            borderBottom: '2px solid #8B0000',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            🎛️ Parameters
          </h2>
          
          {/* M Parameter */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#b0b0b0', marginBottom: '5px' }}>
              Dots per arm (m)
            </label>
            <input
              type="number"
              min="2"
              max="100"
              value={m}
              onChange={(e) => setM(Math.max(2, parseInt(e.target.value) || 2))}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #3d3d3d',
                background: '#2d2d2d',
                color: '#ffffff',
                borderRadius: '8px',
                fontSize: '0.9rem'
              }}
            />
            <p style={{ fontSize: '0.75rem', color: '#888', marginTop: '4px' }}>Increase for more dots per arm</p>
          </div>

          {/* N Parameter */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#b0b0b0', marginBottom: '5px' }}>
              Number of arms (n)
            </label>
            <input
              type="number"
              min="2"
              max="100"
              value={n}
              onChange={(e) => setN(Math.max(2, parseInt(e.target.value) || 2))}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #3d3d3d',
                background: '#2d2d2d',
                color: '#ffffff',
                borderRadius: '8px',
                fontSize: '0.9rem'
              }}
            />
            <p style={{ fontSize: '0.75rem', color: '#888', marginTop: '4px' }}>Increase for more arms (star-like)</p>
          </div>

          {error && (
            <div style={{ 
              background: 'rgba(139, 0, 0, 0.2)', 
              border: '1px solid #8B0000', 
              color: '#ff6b6b', 
              padding: '12px', 
              borderRadius: '8px',
              marginBottom: '15px',
              fontSize: '0.85rem'
            }}>
              {error}
            </div>
          )}

          {/* Connection Style */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#b0b0b0', marginBottom: '5px' }}>
              Connection Style
            </label>
            <select
              value={connectionType}
              onChange={(e) => setConnectionType(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #3d3d3d',
                background: '#2d2d2d',
                color: '#ffffff',
                borderRadius: '8px',
                fontSize: '0.9rem'
              }}
            >
              <option value="straight">Straight Lines</option>
              <option value="outward">Bulging Outward</option>
              <option value="inward">Bulging Inward</option>
            </select>
          </div>

          {/* Show Dots Checkbox */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              color: '#b0b0b0'
            }}>
              <input
                type="checkbox"
                checked={showDots}
                onChange={(e) => setShowDots(e.target.checked)}
                style={{ 
                  width: '18px', 
                  height: '18px',
                  accentColor: '#DAA520'
                }}
              />
              Show dots
            </label>
          </div>

          {/* Colors Section */}
          <h3 style={{ 
            color: '#DAA520', 
            fontSize: '1rem', 
            marginBottom: '15px',
            paddingBottom: '8px',
            borderBottom: '1px solid #3d3d3d'
          }}>
            🎨 Colors
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#888', marginBottom: '5px' }}>Line</label>
              <input
                type="color"
                value={lineColor}
                onChange={(e) => setLineColor(e.target.value)}
                style={{ width: '100%', height: '35px', border: '2px solid #3d3d3d', borderRadius: '6px', cursor: 'pointer' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#888', marginBottom: '5px' }}>Dots</label>
              <input
                type="color"
                value={dotColor}
                onChange={(e) => setDotColor(e.target.value)}
                style={{ width: '100%', height: '35px', border: '2px solid #3d3d3d', borderRadius: '6px', cursor: 'pointer' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#888', marginBottom: '5px' }}>Center</label>
              <input
                type="color"
                value={centerColor}
                onChange={(e) => setCenterColor(e.target.value)}
                style={{ width: '100%', height: '35px', border: '2px solid #3d3d3d', borderRadius: '6px', cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* Animation Section */}
          <h3 style={{ 
            color: '#DAA520', 
            fontSize: '1rem', 
            marginBottom: '15px',
            paddingBottom: '8px',
            borderBottom: '1px solid #3d3d3d'
          }}>
            ⏱️ Animation
          </h3>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              color: '#b0b0b0',
              marginBottom: '10px'
            }}>
              <input
                type="checkbox"
                checked={stepByStep}
                onChange={(e) => handleStepByStepToggle(e.target.checked)}
                style={{ 
                  width: '18px', 
                  height: '18px',
                  accentColor: '#DAA520'
                }}
              />
              Step-by-step mode
            </label>
          </div>

          {!stepByStep && (
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#b0b0b0', marginBottom: '8px' }}>
                Animation Speed: {animationSpeed}x
              </label>
              <input
                type="range"
                min="10"
                max="200"
                value={animationSpeed}
                onChange={(e) => setAnimationSpeed(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: '#DAA520' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#666', marginTop: '5px' }}>
                <span>Slow</span>
                <span>Fast</span>
              </div>
            </div>
          )}

          {stepByStep && (
            <div style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#b0b0b0' }}>Step {currentStep + 1} of {radii.length}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handlePrev}
                    disabled={currentStep === 0}
                    style={{
                      padding: '6px 12px',
                      fontSize: '0.8rem',
                      background: '#2d2d2d',
                      color: '#ffffff',
                      border: '1px solid #3d3d3d',
                      borderRadius: '6px',
                      cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
                      opacity: currentStep === 0 ? 0.5 : 1
                    }}
                  >
                    ← Prev
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={currentStep >= radii.length - 1}
                    style={{
                      padding: '6px 12px',
                      fontSize: '0.8rem',
                      background: '#2d2d2d',
                      color: '#ffffff',
                      border: '1px solid #3d3d3d',
                      borderRadius: '6px',
                      cursor: currentStep >= radii.length - 1 ? 'not-allowed' : 'pointer',
                      opacity: currentStep >= radii.length - 1 ? 0.5 : 1
                    }}
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleReset}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'linear-gradient(135deg, #8B0000, #6B0F1A)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              marginBottom: '20px'
            }}
          >
            {stepByStep ? 'Reset to Start' : 'Restart Animation'}
          </button>

          {/* Presets Section */}
          <h3 style={{ 
            color: '#DAA520', 
            fontSize: '1rem', 
            marginBottom: '15px',
            paddingBottom: '8px',
            borderBottom: '1px solid #3d3d3d'
          }}>
            📋 Quick Presets
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {presets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => { setM(preset.m); setN(preset.n); }}
                style={{
                  padding: '10px',
                  background: '#2d2d2d',
                  color: '#ffffff',
                  border: '1px solid #3d3d3d',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.target.style.borderColor = '#DAA520';
                  e.target.style.background = 'rgba(218, 165, 32, 0.1)';
                }}
                onMouseOut={(e) => {
                  e.target.style.borderColor = '#3d3d3d';
                  e.target.style.background = '#2d2d2d';
                }}
              >
                {preset.m}×{preset.n}
              </button>
            ))}
          </div>
        </div>

        {/* CENTER - Canvas Area */}
        <div style={{ 
          background: '#1a1a1a', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '20px',
          position: 'relative'
        }}>
          <div style={{ 
            background: '#2d2d2d', 
            padding: '20px', 
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
          }}>
            {drawKolam()}
          </div>

          {/* Info Box */}
          <div style={{ 
            marginTop: '20px',
            background: 'rgba(139, 0, 0, 0.1)',
            borderLeft: '4px solid #8B0000',
            padding: '15px 20px',
            borderRadius: '8px',
            maxWidth: '600px'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <Info size={20} style={{ color: '#DAA520', flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.85rem', color: '#b0b0b0' }}>
                <p style={{ fontWeight: '600', marginBottom: '5px', color: '#DAA520' }}>About Hridaya Kolam</p>
                <p style={{ margin: 0, lineHeight: '1.6' }}>
                  This generator creates mathematically precise Hridaya Kolam patterns using modular arithmetic.
                  The pattern forms an Eulerian circuit, allowing it to be drawn in a single continuous stroke.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR - Mathematical Details */}
        <div style={{ 
          background: '#1a1a1a', 
          padding: '20px', 
          overflowY: 'auto',
          borderLeft: '1px solid #3d3d3d'
        }}>
          <h2 style={{ 
            color: '#DAA520', 
            fontSize: '1.2rem', 
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            📐 Mathematical Generation
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#b0b0b0', marginBottom: '20px' }}>
            Track how each element is generated using mathematical formulas
          </p>

          {sequence.length > 0 && (
            <>
              {/* Sequence Formula */}
              <div style={{ 
                background: '#2d2d2d', 
                padding: '15px', 
                borderRadius: '8px', 
                marginBottom: '15px'
              }}>
                <span style={{ fontWeight: '600', color: '#DAA520', fontSize: '0.9rem' }}>Sequence Formula:</span>
                <div style={{ 
                  background: '#1a1a1a', 
                  padding: '12px', 
                  borderRadius: '6px', 
                  marginTop: '10px',
                  fontFamily: 'Consolas, monospace',
                  fontSize: '0.85rem',
                  color: '#ffffff'
                }}>
                  a₀ = {m}<br/>
                  aₖ = (k × {n}) mod {m}
                </div>
              </div>

              {/* Generated Sequence */}
              <div style={{ 
                background: '#2d2d2d', 
                padding: '15px', 
                borderRadius: '8px', 
                marginBottom: '15px'
              }}>
                <span style={{ fontWeight: '600', color: '#DAA520', fontSize: '0.9rem' }}>Generated Sequence:</span>
                <div style={{ 
                  background: 'rgba(139, 0, 0, 0.1)', 
                  padding: '12px', 
                  borderRadius: '6px', 
                  marginTop: '10px',
                  fontSize: '0.85rem',
                  color: '#ffffff',
                  wordBreak: 'break-all'
                }}>
                  {sequence.join(' → ')}
                </div>
              </div>

              {/* Properties */}
              <div style={{ 
                background: '#2d2d2d', 
                padding: '15px', 
                borderRadius: '8px', 
                marginBottom: '15px'
              }}>
                <span style={{ fontWeight: '600', color: '#DAA520', fontSize: '0.9rem' }}>Properties:</span>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: '0', 
                  marginTop: '10px',
                  fontSize: '0.85rem',
                  color: '#b0b0b0'
                }}>
                  <li style={{ padding: '6px 0', borderBottom: '1px solid #3d3d3d' }}>
                    <span style={{ color: '#DAA520' }}>•</span> gcd({m}, {n}) = 1 (coprime)
                  </li>
                  <li style={{ padding: '6px 0', borderBottom: '1px solid #3d3d3d' }}>
                    <span style={{ color: '#DAA520' }}>•</span> Eulerian circuit exists
                  </li>
                  <li style={{ padding: '6px 0', borderBottom: '1px solid #3d3d3d' }}>
                    <span style={{ color: '#DAA520' }}>•</span> Single-stroke drawable
                  </li>
                  <li style={{ padding: '6px 0' }}>
                    <span style={{ color: '#DAA520' }}>•</span> Total points: {m * n}
                  </li>
                </ul>
              </div>
            </>
          )}

          {/* Matrix Display */}
          {matrix.length > 0 && (
            <div style={{ 
              background: '#2d2d2d', 
              padding: '15px', 
              borderRadius: '8px'
            }}>
              <span style={{ fontWeight: '600', color: '#DAA520', fontSize: '0.9rem' }}>Dot-Arm Matrix:</span>
              <div style={{ overflowX: 'auto', marginTop: '10px' }}>
                <table style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse', 
                  fontSize: '0.8rem'
                }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #8B0000, #6B0F1A)' }}>
                      <th style={{ padding: '8px', textAlign: 'center', color: '#ffffff' }}>Row</th>
                      {Array.from({ length: n }, (_, i) => (
                        <th key={i} style={{ padding: '8px', textAlign: 'center', color: '#ffffff' }}>
                          Arm {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.map((row, i) => (
                      <tr key={i} style={{ background: i % 2 === 0 ? '#1a1a1a' : '#252525' }}>
                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: '600', color: '#b0b0b0' }}>
                          {i + 1}
                        </td>
                        {row.map((val, j) => (
                          <td key={j} style={{ padding: '8px', textAlign: 'center', color: '#ffffff' }}>
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HridayaKolamGenerator;