/**
 * Dot Grid Patterns for Kolam Generation
 */

export type DotGridType = 'fibonacci' | 'square' | 'triangular' | 'circular';

export interface DotPosition {
  x: number;
  y: number;
  row: number;
  col: number;
}

export class DotGridPatterns {
  /**
   * Generate dot positions based on grid type
   */
  public static generateDotGrid(
    type: DotGridType,
    rows: number,
    cols: number,
    dotCount: number,
    cellSpacing: number = 60
  ): DotPosition[] {
    switch (type) {
      case 'fibonacci':
        return this.generateFibonacciGrid(rows, cols, dotCount, cellSpacing);
      case 'square':
        return this.generateSquareGrid(rows, cols, dotCount, cellSpacing);
      case 'triangular':
        return this.generateTriangularGrid(rows, cols, dotCount, cellSpacing);
      case 'circular':
        return this.generateCircularGrid(rows, cols, dotCount, cellSpacing);
      default:
        return this.generateSquareGrid(rows, cols, dotCount, cellSpacing);
    }
  }

  /**
   * Fibonacci/Golden Spiral Grid
   */
  private static generateFibonacciGrid(
    rows: number,
    cols: number,
    dotCount: number,
    cellSpacing: number
  ): DotPosition[] {
    const dots: DotPosition[] = [];
    const centerX = (cols * cellSpacing) / 2;
    const centerY = (rows * cellSpacing) / 2;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // Golden angle in radians

    for (let i = 0; i < dotCount; i++) {
      const angle = i * goldenAngle;
      const radius = Math.sqrt(i / dotCount) * Math.min(rows, cols) * cellSpacing * 0.4;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      // Snap to grid
      const col = Math.round(x / cellSpacing);
      const row = Math.round(y / cellSpacing);
      
      if (row >= 0 && row < rows && col >= 0 && col < cols) {
        dots.push({ x: col * cellSpacing, y: row * cellSpacing, row, col });
      }
    }
    return dots;
  }

  /**
   * Square Grid (regular grid)
   */
  private static generateSquareGrid(
    rows: number,
    cols: number,
    dotCount: number,
    cellSpacing: number
  ): DotPosition[] {
    const dots: DotPosition[] = [];
    const totalCells = rows * cols;
    const step = Math.max(1, Math.floor(totalCells / dotCount));

    let count = 0;
    for (let i = 0; i < rows && count < dotCount; i++) {
      for (let j = 0; j < cols && count < dotCount; j++) {
        if ((i * cols + j) % step === 0) {
          dots.push({
            x: (j + 1) * cellSpacing,
            y: (i + 1) * cellSpacing,
            row: i,
            col: j
          });
          count++;
        }
      }
    }
    return dots;
  }

  /**
   * Triangular/Hexagonal Grid
   */
  private static generateTriangularGrid(
    rows: number,
    cols: number,
    dotCount: number,
    cellSpacing: number
  ): DotPosition[] {
    const dots: DotPosition[] = [];
    const centerX = (cols * cellSpacing) / 2;
    const centerY = (rows * cellSpacing) / 2;
    const hexRadius = cellSpacing * 0.866; // Hexagon radius

    let count = 0;
    for (let ring = 0; ring < Math.ceil(Math.sqrt(dotCount)) && count < dotCount; ring++) {
      const ringRadius = ring * hexRadius;
      const pointsInRing = ring === 0 ? 1 : ring * 6;
      
      for (let i = 0; i < pointsInRing && count < dotCount; i++) {
        const angle = (i / pointsInRing) * 2 * Math.PI;
        const x = centerX + ringRadius * Math.cos(angle);
        const y = centerY + ringRadius * Math.sin(angle);
        
        const col = Math.round(x / cellSpacing);
        const row = Math.round(y / cellSpacing);
        
        if (row >= 0 && row < rows && col >= 0 && col < cols) {
          dots.push({ x: col * cellSpacing, y: row * cellSpacing, row, col });
          count++;
        }
      }
    }
    return dots;
  }

  /**
   * Circular/Concentric Grid
   */
  private static generateCircularGrid(
    rows: number,
    cols: number,
    dotCount: number,
    cellSpacing: number
  ): DotPosition[] {
    const dots: DotPosition[] = [];
    const centerX = (cols * cellSpacing) / 2;
    const centerY = (rows * cellSpacing) / 2;
    const maxRadius = Math.min(rows, cols) * cellSpacing * 0.4;

    let count = 0;
    const numRings = Math.ceil(Math.sqrt(dotCount));
    
    for (let ring = 0; ring < numRings && count < dotCount; ring++) {
      const radius = (ring / numRings) * maxRadius;
      const pointsInRing = ring === 0 ? 1 : Math.max(6, Math.floor(2 * Math.PI * radius / cellSpacing));
      
      for (let i = 0; i < pointsInRing && count < dotCount; i++) {
        const angle = (i / pointsInRing) * 2 * Math.PI;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        const col = Math.round(x / cellSpacing);
        const row = Math.round(y / cellSpacing);
        
        if (row >= 0 && row < rows && col >= 0 && col < cols) {
          dots.push({ x: col * cellSpacing, y: row * cellSpacing, row, col });
          count++;
        }
      }
    }
    return dots;
  }
}


