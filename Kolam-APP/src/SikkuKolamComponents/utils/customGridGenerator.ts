/**
 * Custom Grid Kolam Generator
 * Generates symmetric kolam patterns on custom m x n grids
 */

import { KolamPattern } from '../types/kolam';
import { KolamGenerator } from './kolamGenerator';
import { ColorScheme, getColorForLayer, COLOR_SCHEMES } from './colorSchemes';
import { KOLAM_CURVE_PATTERNS } from '../data/kolamPatterns';
import { CurvePoint, Dot, Line } from '../types/kolam';

export class CustomGridGenerator {
  private static readonly CELL_SPACING = 60;
  
  // Symmetry transformation arrays (from KolamGenerator)
  private static readonly h_inv = [1, 2, 5, 4, 3, 9, 8, 7, 6, 10, 11, 12, 15, 14, 13, 16];
  private static readonly v_inv = [1, 4, 3, 2, 5, 7, 6, 9, 8, 10, 11, 14, 13, 12, 15, 16];

  /**
   * Generate symmetric kolam on custom m x n grid
   */
  public static generateCustomGrid(
    rows: number,
    cols: number,
    symmetry: number = 8,
    layers: number = 5,
    colorScheme: ColorScheme = 'traditional',
    dotGrid: any = 'fibonacci',
    dotCount: number = 150
  ): KolamPattern {
    // Generate a symmetric base pattern using 1D algorithm
    const baseSize = Math.max(rows, cols);
    const validSize = Math.min(Math.max(baseSize, 2), 128);
    
    // Generate symmetric matrix using 1D algorithm (already symmetric)
    const symmetricMatrix = (KolamGenerator as any).proposeKolam1D(validSize);
    
    // Create symmetric pattern for custom grid dimensions
    const symmetricPattern = this.createSymmetricGridPattern(
      symmetricMatrix,
      rows,
      cols
    );

    // Draw kolam with colors
    return this.drawKolamFromMatrix(
      symmetricPattern,
      rows,
      cols,
      colorScheme,
      layers
    );
  }

  /**
   * Create symmetric grid pattern preserving symmetry from base matrix
   */
  private static createSymmetricGridPattern(
    baseMatrix: number[][],
    rows: number,
    cols: number
  ): number[][] {
    const baseRows = baseMatrix.length;
    const baseCols = baseMatrix[0]?.length || 0;
    
    // Calculate center points
    const centerRow = (rows - 1) / 2;
    const centerCol = (cols - 1) / 2;
    const baseCenterRow = (baseRows - 1) / 2;
    const baseCenterCol = (baseCols - 1) / 2;

    // Create target matrix
    const targetMatrix: number[][] = Array(rows)
      .fill(null)
      .map(() => Array(cols).fill(0));

    // Fill matrix preserving symmetry
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        // Calculate relative position from center
        const relI = i - centerRow;
        const relJ = j - centerCol;
        
        // Map to base matrix position (absolute values for symmetry)
        const absI = Math.abs(relI);
        const absJ = Math.abs(relJ);
        
        // Map to base matrix coordinates
        const baseI = Math.min(
          Math.floor((absI / (rows / 2)) * baseCenterRow),
          baseRows - 1
        );
        const baseJ = Math.min(
          Math.floor((absJ / (cols / 2)) * baseCenterCol),
          baseCols - 1
        );
        
        if (baseI >= 0 && baseI < baseRows && baseJ >= 0 && baseJ < baseCols) {
          let patternId = baseMatrix[baseI][baseJ];
          
          // Apply symmetry transformations based on quadrant
          // Top-right quadrant (relI <= 0, relJ >= 0): no transformation - original
          // Top-left quadrant (relI <= 0, relJ < 0): apply horizontal inverse
          // Bottom-right quadrant (relI > 0, relJ >= 0): apply vertical inverse
          // Bottom-left quadrant (relI > 0, relJ < 0): apply both transformations
          
          if (relJ < 0 && relI <= 0) {
            // Top-left: horizontal reflection
            patternId = this.h_inv[patternId - 1];
          } else if (relI > 0 && relJ >= 0) {
            // Bottom-right: vertical reflection
            patternId = this.v_inv[patternId - 1];
          } else if (relI > 0 && relJ < 0) {
            // Bottom-left: both reflections (h_inv then v_inv)
            patternId = this.h_inv[patternId - 1];
            patternId = this.v_inv[patternId - 1];
          }
          // Top-right: no transformation (patternId stays as is)
          
          targetMatrix[i][j] = patternId;
        }
      }
    }

    return targetMatrix;
  }

  /**
   * Draw kolam from symmetric matrix with colors
   */
  private static drawKolamFromMatrix(
    matrix: number[][],
    rows: number,
    cols: number,
    colorScheme: ColorScheme,
    layers: number
  ): KolamPattern {
    const dots: Dot[] = [];
    const curves: Line[] = [];
    const palette = COLOR_SCHEMES[colorScheme];

    // Flip matrix vertically (as per original algorithm)
    const flippedM: number[][] = [];
    for (let i = rows - 1; i >= 0; i--) {
      flippedM[rows - 1 - i] = [...matrix[i]];
    }

    // Generate dots and curves with symmetric colors
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (flippedM[i][j] > 0) {
          // Calculate layer for color
          const centerRow = rows / 2;
          const centerCol = cols / 2;
          const distFromCenter = Math.sqrt(
            Math.pow(i - centerRow, 2) + Math.pow(j - centerCol, 2)
          );
          const maxDist = Math.sqrt(
            Math.pow(rows / 2, 2) + Math.pow(cols / 2, 2)
          );
          const normalizedDist = maxDist > 0 ? distFromCenter / maxDist : 0;
          const layerIndex = Math.floor(normalizedDist * layers);
          const curveColor = getColorForLayer(colorScheme, layerIndex, layers);

          // Add dot
          dots.push({
            id: `dot-${i}-${j}`,
            center: {
              x: (j + 1) * this.CELL_SPACING,
              y: (i + 1) * this.CELL_SPACING
            },
            radius: 3,
            color: palette.dotColor,
            filled: true
          });

          // Add curve pattern
          const patternIndex = flippedM[i][j] - 1;
          if (patternIndex >= 0 && patternIndex < KOLAM_CURVE_PATTERNS.length) {
            const pattern = KOLAM_CURVE_PATTERNS[patternIndex];

            const curvePoints: CurvePoint[] = pattern.points.map(point => ({
              x: ((j + 1) + point.x) * this.CELL_SPACING,
              y: ((i + 1) + point.y) * this.CELL_SPACING,
              controlX: point.controlX !== undefined
                ? ((j + 1) + point.controlX) * this.CELL_SPACING
                : undefined,
              controlY: point.controlY !== undefined
                ? ((i + 1) + point.controlY) * this.CELL_SPACING
                : undefined
            }));

            curves.push({
              id: `curve-${i}-${j}`,
              start: curvePoints[0],
              end: curvePoints[curvePoints.length - 1],
              curvePoints: curvePoints,
              strokeWidth: 2,
              color: curveColor
            });
          }
        }
      }
    }

    const grid = {
      size: Math.max(rows, cols),
      cells: Array(rows).fill(null).map((_, i) =>
        Array(cols).fill(null).map((_, j) => ({
          row: i,
          col: j,
          patternId: flippedM[i][j],
          dotCenter: {
            x: (j + 1) * this.CELL_SPACING,
            y: (i + 1) * this.CELL_SPACING
          }
        }))
      ),
      cellSpacing: this.CELL_SPACING
    };

    return {
      id: `kolam-custom-${rows}x${cols}`,
      name: `Custom Kolam ${rows}×${cols}`,
      grid,
      curves,
      dots,
      symmetryType: 'symmetric',
      dimensions: {
        width: (cols + 1) * this.CELL_SPACING,
        height: (rows + 1) * this.CELL_SPACING
      },
      created: new Date(),
      modified: new Date()
    };
  }
}
