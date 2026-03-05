'use client';

import { KolamPattern } from './types/kolam';
import { KolamExporter } from './utils/kolamExporter';
import { generateKolam1D } from './utils/kolamGenerator';
import { CustomGridGenerator } from './utils/customGridGenerator';
import { GraphTheoryAnalyzer, GraphAnalysis } from './utils/graphTheoryAnalyzer';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KolamDisplay } from './KolamDisplay';
import { KolamAnalysisPanel } from './KolamAnalysisPanel';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../components/layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Lightbulb, Info } from 'lucide-react';
import '../styles/generator-layout.css';
import '../styles/canvas-enhancements.css';

type KolamType = '1d' | 'custom';
type DotGrid = 'fibonacci' | 'square' | 'triangular' | 'circular';
type ColorScheme = 'traditional' | 'diwali' | 'holi' | 'modern';

export const KolamEditor: React.FC = () => {
  const [currentPattern, setCurrentPattern] = useState<KolamPattern | null>(null);
  const [analysis, setAnalysis] = useState<GraphAnalysis | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [animationState, setAnimationState] = useState<'stopped' | 'playing' | 'paused'>('stopped');
  const [rotation, setRotation] = useState<number>(0);
  const kolamRef = useRef<HTMLDivElement>(null);

  // Auto-stop animation after completion (3 seconds for step-by-step drawing)
  useEffect(() => {
    if (animationState === 'playing' && currentPattern) {
      const timer = setTimeout(() => {
        setAnimationState('stopped');
      }, 3500); // Animation duration (3s + buffer)
      return () => clearTimeout(timer);
    }
  }, [animationState, currentPattern]);

  // Form parameters
  const [kolamType, setKolamType] = useState<KolamType>('1d');
  const [gridRows, setGridRows] = useState<number>(7);
  const [gridCols, setGridCols] = useState<number>(7);
  const [symmetry, setSymmetry] = useState<number>(8);
  const [layers, setLayers] = useState<number>(5);
  const [colorScheme, setColorScheme] = useState<ColorScheme>('traditional');
  const [dotGrid, setDotGrid] = useState<DotGrid>('fibonacci');
  const [dotCount, setDotCount] = useState<number>(150);
  const [seed, setSeed] = useState<string>('');
  const [outputFilename, setOutputFilename] = useState<string>('my_kolam');
  const [dpi, setDpi] = useState<number>(300);
  const [quickPreview, setQuickPreview] = useState<boolean>(false);
  const [highContrast, setHighContrast] = useState<boolean>(false);

  // Generate kolam pattern
  const generatePattern = useCallback(() => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    try {
      let pattern: KolamPattern;

      if (kolamType === 'custom') {
        // Use custom grid generator with all parameters
        pattern = CustomGridGenerator.generateCustomGrid(
          gridRows,
          gridCols,
          symmetry,
          layers,
          colorScheme,
          dotGrid,
          dotCount
        );
      } else {
        // Use 1D symmetric generator
        const size = Math.max(gridRows, gridCols);
        const validSize = Math.min(Math.max(size, 2), 128);
        pattern = generateKolam1D(validSize);
      }

      setCurrentPattern(pattern);

      // Perform graph theory analysis with error handling
      try {
        const graphAnalysis = GraphTheoryAnalyzer.analyzeKolam(pattern);
        setAnalysis(graphAnalysis);
      } catch (error) {
        console.error('Graph analysis error:', error);
        setAnalysis(null);
      }

      // Auto-start animation after generation (step by step from top)
      setAnimationState('stopped');
      setRotation(0); // Reset rotation on new generation
      setTimeout(() => {
        setAnimationState('playing');
      }, 100);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`Error generating pattern: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  }, [kolamType, gridRows, gridCols, symmetry, layers, colorScheme, dotGrid, dotCount, isGenerating]);

  const exportPattern = async (format: 'svg' | 'png') => {
    if (!currentPattern || !kolamRef.current) return;
    setIsExporting(true);
    try {
      switch (format) {
        case 'svg':
          await KolamExporter.downloadSVG(currentPattern);
          break;
        case 'png': {
          const pngDataUrl = await KolamExporter.exportAsPNG(kolamRef.current, { format: 'png' });
          const uniqueFilename = `${outputFilename || 'kolam'}-${Date.now()}`;
          // Direct download without server API
          const link = document.createElement('a');
          link.href = pngDataUrl;
          link.download = `${uniqueFilename}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          break;
        }
      }
    } catch (error) {
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      {/* Section A - Drawing Tools (UI representation) */}
      <GeneratorSection title="Drawing Tools" icon={<Grid3X3 size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Tool Type</label>
          <select
            value={kolamType}
            onChange={(e) => setKolamType(e.target.value as KolamType)}
            className="generator-select"
          >
            <option value="1d">1D Symmetric</option>
            <option value="custom">Custom Grid (m×n)</option>
          </select>
        </div>
      </GeneratorSection>

      {/* Section B - Color Scheme */}
      <GeneratorSection title="Color Scheme" icon={<Palette size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Color Scheme</label>
          <select
            value={colorScheme}
            onChange={(e) => setColorScheme(e.target.value as ColorScheme)}
            className="generator-select"
          >
            <option value="traditional">Traditional</option>
            <option value="diwali">Diwali</option>
            <option value="holi">Holi</option>
            <option value="modern">Modern</option>
          </select>
        </div>
      </GeneratorSection>

      {/* Section C - Grid / Pattern Settings */}
      <GeneratorSection title="Grid / Pattern Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Grid Rows (m)</label>
          <input
            type="number"
            min="2"
            max="128"
            value={gridRows}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (!isNaN(val) && val >= 2 && val <= 128) {
                setGridRows(val);
              } else if (e.target.value === '') {
                setGridRows(2);
              }
            }}
            onBlur={() => {
              if (gridRows < 2) setGridRows(2);
              if (gridRows > 128) setGridRows(128);
            }}
            className="generator-input"
          />
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Grid Columns (n)</label>
          <input
            type="number"
            min="2"
            max="128"
            value={gridCols}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (!isNaN(val) && val >= 2 && val <= 128) {
                setGridCols(val);
              } else if (e.target.value === '') {
                setGridCols(2);
              }
            }}
            onBlur={() => {
              if (gridCols < 2) setGridCols(2);
              if (gridCols > 128) setGridCols(128);
            }}
            className="generator-input"
          />
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Symmetry</label>
          <select
            value={symmetry}
            onChange={(e) => setSymmetry(parseInt(e.target.value))}
            className="generator-select"
          >
            <option value="4">4</option>
            <option value="6">6</option>
            <option value="8">8</option>
            <option value="12">12</option>
            <option value="16">16</option>
          </select>
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Layers</label>
          <select
            value={layers}
            onChange={(e) => setLayers(parseInt(e.target.value))}
            className="generator-select"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Dot Grid</label>
          <select
            value={dotGrid}
            onChange={(e) => setDotGrid(e.target.value as DotGrid)}
            className="generator-select"
          >
            <option value="fibonacci">Fibonacci</option>
            <option value="square">Square</option>
            <option value="triangular">Triangular</option>
            <option value="circular">Circular</option>
          </select>
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Dot Count</label>
          <input
            type="number"
            min="50"
            max="500"
            value={dotCount}
            onChange={(e) => setDotCount(parseInt(e.target.value) || 150)}
            className="generator-input"
          />
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Seed (optional)</label>
          <input
            type="text"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="numeric seed or leave empty"
            className="generator-input"
          />
        </div>

        <div className="generator-form-group">
          <label className="generator-label">Output filename</label>
          <input
            type="text"
            value={outputFilename}
            onChange={(e) => setOutputFilename(e.target.value)}
            placeholder="my_kolam"
            className="generator-input"
          />
        </div>

        <div className="generator-form-group">
          <label className="generator-label">DPI (resolution)</label>
          <input
            type="number"
            min="72"
            max="600"
            value={dpi}
            onChange={(e) => setDpi(parseInt(e.target.value) || 300)}
            className="generator-input"
          />
        </div>

        <div className="generator-switch-group">
          <label className="generator-switch-label">Quick preview</label>
          <input
            type="checkbox"
            checked={quickPreview}
            onChange={(e) => setQuickPreview(e.target.checked)}
            style={{ cursor: 'pointer' }}
          />
        </div>

        <div className="generator-switch-group">
          <label className="generator-switch-label">🔲 High Contrast Mode</label>
          <input
            type="checkbox"
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
            style={{ cursor: 'pointer' }}
          />
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '-8px', marginBottom: '8px' }}>
          Enhances visibility with bolder strokes and stronger outlines
        </p>

        <button
          onClick={generatePattern}
          disabled={isGenerating}
          className="generator-btn generator-btn-primary"
          style={{ width: '100%', marginTop: '8px' }}
        >
          {isGenerating ? '⏳ Generating...' : '🎨 Generate Kolam'}
        </button>
      </GeneratorSection>

      {/* Section D - Quick Start Panel */}
      <QuickStartPanel tips={[
        'Start with a simple 1D symmetric pattern',
        'Adjust grid size for complexity',
        'Try different color schemes for variety',
        'Use symmetry options for balanced designs'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = currentPattern ? (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
      <div
        ref={kolamRef}
        className="kolam-canvas-wrapper"
        style={{ 
          padding: '32px', 
          borderRadius: 'var(--radius-lg)', 
          border: '1px solid rgba(0,0,0,0.1)', 
          backgroundColor: 'var(--color-surface)',
          position: 'relative'
        }}
      >
        <KolamDisplay
          pattern={currentPattern}
          animate={animationState === 'playing'}
          animationState={animationState}
          animationTiming={3000}
          rotation={rotation}
          className="kolam-main"
          highContrast={highContrast}
          backgroundColor="var(--color-surface)"
        />
      </div>
      
      {/* Export buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => exportPattern('svg')}
          disabled={isExporting}
          className="generator-btn generator-btn-secondary"
        >
          {isExporting ? '...' : '📄 Export SVG'}
        </button>
        <button
          onClick={() => exportPattern('png')}
          disabled={isExporting}
          className="generator-btn generator-btn-secondary"
        >
          {isExporting ? '...' : '🖼️ Export PNG'}
        </button>
      </div>

      {/* Rotation Slider */}
      <div className="generator-slider-group" style={{ width: '100%', maxWidth: '400px' }}>
        <label className="generator-slider-label">
          <span>Rotation</span>
          <span className="generator-slider-value">{rotation}°</span>
        </label>
        <input
          type="range"
          min="0"
          max="360"
          value={rotation}
          onChange={(e) => setRotation(parseInt(e.target.value, 10))}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  ) : null;

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      {/* Section A - Pattern Properties */}
      <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
        {analysis ? (
          <>
            <PatternProperty label="Nodes (dots)" value={analysis.basicProperties.nodes} />
            <PatternProperty label="Edges (connections)" value={analysis.basicProperties.edges} />
            <PatternProperty label="Graph density" value={analysis.basicProperties.graphDensity.toFixed(3)} />
            <PatternProperty label="Connected" value={analysis.basicProperties.connected ? 'Yes' : 'No'} />
            <PatternProperty label="Components" value={analysis.basicProperties.components} />
            <PatternProperty label="Eulerian type" value={analysis.eulerianProperties.type} />
            <PatternProperty label="Single stroke" value={analysis.eulerianProperties.singleStrokePossible ? 'Yes' : 'No'} />
            <PatternProperty label="Average degree" value={analysis.degreeAnalysis.averageDegree.toFixed(2)} />
            <PatternProperty label="Chromatic number" value={analysis.coloring.chromaticNumber} />
            <PatternProperty label="Planar graph" value={analysis.planarity.planarGraph ? 'Yes' : 'No'} />
          </>
        ) : (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.875rem' }}>Generate a kolam to see analysis</p>
        )}
      </GeneratorSection>

      {/* Section B - Pro Tips */}
      <ProTipsPanel tips={[
        'Use higher symmetry values for more balanced patterns',
        'Experiment with different dot grids for unique shapes',
        'Layers add depth and complexity to your kolam',
        'Traditional color schemes work best for classical designs'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Sikku Kolam Pattern Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>Fill the parameters and click Generate to create beautiful kolam patterns</p>
      </div>
      
      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={!currentPattern}
        placeholderText="Start Creating Your Kolam"
        rightSidebar={rightSidebarContent}
      />
    </div>
  );
};
