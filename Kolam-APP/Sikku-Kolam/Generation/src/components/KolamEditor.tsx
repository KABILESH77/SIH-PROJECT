'use client';

import { KolamPattern } from '@/types/kolam';
import { KolamExporter } from '@/utils/kolamExporter';
import { generateKolam1D } from '@/utils/kolamGenerator';
import { CustomGridGenerator } from '@/utils/customGridGenerator';
import { GraphTheoryAnalyzer, GraphAnalysis } from '@/utils/graphTheoryAnalyzer';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KolamDisplay } from './KolamDisplay';
import { KolamAnalysisPanel } from './KolamAnalysisPanel';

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
          const response = await fetch('/api/upload-png', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageData: pngDataUrl, filename: uniqueFilename })
          });
          if (!response.ok) throw new Error('Failed to upload PNG');
          alert('PNG exported successfully!');
          break;
        }
      }
    } catch (error) {
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Aipan-style inline styles
  const styles = {
    header: {
      background: 'linear-gradient(135deg, #6B0F1A, #8B0000)',
      padding: '20px 30px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)'
    },
    headerTitle: {
      fontSize: '1.5rem',
      fontWeight: '600',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      color: '#ffffff'
    },
    headerSubtitle: {
      color: '#b0b0b0',
      margin: '8px 0 0 0',
      fontSize: '0.9rem'
    },
    mainContainer: {
      display: 'grid',
      gridTemplateColumns: '320px 1fr 380px',
      height: 'calc(100vh - 90px)',
      gap: '0'
    },
    sidebar: {
      background: '#1a1a1a',
      padding: '20px',
      overflowY: 'auto' as const,
      borderRight: '1px solid #3d3d3d'
    },
    rightSidebar: {
      background: '#1a1a1a',
      padding: '20px',
      overflowY: 'auto' as const,
      borderLeft: '1px solid #3d3d3d'
    },
    sectionTitle: {
      color: '#DAA520',
      fontSize: '1.2rem',
      marginBottom: '20px',
      paddingBottom: '10px',
      borderBottom: '2px solid #8B0000',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    label: {
      display: 'block',
      fontSize: '0.85rem',
      color: '#b0b0b0',
      marginBottom: '5px',
      fontWeight: '600'
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #3d3d3d',
      background: '#2d2d2d',
      color: '#ffffff',
      borderRadius: '8px',
      fontSize: '0.9rem'
    },
    select: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #3d3d3d',
      background: '#2d2d2d',
      color: '#ffffff',
      borderRadius: '8px',
      fontSize: '0.9rem'
    },
    generateButton: {
      width: '100%',
      padding: '14px 20px',
      background: 'linear-gradient(135deg, #8B0000, #6B0F1A)',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontWeight: '600',
      fontSize: '1rem',
      cursor: 'pointer',
      boxShadow: '0 4px 15px rgba(139, 0, 0, 0.4)'
    },
    canvasArea: {
      background: '#1a1a1a',
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    patternContainer: {
      background: '#2d2d2d',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
      position: 'relative' as const
    },
    exportButton: {
      padding: '8px 16px',
      background: 'linear-gradient(135deg, #DAA520, #B8860B)',
      color: '#1a1a1a',
      border: 'none',
      borderRadius: '6px',
      fontSize: '0.85rem',
      fontWeight: '600',
      cursor: 'pointer'
    },
    checkbox: {
      width: '18px',
      height: '18px',
      accentColor: '#DAA520'
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#1a1a1a', fontFamily: 'Poppins, sans-serif' }}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>
          🎨 Sikku Kolam / Muggulu Pattern Generator
        </h1>
        <p style={styles.headerSubtitle}>
          Fill the form and click Generate. The generated images will appear after processing.
        </p>
      </header>

      {/* Main Content - 3 Column Layout */}
      <div style={styles.mainContainer}>
        {/* LEFT SIDEBAR - Controls */}
        <div style={styles.sidebar}>
          <h2 style={styles.sectionTitle}>
            🎛️ Generation Parameters
          </h2>
          
          <div style={{ display: 'grid', gap: '15px' }}>
            {/* Kolam Type */}
            <div>
              <label style={styles.label}>Kolam Type:</label>
              <select
                value={kolamType}
                onChange={(e) => setKolamType(e.target.value as KolamType)}
                style={styles.select}
              >
                <option value="1d">1D Symmetric</option>
                <option value="custom">Custom Grid (m×n)</option>
              </select>
            </div>

            {/* Grid Rows */}
            <div>
              <label style={styles.label}>Grid Rows (m):</label>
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
                style={styles.input}
              />
            </div>

            {/* Grid Columns */}
            <div>
              <label style={styles.label}>Grid Columns (n):</label>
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
                style={styles.input}
              />
            </div>

            {/* Symmetry */}
            <div>
              <label style={styles.label}>Symmetry:</label>
              <select
                value={symmetry}
                onChange={(e) => setSymmetry(parseInt(e.target.value))}
                style={styles.select}
              >
                <option value="4">4</option>
                <option value="6">6</option>
                <option value="8">8</option>
                <option value="12">12</option>
                <option value="16">16</option>
              </select>
            </div>

            {/* Layers */}
            <div>
              <label style={styles.label}>Layers:</label>
              <select
                value={layers}
                onChange={(e) => setLayers(parseInt(e.target.value))}
                style={styles.select}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            {/* Color Scheme */}
            <div>
              <label style={styles.label}>Color Scheme:</label>
              <select
                value={colorScheme}
                onChange={(e) => setColorScheme(e.target.value as ColorScheme)}
                style={styles.select}
              >
                <option value="traditional">Traditional</option>
                <option value="diwali">Diwali</option>
                <option value="holi">Holi</option>
                <option value="modern">Modern</option>
              </select>
            </div>

            {/* Dot Grid */}
            <div>
              <label style={styles.label}>Dot Grid:</label>
              <select
                value={dotGrid}
                onChange={(e) => setDotGrid(e.target.value as DotGrid)}
                style={styles.select}
              >
                <option value="fibonacci">Fibonacci</option>
                <option value="square">Square</option>
                <option value="triangular">Triangular</option>
                <option value="circular">Circular</option>
              </select>
            </div>

            {/* Dot Count */}
            <div>
              <label style={styles.label}>Dot Count:</label>
              <input
                type="number"
                min="50"
                max="500"
                value={dotCount}
                onChange={(e) => setDotCount(parseInt(e.target.value) || 150)}
                style={styles.input}
              />
            </div>

            {/* Seed */}
            <div>
              <label style={styles.label}>Seed (optional):</label>
              <input
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="numeric seed or leave empty"
                style={styles.input}
              />
            </div>

            {/* Output Filename */}
            <div>
              <label style={styles.label}>Output filename:</label>
              <input
                type="text"
                value={outputFilename}
                onChange={(e) => setOutputFilename(e.target.value)}
                placeholder="my_kolam (no extension)"
                style={styles.input}
              />
            </div>

            {/* DPI */}
            <div>
              <label style={styles.label}>DPI (resolution):</label>
              <input
                type="number"
                min="72"
                max="600"
                value={dpi}
                onChange={(e) => setDpi(parseInt(e.target.value) || 300)}
                style={styles.input}
              />
            </div>

            {/* Quick Preview Checkbox */}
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
                checked={quickPreview}
                onChange={(e) => setQuickPreview(e.target.checked)}
                style={styles.checkbox}
              />
              Quick preview (Faster render)
            </label>

            {/* Generate Button */}
            <button
              onClick={generatePattern}
              disabled={isGenerating}
              style={{
                ...styles.generateButton,
                opacity: isGenerating ? 0.5 : 1,
                cursor: isGenerating ? 'not-allowed' : 'pointer',
                marginTop: '10px'
              }}
            >
              {isGenerating ? '⏳ Generating...' : '🎨 Generate Kolam'}
            </button>
          </div>
        </div>

        {/* CENTER - Canvas Area */}
        <div style={styles.canvasArea}>
          {currentPattern ? (
            <div style={{ width: '100%', maxWidth: '600px' }}>
              <div
                ref={kolamRef}
                style={styles.patternContainer}
                className="kolam-container"
              >
                <KolamDisplay
                  pattern={currentPattern}
                  animate={animationState === 'playing'}
                  animationState={animationState}
                  animationTiming={3000}
                  rotation={rotation}
                  className="kolam-main"
                />
                {/* Export Buttons */}
                <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => exportPattern('svg')}
                    disabled={isExporting}
                    style={{ ...styles.exportButton, opacity: isExporting ? 0.5 : 1 }}
                  >
                    {isExporting ? 'Exporting...' : '📄 SVG'}
                  </button>
                  <button
                    onClick={() => exportPattern('png')}
                    disabled={isExporting}
                    style={{ ...styles.exportButton, opacity: isExporting ? 0.5 : 1 }}
                  >
                    {isExporting ? 'Exporting...' : '🖼️ PNG'}
                  </button>
                </div>
              </div>
              
              {/* Rotation Slider */}
              <div style={{ 
                background: '#2d2d2d', 
                padding: '15px 20px', 
                borderRadius: '8px', 
                marginTop: '15px',
                border: '1px solid #3d3d3d'
              }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#DAA520', marginBottom: '10px' }}>
                  Rotation: <span style={{ fontWeight: '700' }}>{rotation}°</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={rotation}
                  onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                  className="rotation-slider"
                  style={{
                    width: '100%',
                    height: '6px',
                    background: `linear-gradient(to right, #DAA520 0%, #DAA520 ${(rotation / 360) * 100}%, #3d3d3d ${(rotation / 360) * 100}%, #3d3d3d 100%)`,
                    borderRadius: '3px',
                    appearance: 'none',
                    cursor: 'pointer'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#666', marginTop: '5px' }}>
                  <span>0°</span>
                  <span>90°</span>
                  <span>180°</span>
                  <span>270°</span>
                  <span>360°</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '60px 40px', 
              background: '#2d2d2d', 
              borderRadius: '12px',
              border: '1px solid #3d3d3d'
            }}>
              <p style={{ color: '#b0b0b0', fontSize: '1rem' }}>Click Generate to create a kolam pattern</p>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR - Analysis */}
        <div style={styles.rightSidebar}>
          <h2 style={{ ...styles.sectionTitle, marginBottom: '8px' }}>
            📐 Mathematical Analysis
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#b0b0b0', marginBottom: '20px' }}>
            Graph theory analysis of the generated pattern
          </p>
          <KolamAnalysisPanel analysis={analysis} />
        </div>
      </div>
    </div>
  );
};
