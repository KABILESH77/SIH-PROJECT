import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Download, RotateCcw, ZoomIn, ZoomOut, Sparkles } from 'lucide-react';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb, Sun, Compass, Star } from 'lucide-react';
import '../../styles/generator-layout.css';

interface RangavalliV1PageProps {
  onPageChange?: (page: string) => void;
  username?: string;
}

// Center symbol options
type CenterSymbol = 'none' | 'swastik' | 'om' | 'lotus' | 'star' | 'dot';

// Pattern mode options
type PatternMode = 'checkered' | 'mandala' | 'diamond' | 'simple';

// Border style options
type BorderStyle = 'simple' | 'double' | 'ornate' | 'none';

// Grid orientation options
type GridOrientation = 'square' | 'diamond';

/**
 * Rangavalli V1 Generator
 * 
 * A traditional Indian floor art pattern generator with extensive customization.
 * Based on traditional Rangavalli/Kolam patterns from South India.
 * 
 * Features:
 * 1. Checkered (alternating) base pattern
 * 2. White diagonal bands forming an X shape with stepped edges
 * 3. Center symbol options: Swastik, Om, Lotus, Star, Dot
 * 4. Multiple pattern modes: Checkered, Mandala, Diamond
 * 5. Customizable borders and colors
 * 6. Cardinal point markers option
 * 
 * The Swastik (卐) is an ancient Hindu symbol representing prosperity, 
 * good fortune, and the cyclical nature of existence. It predates its 
 * misappropriation by thousands of years.
 */

const RangavalliV1Page: React.FC<RangavalliV1PageProps> = ({ onPageChange, username }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Basic pattern settings
  const [gridSize, setGridSize] = useState(35); // Number of cells in each row/column
  const [cellSize, setCellSize] = useState(14); // Size of each cell in pixels
  const [primaryColor, setPrimaryColor] = useState('#d44a3f'); // Red/coral color
  const [backgroundColor, setBackgroundColor] = useState('#f5f0e6'); // Cream/off-white
  const [borderColor, setBorderColor] = useState('#c43a30'); // Darker red for border
  const [diagonalWidth, setDiagonalWidth] = useState(17); // Width of diagonal bands at center
  const [stepFactor, setStepFactor] = useState(1.0); // Step interval factor (1.0 = every 2 cells)
  const [zoom, setZoom] = useState(1);
  
  // Advanced customization settings
  const [centerSymbol, setCenterSymbol] = useState<CenterSymbol>('none');
  const [symbolSize, setSymbolSize] = useState(5); // Size of center symbol in cells
  const [symbolColor, setSymbolColor] = useState('#d44a3f'); // Color of center symbol
  const [patternMode, setPatternMode] = useState<PatternMode>('checkered');
  const [borderStyle, setBorderStyle] = useState<BorderStyle>('simple');
  const [gridOrientation, setGridOrientation] = useState<GridOrientation>('square');
  const [showCardinalPoints, setShowCardinalPoints] = useState(false);
  const [cardinalColor, setCardinalColor] = useState('#c43a30');
  const [concentricRings, setConcentricRings] = useState(4); // For mandala mode
  const [showDiagonals, setShowDiagonals] = useState(true); // Toggle diagonal X bands
  const [showCornerSquares, setShowCornerSquares] = useState(false); // Traditional corner squares
  const [cornerSquareSize, setCornerSquareSize] = useState(7); // Size of corner squares in cells
  
  // Generation state - pattern only shows after clicking generate
  const [isGenerated, setIsGenerated] = useState(false);
  
  // Mathematical analysis state
  const [analysisData, setAnalysisData] = useState<{
    totalCells: number;
    primaryCells: number;
    backgroundCells: number;
    diagonalCells: number;
    symmetryType: string;
    centerCoverage: number;
    patternDensity: number;
    strokeCount: number;
    complexity: number;
    colorRatio: string;
  } | null>(null);

  /**
   * Draw the Swastik symbol at the center
   * The Swastik is drawn as a traditional right-facing Hindu symbol
   * representing prosperity, good fortune, and cosmic order
   */
  const drawSwastik = useCallback((
    ctx: CanvasRenderingContext2D, 
    centerX: number, 
    centerY: number, 
    size: number, 
    color: string
  ) => {
    const armLength = size * 0.4;
    const armWidth = size * 0.12;
    const legLength = size * 0.25;
    
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = armWidth;
    ctx.lineCap = 'square';
    
    // Draw the four arms of the swastik
    ctx.beginPath();
    
    // Horizontal line
    ctx.moveTo(centerX - armLength, centerY);
    ctx.lineTo(centerX + armLength, centerY);
    
    // Vertical line
    ctx.moveTo(centerX, centerY - armLength);
    ctx.lineTo(centerX, centerY + armLength);
    
    ctx.stroke();
    
    // Draw the four bent ends (right-facing swastik)
    ctx.beginPath();
    // Top arm bends right
    ctx.moveTo(centerX, centerY - armLength);
    ctx.lineTo(centerX + legLength, centerY - armLength);
    
    // Right arm bends down
    ctx.moveTo(centerX + armLength, centerY);
    ctx.lineTo(centerX + armLength, centerY + legLength);
    
    // Bottom arm bends left
    ctx.moveTo(centerX, centerY + armLength);
    ctx.lineTo(centerX - legLength, centerY + armLength);
    
    // Left arm bends up
    ctx.moveTo(centerX - armLength, centerY);
    ctx.lineTo(centerX - armLength, centerY - legLength);
    
    ctx.stroke();
  }, []);

  /**
   * Draw Om symbol (ॐ) at the center
   * A stylized geometric representation
   */
  const drawOm = useCallback((
    ctx: CanvasRenderingContext2D, 
    centerX: number, 
    centerY: number, 
    size: number, 
    color: string
  ) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.08;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    const s = size * 0.4;
    
    // Simplified Om symbol using curves
    ctx.beginPath();
    // Main body - "3" like shape
    ctx.arc(centerX - s * 0.3, centerY + s * 0.2, s * 0.4, Math.PI * 0.5, Math.PI * 2.2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(centerX - s * 0.3, centerY - s * 0.3, s * 0.25, Math.PI * 0.8, Math.PI * 2.5);
    ctx.stroke();
    
    // Right curve
    ctx.beginPath();
    ctx.arc(centerX + s * 0.4, centerY, s * 0.5, Math.PI * 1.2, Math.PI * 2.8);
    ctx.stroke();
    
    // Top dot and crescent
    ctx.beginPath();
    ctx.arc(centerX + s * 0.5, centerY - s * 0.7, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(centerX + s * 0.5, centerY - s * 0.45, s * 0.15, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  }, []);

  /**
   * Draw Lotus symbol at the center
   * Represents purity, divine beauty, and spiritual awakening
   */
  const drawLotus = useCallback((
    ctx: CanvasRenderingContext2D, 
    centerX: number, 
    centerY: number, 
    size: number, 
    color: string
  ) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.03;
    
    const petalCount = 8;
    const outerRadius = size * 0.45;
    const innerRadius = size * 0.15;
    
    // Draw petals
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2 - Math.PI / 2;
      const nextAngle = ((i + 0.5) / petalCount) * Math.PI * 2 - Math.PI / 2;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      
      // Control points for petal curve
      const cp1x = centerX + Math.cos(angle - 0.2) * outerRadius * 0.5;
      const cp1y = centerY + Math.sin(angle - 0.2) * outerRadius * 0.5;
      const cp2x = centerX + Math.cos(angle + 0.2) * outerRadius * 0.5;
      const cp2y = centerY + Math.sin(angle + 0.2) * outerRadius * 0.5;
      
      const tipX = centerX + Math.cos(angle) * outerRadius;
      const tipY = centerY + Math.sin(angle) * outerRadius;
      
      ctx.quadraticCurveTo(cp1x, cp1y, tipX, tipY);
      ctx.quadraticCurveTo(cp2x, cp2y, centerX, centerY);
      
      ctx.stroke();
    }
    
    // Center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  /**
   * Draw Star symbol at the center
   * Represents divine light and guidance
   */
  const drawStar = useCallback((
    ctx: CanvasRenderingContext2D, 
    centerX: number, 
    centerY: number, 
    size: number, 
    color: string
  ) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.04;
    
    const points = 8;
    const outerRadius = size * 0.45;
    const innerRadius = size * 0.2;
    
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }, []);

  /**
   * Draw a simple dot at the center
   */
  const drawDot = useCallback((
    ctx: CanvasRenderingContext2D, 
    centerX: number, 
    centerY: number, 
    size: number, 
    color: string
  ) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(centerX, centerY, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  /**
   * Draw cardinal point markers (N, E, S, W dots)
   */
  const drawCardinalPoints = useCallback((
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    totalSize: number,
    color: string
  ) => {
    ctx.fillStyle = color;
    const distance = totalSize * 0.42;
    const dotSize = totalSize * 0.02;
    
    const points = [
      { x: centerX, y: centerY - distance }, // North
      { x: centerX + distance, y: centerY }, // East
      { x: centerX, y: centerY + distance }, // South
      { x: centerX - distance, y: centerY }, // West
    ];
    
    points.forEach(point => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, dotSize, 0, Math.PI * 2);
      ctx.fill();
    });
  }, []);

  /**
   * Generate the pattern matching the selected mode
   */
  const generatePrecisePattern = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const size = gridSize;
    const cell = cellSize * zoom;
    const totalSize = size * cell;
    const offsetX = (width - totalSize) / 2;
    const offsetY = (height - totalSize) / 2;
    const half = (size - 1) / 2;
    
    // Clear canvas with background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Draw borders based on style
    if (borderStyle !== 'none') {
      ctx.strokeStyle = borderColor;
      
      if (borderStyle === 'simple') {
        ctx.lineWidth = 3;
        ctx.strokeRect(offsetX - 4, offsetY - 4, totalSize + 8, totalSize + 8);
      } else if (borderStyle === 'double') {
        ctx.lineWidth = 3;
        ctx.strokeRect(offsetX - 4, offsetY - 4, totalSize + 8, totalSize + 8);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(offsetX + cell * 0.3, offsetY + cell * 0.3, totalSize - cell * 0.6, totalSize - cell * 0.6);
      } else if (borderStyle === 'ornate') {
        // Outer border
        ctx.lineWidth = 4;
        ctx.strokeRect(offsetX - 8, offsetY - 8, totalSize + 16, totalSize + 16);
        // Middle border
        ctx.lineWidth = 2;
        ctx.strokeRect(offsetX - 3, offsetY - 3, totalSize + 6, totalSize + 6);
        // Inner border
        ctx.lineWidth = 1;
        ctx.strokeRect(offsetX + cell * 0.5, offsetY + cell * 0.5, totalSize - cell, totalSize - cell);
        
        // Corner decorations
        const cornerSize = cell * 2;
        ctx.fillStyle = borderColor;
        [
          [offsetX - 8, offsetY - 8],
          [offsetX + totalSize + 8 - cornerSize, offsetY - 8],
          [offsetX - 8, offsetY + totalSize + 8 - cornerSize],
          [offsetX + totalSize + 8 - cornerSize, offsetY + totalSize + 8 - cornerSize]
        ].forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x + cornerSize/2, y + cornerSize/2, cornerSize/3, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    /**
     * Cell color calculation based on pattern mode
     * This creates the traditional Rangavalli pattern with:
     * 1. Corner checkered squares
     * 2. Diagonal X-bands with stepped tapering (staircase effect)
     * 3. Checkered base pattern
     * 
     * The key insight for the stepped diagonal is:
     * - The diagonal band width decreases as we move away from center
     * - Each "step" creates a staircase/zigzag edge pattern
     * - The step occurs every few rows/columns creating triangular notches
     */
    const getCellColor = (row: number, col: number): string => {
      // Normalize coordinates relative to center (0,0 at center)
      const r = row - half;
      const c = col - half;
      
      // Distance from the center (Chebyshev distance)
      const absR = Math.abs(r);
      const absC = Math.abs(c);
      const distFromCenter = Math.max(absR, absC);
      
      // Distance from the two main diagonals (r-c=0 and r+c=0)
      const dist1 = Math.abs(r - c); // Distance from main diagonal (top-left to bottom-right)
      const dist2 = Math.abs(r + c); // Distance from anti-diagonal (top-right to bottom-left)
      
      // Check if cell is in corner squares
      if (showCornerSquares) {
        const cornerOffset = half - cornerSquareSize + 1;
        // Top-left corner
        if (r <= -cornerOffset && c <= -cornerOffset) {
          return (row + col) % 2 === 0 ? primaryColor : backgroundColor;
        }
        // Top-right corner
        if (r <= -cornerOffset && c >= cornerOffset) {
          return (row + col) % 2 === 0 ? primaryColor : backgroundColor;
        }
        // Bottom-left corner
        if (r >= cornerOffset && c <= -cornerOffset) {
          return (row + col) % 2 === 0 ? primaryColor : backgroundColor;
        }
        // Bottom-right corner
        if (r >= cornerOffset && c >= cornerOffset) {
          return (row + col) % 2 === 0 ? primaryColor : backgroundColor;
        }
      }
      
      // Check diagonal bands if enabled - creates the X pattern with stepped tapering
      if (showDiagonals) {
        // The stepped diagonal algorithm:
        // 1. Start with a base width at the center
        // 2. Reduce width in discrete steps as we move outward
        // 3. The step interval controls how often the width reduces
        // 4. Step factor controls how much it reduces each step
        
        const baseBandWidth = diagonalWidth;
        const stepInterval = Math.max(1, Math.round(2 / stepFactor)); // How many cells before each step
        
        // Calculate which "step level" we're at based on distance from center
        const stepLevel = Math.floor(distFromCenter / stepInterval);
        
        // Each step reduces the effective width by 1
        const effectiveWidth = Math.max(0, baseBandWidth - stepLevel);
        
        // Check if this cell is within the diagonal band
        const inDiagonal1 = dist1 < effectiveWidth;
        const inDiagonal2 = dist2 < effectiveWidth;
        
        if (inDiagonal1 || inDiagonal2) {
          return backgroundColor;
        }
      }
      
      // Pattern mode specific coloring
      if (patternMode === 'checkered') {
        return (row + col) % 2 === 0 ? primaryColor : backgroundColor;
      } else if (patternMode === 'mandala') {
        // Concentric rings pattern (circular)
        const euclideanDist = Math.sqrt(r * r + c * c);
        const ringWidth = half / concentricRings;
        const ring = Math.floor(euclideanDist / ringWidth);
        return ring % 2 === 0 ? primaryColor : backgroundColor;
      } else if (patternMode === 'diamond') {
        // Diamond concentric bands pattern (square rotated 45°)
        // Uses Manhattan distance to create diamond-shaped rings
        const manhattanDist = absR + absC;
        const bandWidth = half / concentricRings;
        const band = Math.floor(manhattanDist / bandWidth);
        return band % 2 === 0 ? primaryColor : backgroundColor;
      } else {
        // Simple solid pattern
        return primaryColor;
      }
    };

    // Count cells for mathematical analysis
    let primaryCells = 0;
    let backgroundCells = 0;
    let diagonalCells = 0;

    // Draw each cell and count
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const x = offsetX + col * cell;
        const y = offsetY + row * cell;
        
        const cellColor = getCellColor(row, col);
        ctx.fillStyle = cellColor;
        ctx.fillRect(x, y, cell, cell);
        
        // Count for analysis
        if (cellColor === primaryColor) {
          primaryCells++;
        } else {
          backgroundCells++;
        }
        
        // Check if in diagonal area
        const r = row - half;
        const c = col - half;
        const dist1 = Math.abs(r - c);
        const dist2 = Math.abs(r + c);
        if (showDiagonals && (dist1 < diagonalWidth || dist2 < diagonalWidth)) {
          diagonalCells++;
        }
      }
    }
    
    // Calculate analysis metrics
    const totalCellsCount = size * size;
    const colorRatio = ((primaryCells / totalCellsCount) * 100).toFixed(1);
    const patternDensity = primaryCells / totalCellsCount;
    const complexity = Math.round(
      (showDiagonals ? 20 : 0) + 
      (centerSymbol !== 'none' ? 15 : 0) + 
      (patternMode === 'mandala' ? 25 : patternMode === 'diamond' ? 20 : 10) +
      (borderStyle === 'ornate' ? 15 : borderStyle === 'double' ? 10 : 5) +
      (showCardinalPoints ? 10 : 0) +
      Math.min(25, gridSize / 2)
    );
    
    // Calculate center coverage (area taken by center symbol)
    const centerCoverage = centerSymbol !== 'none' 
      ? Math.PI * Math.pow(symbolSize / 2, 2) / (totalSize * totalSize) 
      : 0;
    
    // Determine symmetry type
    const symmetryType = patternMode === 'mandala' 
      ? 'Radial (∞-fold)' 
      : patternMode === 'diamond' 
        ? '4-fold Diagonal' 
        : '4-fold Rotational';
    
    // Estimate stroke count (borders + cells + symbol strokes)
    const strokeCount = totalCellsCount + 
      (borderStyle !== 'none' ? size * 4 : 0) + 
      (showDiagonals ? size * 2 : 0) + 
      (centerSymbol !== 'none' ? 20 : 0);
    
    // Update analysis data
    setAnalysisData({
      totalCells: totalCellsCount,
      primaryCells,
      backgroundCells,
      diagonalCells,
      symmetryType,
      centerCoverage,
      patternDensity,
      strokeCount,
      complexity,
      colorRatio: `${colorRatio}%`
    });
    
    // Draw cardinal point markers if enabled
    if (showCardinalPoints) {
      drawCardinalPoints(
        ctx,
        offsetX + totalSize / 2,
        offsetY + totalSize / 2,
        totalSize,
        cardinalColor
      );
    }
    
    // Draw center symbol if selected
    const centerX = offsetX + totalSize / 2;
    const centerY = offsetY + totalSize / 2;
    const symSize = symbolSize * cell;
    
    // Clear center area for symbol
    if (centerSymbol !== 'none') {
      ctx.fillStyle = backgroundColor;
      ctx.beginPath();
      ctx.arc(centerX, centerY, symSize * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Draw the selected center symbol
    switch (centerSymbol) {
      case 'swastik':
        drawSwastik(ctx, centerX, centerY, symSize, symbolColor);
        break;
      case 'om':
        drawOm(ctx, centerX, centerY, symSize, symbolColor);
        break;
      case 'lotus':
        drawLotus(ctx, centerX, centerY, symSize, symbolColor);
        break;
      case 'star':
        drawStar(ctx, centerX, centerY, symSize, symbolColor);
        break;
      case 'dot':
        drawDot(ctx, centerX, centerY, symSize, symbolColor);
        break;
    }
  }, [
    gridSize, cellSize, primaryColor, backgroundColor, borderColor, 
    diagonalWidth, stepFactor, zoom, centerSymbol, symbolSize, symbolColor,
    patternMode, borderStyle, showCardinalPoints, cardinalColor, concentricRings,
    showDiagonals, showCornerSquares, cornerSquareSize, drawSwastik, drawOm, drawLotus, drawStar, drawDot, drawCardinalPoints
  ]);

  // Draw empty canvas with placeholder
  const drawEmptyCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear with light background
    ctx.fillStyle = '#f8f5f0';
    ctx.fillRect(0, 0, width, height);
    
    // Draw decorative border
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    
    // Inner decorative border
    ctx.strokeStyle = '#e8d5c4';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, width - 40, height - 40);
    
    // Draw placeholder text
    ctx.fillStyle = '#8b7355';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Rangavalli Pattern', width / 2, height / 2 - 40);
    
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#a08060';
    ctx.fillText('Configure your pattern settings', width / 2, height / 2);
    ctx.fillText('and click "Generate Pattern"', width / 2, height / 2 + 25);
    
    // Draw small decorative kolam dots
    ctx.fillStyle = '#d4a574';
    const dotPositions = [
      [width/2, height/2 + 70],
      [width/2 - 30, height/2 + 70],
      [width/2 + 30, height/2 + 70],
    ];
    dotPositions.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }, []);

  // Main draw function
  const drawPattern = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    generatePrecisePattern(ctx, canvas.width, canvas.height);
    setIsGenerated(true);
  }, [generatePrecisePattern]);

  // Initialize canvas size (don't auto-draw pattern)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resizeCanvas = () => {
      const size = Math.min(600, window.innerWidth - 100);
      canvas.width = size;
      canvas.height = size;
      // Only redraw if already generated, otherwise show placeholder
      if (isGenerated) {
        drawPattern();
      } else {
        drawEmptyCanvas();
      }
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [drawPattern, drawEmptyCanvas, isGenerated]);

  // Download handler
  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = `rangavalli-v1-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  // Reset to defaults
  const handleReset = useCallback(() => {
    setGridSize(35);
    setCellSize(14);
    setPrimaryColor('#d44a3f');
    setBackgroundColor('#f5f0e6');
    setBorderColor('#c43a30');
    setDiagonalWidth(17);
    setStepFactor(1.0);
    setZoom(1);
    setCenterSymbol('none');
    setSymbolSize(5);
    setSymbolColor('#d44a3f');
    setPatternMode('checkered');
    setBorderStyle('simple');
    setGridOrientation('square');
    setShowCardinalPoints(false);
    setCardinalColor('#c43a30');
    setConcentricRings(4);
    setShowDiagonals(true);
    setShowCornerSquares(false);
    setCornerSquareSize(7);
    // Reset generation state to show empty canvas
    setIsGenerated(false);
    setAnalysisData(null);
    // Redraw empty canvas
    drawEmptyCanvas();
  }, [drawEmptyCanvas]);

  // Zoom handlers
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev + 0.1, 2));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev - 0.1, 0.5));
  }, []);

  // Color presets - Traditional Indian colors
  const colorPresets = [
    { name: 'Traditional Red (Kumkum)', primary: '#d44a3f', bg: '#f5f0e6', border: '#c43a30' },
    { name: 'Terracotta', primary: '#c45c3e', bg: '#faf6f0', border: '#a84830' },
    { name: 'Deep Maroon (Sindoor)', primary: '#8b2332', bg: '#f8f4ef', border: '#6b1a26' },
    { name: 'Turmeric Yellow', primary: '#d4a43f', bg: '#fdf5e6', border: '#b8862b' },
    { name: 'Saffron Orange', primary: '#ff6f00', bg: '#fff8e1', border: '#e65100' },
    { name: 'Peacock Blue', primary: '#00838f', bg: '#e0f7fa', border: '#006064' },
    { name: 'Temple Gold', primary: '#bf8c40', bg: '#faf6e6', border: '#9a6b20' },
    { name: 'Mango Green', primary: '#558b2f', bg: '#f1f8e9', border: '#33691e' },
  ];

  // Center symbol options
  const symbolOptions: { value: CenterSymbol; label: string; description: string }[] = [
    { value: 'none', label: 'None', description: 'No center symbol' },
    { value: 'swastik', label: 'Swastik (卐)', description: 'Sacred Hindu symbol of prosperity' },
    { value: 'om', label: 'Om (ॐ)', description: 'Sacred syllable representing Brahman' },
    { value: 'lotus', label: 'Lotus', description: 'Symbol of purity and spiritual awakening' },
    { value: 'star', label: 'Star', description: '8-pointed star of divine light' },
    { value: 'dot', label: 'Bindu', description: 'Central point representing origin' },
  ];

  // Pattern mode options
  const patternModeOptions: { value: PatternMode; label: string; description: string }[] = [
    { value: 'checkered', label: 'Checkered', description: 'Traditional alternating squares' },
    { value: 'mandala', label: 'Mandala', description: 'Concentric circular rings' },
    { value: 'diamond', label: 'Diamond', description: 'Diamond-shaped concentric bands' },
    { value: 'simple', label: 'Solid', description: 'Solid color background' },
  ];

  // Left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Pattern Settings" icon={<Grid3X3 size={18} />}>
        <div className="slider-group">
          <label className="slider-label">
            Grid Size: {gridSize}x{gridSize}
          </label>
          <input
            type="range"
            min={15}
            max={55}
            step={2}
            value={gridSize}
            onChange={(e) => setGridSize(Number(e.target.value))}
            className="slider-input"
          />
        </div>
        
        <div className="slider-group">
          <label className="slider-label">Cell Size (px)</label>
          <input
            type="number"
            min={8}
            max={24}
            step={1}
            value={cellSize}
            onChange={(e) => setCellSize(Math.max(8, Math.min(24, Number(e.target.value))))}
            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
          />
        </div>
        
        <div className="slider-group">
          <label className="slider-label">Pattern Mode</label>
          <select
            value={patternMode}
            onChange={(e) => setPatternMode(e.target.value as PatternMode)}
            className="select-input"
            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            {patternModeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        
        {patternMode === 'mandala' && (
          <div className="slider-group">
            <label className="slider-label">
              Concentric Rings: {concentricRings}
            </label>
            <input
              type="range"
              min={2}
              max={10}
              step={1}
              value={concentricRings}
              onChange={(e) => setConcentricRings(Number(e.target.value))}
              className="slider-input"
            />
          </div>
        )}
        
        <div className="checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <input
            type="checkbox"
            id="showDiagonals"
            checked={showDiagonals}
            onChange={(e) => setShowDiagonals(e.target.checked)}
          />
          <label htmlFor="showDiagonals" style={{ fontSize: '13px' }}>Show Diagonal X Bands</label>
        </div>
        
        {showDiagonals && (
          <>
            <div className="slider-group">
              <label className="slider-label">Diagonal Width</label>
              <input
                type="number"
                min={3}
                max={25}
                step={1}
                value={diagonalWidth}
                onChange={(e) => setDiagonalWidth(Math.max(3, Math.min(25, Number(e.target.value))))}
                style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
            </div>
            
            <div className="slider-group">
              <label className="slider-label">Step Interval</label>
              <input
                type="number"
                min={0.5}
                max={2.0}
                step={0.1}
                value={stepFactor}
                onChange={(e) => setStepFactor(Math.max(0.5, Math.min(2.0, Number(e.target.value))))}
                style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
              <p style={{ fontSize: '10px', color: '#888', marginTop: '4px' }}>
                Higher = wider steps, Lower = tighter steps
              </p>
            </div>
          </>
        )}
        
        <div className="checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <input
            type="checkbox"
            id="showCornerSquares"
            checked={showCornerSquares}
            onChange={(e) => setShowCornerSquares(e.target.checked)}
          />
          <label htmlFor="showCornerSquares" style={{ fontSize: '13px' }}>Show Corner Squares</label>
        </div>
        
        {showCornerSquares && (
          <div className="slider-group">
            <label className="slider-label">Corner Square Size</label>
            <input
              type="number"
              min={3}
              max={12}
              step={1}
              value={cornerSquareSize}
              onChange={(e) => setCornerSquareSize(Math.max(3, Math.min(12, Number(e.target.value))))}
              style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
          </div>
        )}
      </GeneratorSection>
      
      <GeneratorSection title="Center Symbol" icon={<Sun size={18} />}>
        <div className="slider-group">
          <label className="slider-label">Symbol Type</label>
          <select
            value={centerSymbol}
            onChange={(e) => setCenterSymbol(e.target.value as CenterSymbol)}
            className="select-input"
            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            {symbolOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          {centerSymbol !== 'none' && (
            <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
              {symbolOptions.find(s => s.value === centerSymbol)?.description}
            </p>
          )}
        </div>
        
        {centerSymbol !== 'none' && (
          <>
            <div className="slider-group">
              <label className="slider-label">
                Symbol Size: {symbolSize}
              </label>
              <input
                type="range"
                min={3}
                max={12}
                step={1}
                value={symbolSize}
                onChange={(e) => setSymbolSize(Number(e.target.value))}
                className="slider-input"
              />
            </div>
            
            <div className="color-picker-group">
              <label className="color-label">Symbol Color</label>
              <div className="color-input-row">
                <input
                  type="color"
                  value={symbolColor}
                  onChange={(e) => setSymbolColor(e.target.value)}
                  className="color-picker"
                />
                <input
                  type="text"
                  value={symbolColor}
                  onChange={(e) => setSymbolColor(e.target.value)}
                  className="color-text"
                />
              </div>
            </div>
          </>
        )}
      </GeneratorSection>
      
      <GeneratorSection title="Border & Cardinals" icon={<Compass size={18} />}>
        <div className="slider-group">
          <label className="slider-label">Border Style</label>
          <select
            value={borderStyle}
            onChange={(e) => setBorderStyle(e.target.value as BorderStyle)}
            className="select-input"
            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="none">None</option>
            <option value="simple">Simple</option>
            <option value="double">Double</option>
            <option value="ornate">Ornate</option>
          </select>
        </div>
        
        <div className="checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <input
            type="checkbox"
            id="cardinalPoints"
            checked={showCardinalPoints}
            onChange={(e) => setShowCardinalPoints(e.target.checked)}
          />
          <label htmlFor="cardinalPoints" style={{ fontSize: '13px' }}>Show Cardinal Point Markers</label>
        </div>
        
        {showCardinalPoints && (
          <div className="color-picker-group" style={{ marginTop: '8px' }}>
            <label className="color-label">Cardinal Color</label>
            <div className="color-input-row">
              <input
                type="color"
                value={cardinalColor}
                onChange={(e) => setCardinalColor(e.target.value)}
                className="color-picker"
              />
            </div>
          </div>
        )}
      </GeneratorSection>
      
      <GeneratorSection title="Color Scheme" icon={<Palette size={18} />}>
        <div className="color-picker-group">
          <label className="color-label">Primary Color</label>
          <div className="color-input-row">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="color-picker"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="color-text"
            />
          </div>
        </div>
        
        <div className="color-picker-group">
          <label className="color-label">Background Color</label>
          <div className="color-input-row">
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="color-picker"
            />
            <input
              type="text"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="color-text"
            />
          </div>
        </div>
        
        <div className="color-picker-group">
          <label className="color-label">Border Color</label>
          <div className="color-input-row">
            <input
              type="color"
              value={borderColor}
              onChange={(e) => setBorderColor(e.target.value)}
              className="color-picker"
            />
            <input
              type="text"
              value={borderColor}
              onChange={(e) => setBorderColor(e.target.value)}
              className="color-text"
            />
          </div>
        </div>
        
        <div className="preset-colors" style={{ marginTop: '8px' }}>
          <span className="preset-label">Traditional Presets:</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
            {colorPresets.map((preset, index) => (
              <button
                key={index}
                className="preset-btn"
                style={{ 
                  backgroundColor: preset.primary, 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '4px',
                  border: '2px solid #fff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setPrimaryColor(preset.primary);
                  setBackgroundColor(preset.bg);
                  setBorderColor(preset.border);
                  setSymbolColor(preset.primary);
                  setCardinalColor(preset.border);
                }}
                title={preset.name}
              />
            ))}
          </div>
        </div>
      </GeneratorSection>
      
      <QuickStartPanel
        tips={[
          "Select 'Swastik' symbol for traditional auspicious design",
          "Try 'Mandala' mode for concentric ring patterns",
          "Adjust 'Step Factor' to control wing shapes",
          "Enable cardinal points for directional markers",
          "Use traditional color presets for authentic look"
        ]}
      />
    </>
  );
  
  // Canvas content
  const canvasContent = (
    <div className="rangavalli-v1-canvas">
      <div className="canvas-toolbar">
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomOut}
          className="toolbar-btn"
        >
          <ZoomOut size={16} />
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomIn}
          className="toolbar-btn"
        >
          <ZoomIn size={16} />
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="toolbar-btn"
        >
          <RotateCcw size={16} />
          Reset
        </Button>
        
        <Button
          variant="primary"
          size="sm"
          onClick={drawPattern}
          className="toolbar-btn generate-btn"
          style={{ backgroundColor: '#d4a574', borderColor: '#c49464' }}
        >
          <Sparkles size={16} />
          {isGenerated ? 'Regenerate' : 'Generate Pattern'}
        </Button>
        
        <div className="toolbar-spacer" />
        
        <Button variant="outline" size="sm" onClick={handleDownload} className="toolbar-btn" disabled={!isGenerated}>
          <Download size={16} /> PNG
        </Button>
      </div>
      
      <div className="canvas-container" style={{ backgroundColor, padding: '20px', borderRadius: '12px' }}>
        <canvas
          ref={canvasRef}
          style={{ display: 'block', margin: '0 auto', borderRadius: '8px' }}
        />
      </div>
      
      <div className="canvas-info">
        <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
        <span>Size: {gridSize}x{gridSize}</span>
        <span>Mode: {patternMode.charAt(0).toUpperCase() + patternMode.slice(1)}</span>
        <span>Symbol: {centerSymbol === 'none' ? 'None' : centerSymbol.charAt(0).toUpperCase() + centerSymbol.slice(1)}</span>
      </div>
    </div>
  );
  
  // Right sidebar content
  const rightSidebarContent = (
    <>
      {/* Mathematical Analysis - only shown after generation */}
      {isGenerated && analysisData && (
        <GeneratorSection title="Mathematical Analysis" icon={<Sparkles size={18} />}>
          <div className="analysis-section">
            <h4 style={{ color: '#d4a574', marginBottom: '10px', fontSize: '13px' }}>Cell Distribution</h4>
            <PatternProperty label="Total Cells" value={analysisData.totalCells.toLocaleString()} />
            <PatternProperty label="Primary Color Cells" value={analysisData.primaryCells.toLocaleString()} />
            <PatternProperty label="Background Cells" value={analysisData.backgroundCells.toLocaleString()} />
            {analysisData.diagonalCells > 0 && (
              <PatternProperty label="Diagonal Cells" value={analysisData.diagonalCells.toLocaleString()} />
            )}
            
            <h4 style={{ color: '#d4a574', marginTop: '15px', marginBottom: '10px', fontSize: '13px' }}>Pattern Metrics</h4>
            <PatternProperty label="Pattern Density" value={`${(analysisData.patternDensity * 100).toFixed(1)}%`} />
            <PatternProperty label="Symmetry Type" value={analysisData.symmetryType} />
            {analysisData.centerCoverage > 0 && (
              <PatternProperty label="Center Coverage" value={`${(analysisData.centerCoverage * 100).toFixed(1)}%`} />
            )}
            <PatternProperty label="Total Strokes" value={analysisData.strokeCount.toLocaleString()} />
            
            <h4 style={{ color: '#d4a574', marginTop: '15px', marginBottom: '10px', fontSize: '13px' }}>Formulas Applied</h4>
            <div className="formula-section">
              {patternMode === 'checkered' && (
                <>
                  <p className="formula-desc"><code>(row + col) mod 2</code></p>
                  <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Alternating cell coloring</p>
                </>
              )}
              {patternMode === 'mandala' && (
                <>
                  <p className="formula-desc"><code>√(r² + c²) / ringWidth</code></p>
                  <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Euclidean distance from center</p>
                </>
              )}
              {patternMode === 'diamond' && (
                <>
                  <p className="formula-desc"><code>(|r| + |c|) / bandWidth</code></p>
                  <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Manhattan distance bands</p>
                </>
              )}
              {patternMode === 'simple' && (
                <>
                  <p className="formula-desc"><code>uniform fill</code></p>
                  <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Solid background with symbol</p>
                </>
              )}
            </div>
            
            {showDiagonals && (
              <div className="formula-section" style={{ marginTop: '10px' }}>
                <p className="formula-desc"><code>|r-c| ≤ w ∨ |r+c| ≤ w</code></p>
                <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Diagonal X-band with stepped tapering</p>
              </div>
            )}
          </div>
        </GeneratorSection>
      )}
      
      {/* Placeholder when not generated */}
      {!isGenerated && (
        <GeneratorSection title="Mathematical Analysis" icon={<Sparkles size={18} />}>
          <div style={{ 
            padding: '20px', 
            textAlign: 'center', 
            color: '#888',
            backgroundColor: '#f8f5f0',
            borderRadius: '8px',
            border: '1px dashed #d4a574'
          }}>
            <Grid3X3 size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
            <p style={{ fontSize: '13px', marginBottom: '8px' }}>No pattern generated yet</p>
            <p style={{ fontSize: '11px', color: '#aaa' }}>
              Configure your settings and click<br />
              "Generate Pattern" to see analysis
            </p>
          </div>
        </GeneratorSection>
      )}
      
      <GeneratorSection title="Symbol Meanings" icon={<Sun size={18} />}>
        <div className="info-content" style={{ fontSize: '12px', lineHeight: '1.5' }}>
          <p><strong>🕉️ Swastik (卐)</strong> - Ancient Hindu symbol meaning "well-being". Represents the sun, prosperity, good fortune, and the eternal cycle of existence. Used in Hindu, Buddhist, and Jain traditions for thousands of years.</p>
          <p style={{ marginTop: '8px' }}><strong>ॐ Om</strong> - Sacred syllable representing Brahman (ultimate reality). The sound of the universe.</p>
          <p style={{ marginTop: '8px' }}><strong>🪷 Lotus</strong> - Symbol of purity, enlightenment, and spiritual awakening. Represents divine beauty.</p>
          <p style={{ marginTop: '8px' }}><strong>✦ Star</strong> - Eight-pointed star representing divine light, guidance, and cosmic energy.</p>
          <p style={{ marginTop: '8px' }}><strong>• Bindu</strong> - The central point, representing the origin and focus of spiritual energy.</p>
        </div>
      </GeneratorSection>
      
      <GeneratorSection title="Pattern Modes" icon={<Grid3X3 size={18} />}>
        <div className="formula-section">
          <h4>Checkered</h4>
          <p className="formula-desc">Traditional: (row + col) mod 2</p>
        </div>
        
        <div className="formula-section">
          <h4>Mandala</h4>
          <p className="formula-desc">Circular rings: √(r² + c²) / ringWidth</p>
        </div>
        
        <div className="formula-section">
          <h4>Diamond</h4>
          <p className="formula-desc">Diamond bands: (|r| + |c|) / bandWidth</p>
        </div>
        
        {showDiagonals && (
          <div className="formula-section">
            <h4>Diagonal X Bands</h4>
            <p className="formula-desc">Distance: |r-c| and |r+c| with stepped tapering</p>
          </div>
        )}
      </GeneratorSection>
      
      <GeneratorSection title="About Rangavalli" icon={<Info size={18} />}>
        <div className="info-content">
          <p>
            <strong>Rangavalli</strong> (Sanskrit: रंगवल्लि, meaning "row/line of colors") is a 
            traditional Indian floor art form. Known as <em>Kolam</em> in Tamil Nadu, 
            <em>Muggu</em> in Andhra Pradesh, and <em>Alpona</em> in Bengal.
          </p>
          <p style={{ marginTop: '8px' }}>
            These patterns are drawn at thresholds to welcome Lakshmi (goddess of prosperity), 
            invite positive energy, and provide food for ants (using rice flour).
          </p>
          <p style={{ marginTop: '8px' }}>
            <strong>Traditional elements:</strong> Geometric patterns, dots (pulli), lines (kambi), 
            symbols like swastik, lotus, fish, and peacock motifs.
          </p>
        </div>
      </GeneratorSection>
      
      {/* Pattern Properties moved to bottom */}
      <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
        <PatternProperty label="Grid Dimensions" value={`${gridSize} × ${gridSize}`} />
        <PatternProperty label="Total Cells" value={gridSize * gridSize} />
        <PatternProperty label="Pattern Mode" value={patternMode.charAt(0).toUpperCase() + patternMode.slice(1)} />
        <PatternProperty label="Center Symbol" value={centerSymbol === 'none' ? 'None' : symbolOptions.find(s => s.value === centerSymbol)?.label || ''} />
        <PatternProperty label="Border Style" value={borderStyle.charAt(0).toUpperCase() + borderStyle.slice(1)} />
        <PatternProperty label="Diagonals" value={showDiagonals ? 'Enabled' : 'Disabled'} />
        <PatternProperty label="Corner Squares" value={showCornerSquares ? `${cornerSquareSize}×${cornerSquareSize}` : 'Disabled'} />
        <PatternProperty label="Symmetry" value="4-fold Rotational" />
      </GeneratorSection>
      
      <ProTipsPanel
        tips={[
          "Use Swastik at center for traditional auspicious kolam",
          "Mandala mode creates meditative circular patterns",
          "Cardinal points mark the four directions (N, E, S, W)",
          "Ornate border adds traditional decorative corners",
          "Traditional red (Kumkum) is most auspicious",
          "Odd grid sizes ensure perfect center alignment",
          "Combine multiple features for complex designs"
        ]}
      />
    </>
  );
  
  return (
    <GeneratorLayout
      leftSidebar={leftSidebarContent}
      canvas={canvasContent}
      rightSidebar={rightSidebarContent}
      className="rangavalli-v1-page"
    />
  );
};

export default RangavalliV1Page;
