/**
 * Aripan Kolam Generator Page
 * Sacred Geometry from Bihar/Mithila Traditions
 * Features: Number inputs, Step-by-Step mode, Mathematical approach display
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import './AripanKolamPage.css';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '../../styles/generator-layout.css';
import { API_BASE_URL, getAuthHeaders } from '../../config';

// Phase information with formulas
interface PhaseInfo {
  name: string;
  endProgress: number;
  formula: string;
  description: string;
  parameters: Record<string, string>;
}

const phaseData: PhaseInfo[] = [
  {
    name: 'Foundation Dots',
    endProgress: 0.20,
    formula: 'xᵢ = cx + r × cos(2πi/n)\nyᵢ = cy + r × sin(2πi/n)',
    description: 'Placing foundation dots using circular arrangement',
    parameters: {
      'n': 'Number of dots',
      'r': 'Circle radius',
      'cx, cy': 'Center coordinates'
    }
  },
  {
    name: 'Radial Guides',
    endProgress: 0.30,
    formula: 'θᵢ = 2π × i / n\nend_x = cx + L × cos(θᵢ)\nend_y = cy + L × sin(θᵢ)',
    description: 'Drawing radial guide lines for symmetry',
    parameters: {
      'n': 'Number of guides',
      'L': 'Line length',
      'θᵢ': 'Angle for guide i'
    }
  },
  {
    name: 'Center Circles',
    endProgress: 0.40,
    formula: 'rᵢ = r_min + (r_max - r_min) × i/(n-1)\nCircle: x² + y² = rᵢ²',
    description: 'Concentric circles forming the center structure',
    parameters: {
      'r_min': 'Minimum radius',
      'r_max': 'Maximum radius',
      'n': 'Number of circles'
    }
  },
  {
    name: 'Star Polygon',
    endProgress: 0.55,
    formula: 'vᵢ = (r × cos(θ₀ + 2πi/n), r × sin(θ₀ + 2πi/n))\nConnect: vᵢ → v(i+k) mod n',
    description: 'Creating the main star polygon structure',
    parameters: {
      'n': 'Number of vertices',
      'k': 'Skip count for star',
      'r': 'Star radius'
    }
  },
  {
    name: 'Inner Star',
    endProgress: 0.65,
    formula: 'r_inner = r_outer × ratio\nvᵢ = r_inner × (cos(θᵢ), sin(θᵢ))',
    description: 'Secondary inner star for depth',
    parameters: {
      'ratio': 'Inner/outer ratio (~0.6)',
      'θᵢ': 'Rotated angles'
    }
  },
  {
    name: 'Petals',
    endProgress: 0.85,
    formula: 'r(θ) = r_in + (r_out - r_in) × cos²(θπ/2w)\nParametric: y(t) = W × sin(πt) × (1-0.3t)',
    description: 'Lotus petal shapes using parametric curves',
    parameters: {
      'r_in': 'Inner petal radius',
      'r_out': 'Outer petal radius',
      'W': 'Petal width',
      'w': 'Angular width'
    }
  },
  {
    name: 'Decorations',
    endProgress: 0.95,
    formula: 'Archimedean Spiral: r = a + bθ\nx = (a + bθ)cos(θ), y = (a + bθ)sin(θ)',
    description: 'Adding decorative spiral elements',
    parameters: {
      'a': 'Starting radius',
      'b': 'Growth rate',
      'θ': 'Angle parameter'
    }
  },
  {
    name: 'Border',
    endProgress: 1.00,
    formula: 'Scalloped: r(θ) = r₀ + A × sin(nθ)\nZigzag: r(θ) = r_mid ± amplitude',
    description: 'Final border patterns',
    parameters: {
      'r₀': 'Base radius',
      'A': 'Amplitude',
      'n': 'Scallop/zigzag count'
    }
  }
];

// Preset configurations
interface Preset {
  n_petals: number;
  style: string;
}

const presets: Record<string, Preset> = {
  'aripan_4': { n_petals: 4, style: 'classic' },
  'aripan_6': { n_petals: 6, style: 'classic' },
  'aripan_8': { n_petals: 8, style: 'lotus' },
  'aripan_12': { n_petals: 12, style: 'lotus' },
  'lotus_8': { n_petals: 8, style: 'lotus' },
  'star_6': { n_petals: 6, style: 'star' }
};

const AripanKolamPage: React.FC = () => {
  // Parameters
  const [nPetals, setNPetals] = useState<number>(8);
  const [style, setStyle] = useState<string>('lotus');
  const [drawingSpeed, setDrawingSpeed] = useState<number>(25);
  const [totalSteps, setTotalSteps] = useState<number>(300);
  const [selectedPreset, setSelectedPreset] = useState<string>('');

  // Animation state
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [stepByStep, setStepByStep] = useState<boolean>(false);
  const [currentImage, setCurrentImage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [frameCount, setFrameCount] = useState<number>(0);
  const [fps, setFps] = useState<number>(0);

  // Refs
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const fpsRef = useRef<NodeJS.Timeout | null>(null);
  const pendingFrameRef = useRef<boolean>(false);

  // Get current phase based on progress
  const getCurrentPhase = useCallback((): PhaseInfo => {
    const progress = currentStep / totalSteps;
    for (const phase of phaseData) {
      if (progress <= phase.endProgress) {
        return phase;
      }
    }
    return phaseData[phaseData.length - 1];
  }, [currentStep, totalSteps]);

  // Calculate actual values for current phase
  const getPhaseCalculations = useCallback((): Record<string, string> => {
    const progress = currentStep / totalSteps;
    const phase = getCurrentPhase();
    const calculations: Record<string, string> = {};
    
    switch (phase.name) {
      case 'Foundation Dots':
        calculations['n'] = `${nPetals * 2} dots`;
        calculations['r'] = '0.9 (normalized)';
        calculations['Current dot'] = `${Math.floor(progress * nPetals * 2)} of ${nPetals * 2}`;
        calculations['θ'] = `${((progress * 360) % 360).toFixed(1)}°`;
        break;
      case 'Radial Guides':
        calculations['n'] = `${nPetals} guides`;
        calculations['L'] = '0.85 (normalized)';
        calculations['Current guide'] = `${Math.floor((progress - 0.20) * nPetals / 0.10)} of ${nPetals}`;
        break;
      case 'Center Circles':
        const circleCount = 3;
        calculations['n'] = `${circleCount} circles`;
        calculations['r_min'] = '0.1';
        calculations['r_max'] = '0.3';
        calculations['Current radius'] = (0.1 + (progress - 0.30) * 2).toFixed(3);
        break;
      case 'Star Polygon':
        calculations['n'] = `${nPetals} vertices`;
        calculations['k'] = style === 'star' ? '2' : '1';
        calculations['r'] = '0.5';
        calculations['Progress'] = `${((progress - 0.40) / 0.15 * 100).toFixed(1)}%`;
        break;
      case 'Inner Star':
        calculations['ratio'] = '0.6';
        calculations['r_outer'] = '0.5';
        calculations['r_inner'] = '0.3';
        calculations['Rotation'] = `${(180 / nPetals).toFixed(1)}°`;
        break;
      case 'Petals':
        const petalProgress = (progress - 0.65) / 0.20;
        calculations['Current petal'] = `${Math.floor(petalProgress * nPetals)} of ${nPetals}`;
        calculations['r_in'] = '0.35';
        calculations['r_out'] = style === 'lotus' ? '0.70' : '0.60';
        calculations['W'] = '0.15';
        calculations['t'] = `${(petalProgress % (1/nPetals) * nPetals).toFixed(3)}`;
        break;
      case 'Decorations':
        calculations['a'] = '0.1';
        calculations['b'] = '0.02';
        calculations['Turns'] = '3';
        calculations['θ'] = `${((progress - 0.85) * 6 * Math.PI).toFixed(2)} rad`;
        break;
      case 'Border':
        calculations['r₀'] = '0.92';
        calculations['A'] = '0.03';
        calculations['n'] = `${nPetals * 3} scallops`;
        calculations['Progress'] = `${((progress - 0.95) / 0.05 * 100).toFixed(1)}%`;
        break;
    }
    
    return calculations;
  }, [currentStep, totalSteps, nPetals, style, getCurrentPhase]);

  // Fetch frame from API
  const fetchFrame = useCallback(async (step: number) => {
    if (pendingFrameRef.current) return;
    
    pendingFrameRef.current = true;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/aripan/generate_frame`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          n_petals: nPetals,
          style: style,
          step: step,
          total_steps: totalSteps
        })
      });
      
      const data = await response.json();
      setCurrentImage(`data:image/png;base64,${data.image}`);
      setCurrentStep(step);
      setFrameCount(prev => prev + 1);
    } catch (error) {
      console.error('Error fetching frame:', error);
    } finally {
      pendingFrameRef.current = false;
    }
  }, [nPetals, style, totalSteps]);

  // Stop animation - defined first to avoid circular dependency
  const stopAnimation = useCallback(() => {
    setIsPlaying(false);
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    if (fpsRef.current) {
      clearInterval(fpsRef.current);
      fpsRef.current = null;
    }
  }, []);

  // Start animation - using recursive setTimeout to avoid async/interval issues
  const startAnimation = useCallback(() => {
    if (isPlaying) return;
    setIsPlaying(true);
    setFrameCount(0);
    
    const stepRef = { current: currentStep };
    const isRunningRef = { current: true };
    
    const runStep = async () => {
      if (!isRunningRef.current) return;
      
      if (stepRef.current > totalSteps) {
        stopAnimation();
        return;
      }
      
      if (!pendingFrameRef.current) {
        await fetchFrame(stepRef.current);
        stepRef.current++;
      }
      
      // Schedule next step only if still running
      if (isRunningRef.current && stepRef.current <= totalSteps) {
        animationRef.current = setTimeout(runStep, drawingSpeed) as unknown as NodeJS.Timeout;
      }
    };
    
    // Start the animation loop
    runStep();
    
    // FPS counter
    fpsRef.current = setInterval(() => {
      setFps(frameCount);
      setFrameCount(0);
    }, 1000);
  }, [isPlaying, currentStep, totalSteps, drawingSpeed, fetchFrame, frameCount, stopAnimation]);

  // Reset animation
  const resetAnimation = useCallback(() => {
    stopAnimation();
    setCurrentStep(0);
    setCurrentImage('');
    setFps(0);
    setFrameCount(0);
  }, [stopAnimation]);

  // Complete animation (jump to end)
  const completeAnimation = useCallback(async () => {
    stopAnimation();
    setLoading(true);
    await fetchFrame(totalSteps);
    setLoading(false);
  }, [stopAnimation, fetchFrame, totalSteps]);

  // Step navigation (for step-by-step mode)
  const goToNextStep = useCallback(async () => {
    if (currentStep >= totalSteps) return;
    setLoading(true);
    await fetchFrame(currentStep + 1);
    setLoading(false);
  }, [currentStep, totalSteps, fetchFrame]);

  const goToPrevStep = useCallback(async () => {
    if (currentStep <= 0) return;
    setLoading(true);
    await fetchFrame(currentStep - 1);
    setLoading(false);
  }, [currentStep, fetchFrame]);

  // Apply preset
  const applyPreset = useCallback((presetKey: string) => {
    const preset = presets[presetKey];
    if (preset) {
      setNPetals(preset.n_petals);
      setStyle(preset.style);
      resetAnimation();
    }
  }, [resetAnimation]);

  // Handle parameter changes
  const handleParameterChange = useCallback(() => {
    if (!isPlaying) {
      resetAnimation();
    }
  }, [isPlaying, resetAnimation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) clearInterval(animationRef.current);
      if (fpsRef.current) clearInterval(fpsRef.current);
    };
  }, []);

  // Load initial frame
  useEffect(() => {
    fetchFrame(0);
  }, []);

  const currentPhase = getCurrentPhase();
  const phaseCalculations = getPhaseCalculations();
  const progress = (currentStep / totalSteps) * 100;

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Parameters" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Number of Petals</label>
          <input
            type="number"
            min={4}
            max={16}
            step={1}
            value={nPetals}
            onChange={(e) => {
              setNPetals(parseInt(e.target.value) || 4);
              handleParameterChange();
            }}
            className="generator-input"
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '4px' }}>Range: 4 - 16</p>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Style</label>
          <select
            value={style}
            onChange={(e) => {
              setStyle(e.target.value);
              handleParameterChange();
            }}
            className="generator-select"
          >
            <option value="classic">Classic</option>
            <option value="lotus">Lotus</option>
            <option value="star">Star</option>
            <option value="simple">Simple</option>
          </select>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Drawing Speed (ms)</label>
          <input
            type="number"
            min={10}
            max={100}
            step={5}
            value={drawingSpeed}
            onChange={(e) => setDrawingSpeed(parseInt(e.target.value) || 25)}
            className="generator-input"
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '4px' }}>Lower = Faster (10 - 100 ms)</p>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Drawing Smoothness (Steps)</label>
          <input
            type="number"
            min={150}
            max={500}
            step={25}
            value={totalSteps}
            onChange={(e) => {
              setTotalSteps(parseInt(e.target.value) || 300);
              handleParameterChange();
            }}
            className="generator-input"
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '4px' }}>More steps = smoother (150 - 500)</p>
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Presets</label>
          <select
            value={selectedPreset}
            onChange={(e) => {
              setSelectedPreset(e.target.value);
              if (e.target.value) applyPreset(e.target.value);
            }}
            className="generator-select"
          >
            <option value="">-- Select Preset --</option>
            <option value="aripan_4">Four-Petal (Square)</option>
            <option value="aripan_6">Six-Petal (Hexagonal)</option>
            <option value="aripan_8">Eight-Petal Lotus</option>
            <option value="aripan_12">Twelve-Petal (Elaborate)</option>
            <option value="lotus_8">Classic Lotus</option>
            <option value="star_6">Star of David</option>
          </select>
        </div>
      </GeneratorSection>

      <GeneratorSection title="Step Control" icon={<Settings size={18} />}>
        <div className="generator-switch-group">
          <label className="generator-switch-label">Step-by-Step Mode</label>
          <input
            type="checkbox"
            checked={stepByStep}
            onChange={(e) => {
              setStepByStep(e.target.checked);
              if (e.target.checked) {
                stopAnimation();
              }
            }}
            style={{ cursor: 'pointer' }}
          />
        </div>
        {stepByStep && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button
              className="generator-btn generator-btn-secondary"
              onClick={goToPrevStep}
              disabled={currentStep <= 0 || loading}
              style={{ flex: 1, fontSize: '0.875rem', padding: '6px 12px' }}
            >
              ⬅️ Previous
            </button>
            <button
              className="generator-btn generator-btn-secondary"
              onClick={goToNextStep}
              disabled={currentStep >= totalSteps || loading}
              style={{ flex: 1, fontSize: '0.875rem', padding: '6px 12px' }}
            >
              Next ➡️
            </button>
          </div>
        )}
        {!stepByStep && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
            <button
              className="generator-btn generator-btn-primary"
              onClick={isPlaying ? stopAnimation : startAnimation}
              disabled={loading}
              style={{ width: '100%' }}
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button
              className="generator-btn generator-btn-secondary"
              onClick={resetAnimation}
              disabled={loading}
              style={{ width: '100%' }}
            >
              ⏮ Reset
            </button>
            <button
              className="generator-btn generator-btn-secondary"
              onClick={completeAnimation}
              disabled={loading}
              style={{ width: '100%' }}
            >
              ⏭ Complete
            </button>
          </div>
        )}
      </GeneratorSection>

      <GeneratorSection title="Statistics" icon={<Info size={18} />}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{currentStep}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Current Step</div>
          </div>
          <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{progress.toFixed(0)}%</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Progress</div>
          </div>
          <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{fps}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>FPS</div>
          </div>
        </div>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Select a preset or adjust parameters',
        'Use step-by-step mode to see each phase',
        'Click Play to start the animation',
        'Watch the mathematical formulas in the right sidebar'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
        {loading && (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 10 }}>
            <div style={{ width: '48px', height: '48px', border: '4px solid rgba(0,0,0,0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          </div>
        )}
        {currentImage ? (
          <div style={{ padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'var(--color-surface)' }}>
            <img src={currentImage} alt="Aripan Pattern" style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--color-muted)', padding: '48px' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🪷 Click Play to Start</h2>
            <p>Adjust parameters on the left, then click Play to generate the Aripan</p>
          </div>
        )}
      </div>
      {currentImage && (
        <>
          <div style={{ width: '100%', maxWidth: '600px', padding: '12px', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0,0,0,0.1)' }}>
            <div style={{ width: '100%', height: '4px', background: 'rgba(0,0,0,0.1)', borderRadius: '2px', overflow: 'hidden', marginBottom: '8px' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--color-primary)', transition: 'width 0.3s ease' }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--color-muted)' }}>
              <span>Step {currentStep} of {totalSteps}</span>
              <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>Current Phase: {currentPhase.name}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      <GeneratorSection title="Mathematical Approach" icon={<Info size={18} />}>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', marginBottom: '16px' }}>Formulas used for each drawing phase</p>
      </GeneratorSection>

      <GeneratorSection title={`Current Phase: ${currentPhase.name}`} icon={<Info size={18} />}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}>
            {currentPhase.formula}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text)' }}>
            {currentPhase.description}
          </div>
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '8px' }}>Parameters:</h4>
            <ul style={{ listStyle: 'disc', paddingLeft: '20px', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {Object.entries(currentPhase.parameters).map(([key, desc]) => (
                <li key={key}>
                  <code style={{ background: 'rgba(0,0,0,0.05)', padding: '2px 4px', borderRadius: '4px' }}>{key}</code>: {desc}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GeneratorSection>

      <GeneratorSection title="Calculated Values" icon={<Info size={18} />}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {Object.entries(phaseCalculations).map(([key, value]) => (
            <div key={key} style={{ padding: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{key}</div>
              <div style={{ color: 'var(--color-muted)' }}>{String(value)}</div>
            </div>
          ))}
        </div>
      </GeneratorSection>

      <GeneratorSection title="All Phases" icon={<Info size={18} />}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
          {phaseData.map((phase, index) => {
            const phaseProgress = currentStep / totalSteps;
            const isComplete = phaseProgress > phase.endProgress;
            const isCurrent = phase.name === currentPhase.name;
            
            return (
              <div
                key={index}
                style={{
                  padding: '12px',
                  background: isCurrent ? 'rgba(122, 31, 61, 0.1)' : isComplete ? 'rgba(0,0,0,0.05)' : 'transparent',
                  border: isCurrent ? '1px solid var(--color-primary)' : '1px solid rgba(0,0,0,0.1)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>{isComplete ? '✅' : isCurrent ? '🔄' : '⏳'}</span>
                <span style={{ flex: 1 }}>{phase.name}</span>
                <span style={{ color: 'var(--color-muted)', fontSize: '0.75rem' }}>
                  {Math.min(100, Math.floor((phaseProgress / phase.endProgress) * 100))}%
                </span>
              </div>
            );
          })}
        </div>
      </GeneratorSection>

      <ProTipsPanel tips={[
        'Each phase uses specific mathematical formulas',
        'Watch calculated values update in real-time',
        'Progress shows completion of each phase',
        'Use step-by-step mode to understand the process'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Aripan Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
          Sacred Geometry from Bihar & Mithila Traditions
        </p>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={!currentImage && !loading}
        placeholderText="🪷 Click Play to Start. Adjust parameters on the left, then click Play to generate the Aripan"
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

export default AripanKolamPage;
