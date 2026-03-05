/**
 * Graph Theory Analyzer for Kolam Patterns
 * Analyzes kolam patterns and provides mathematical insights
 */

import { KolamPattern, Dot, Line } from '../types/kolam';

export interface GraphAnalysis {
  basicProperties: {
    nodes: number;
    edges: number;
    graphDensity: number;
    connected: boolean;
    components: number;
  };
  eulerianProperties: {
    type: string;
    singleStrokePossible: boolean;
  };
  degreeAnalysis: {
    averageDegree: number;
    degreeSequence: number[];
    maxDegree: number;
    minDegree: number;
  };
  symmetries: string[];
  coloring: {
    chromaticNumber: number;
  };
  planarity: {
    planarGraph: boolean;
  };
}

export class GraphTheoryAnalyzer {
  /**
   * Analyze a kolam pattern and return graph theory insights
   */
  public static analyzeKolam(pattern: KolamPattern): GraphAnalysis {
    const { dots, curves } = pattern;
    
    // Handle empty pattern
    if (!dots || dots.length === 0) {
      return this.getEmptyAnalysis();
    }
    
    // Build adjacency list from curves
    const adjacencyList: Map<string, Set<string>> = new Map();
    const nodeIds = new Set<string>();
    
    // Initialize all nodes
    dots.forEach(dot => {
      if (dot && dot.id) {
        nodeIds.add(dot.id);
        adjacencyList.set(dot.id, new Set());
      }
    });

    // Build edges from curves - improved algorithm
    // Each curve connects dots, and we need to track all connections
    curves.forEach(curve => {
      if (curve.curvePoints && curve.curvePoints.length > 1) {
        // Find all dots that this curve passes near or connects
        const connectedDots = new Set<Dot>();
        
        // Check start and end points
        const startDot = this.findNearestDot(curve.start, dots);
        const endDot = this.findNearestDot(curve.end, dots);
        if (startDot) connectedDots.add(startDot);
        if (endDot) connectedDots.add(endDot);
        
        // Check intermediate points along the curve
        if (curve.curvePoints.length > 2) {
          const step = Math.max(1, Math.floor(curve.curvePoints.length / 10));
          for (let i = step; i < curve.curvePoints.length - step; i += step) {
            const midDot = this.findNearestDot(curve.curvePoints[i], dots);
            if (midDot) connectedDots.add(midDot);
          }
        }
        
        // Create edges between all connected dots (forming a path)
        const dotArray = Array.from(connectedDots);
        for (let i = 0; i < dotArray.length; i++) {
          for (let j = i + 1; j < dotArray.length; j++) {
            const dot1 = dotArray[i];
            const dot2 = dotArray[j];
            
            if (!adjacencyList.has(dot1.id)) {
              adjacencyList.set(dot1.id, new Set());
            }
            if (!adjacencyList.has(dot2.id)) {
              adjacencyList.set(dot2.id, new Set());
            }
            adjacencyList.get(dot1.id)!.add(dot2.id);
            adjacencyList.get(dot2.id)!.add(dot1.id);
          }
        }
      }
    });

    // Calculate basic properties
    const nodes = nodeIds.size;
    let edges = 0;
    adjacencyList.forEach(neighbors => {
      edges += neighbors.size;
    });
    edges = edges / 2; // Undirected graph

    const maxEdges = (nodes * (nodes - 1)) / 2;
    const graphDensity = maxEdges > 0 ? edges / maxEdges : 0;

    // Check connectivity using DFS
    const components = this.countComponents(adjacencyList, Array.from(nodeIds));
    const connected = components === 1;

    // Degree analysis
    const degrees: number[] = [];
    let maxDegree = 0;
    let minDegree = Infinity;
    let totalDegree = 0;

    adjacencyList.forEach((neighbors, nodeId) => {
      const degree = neighbors.size;
      degrees.push(degree);
      totalDegree += degree;
      maxDegree = Math.max(maxDegree, degree);
      minDegree = Math.min(minDegree, degree);
    });

    const averageDegree = nodes > 0 ? totalDegree / nodes : 0;
    degrees.sort((a, b) => b - a); // Descending order

    // Eulerian properties
    let oddDegreeCount = 0;
    degrees.forEach(deg => {
      if (deg % 2 !== 0) oddDegreeCount++;
    });

    const eulerianType = connected 
      ? (oddDegreeCount === 0 ? 'Eulerian Circuit' : oddDegreeCount === 2 ? 'Eulerian Path' : 'Non-Eulerian')
      : 'Disconnected';
    
    const singleStrokePossible = connected && (oddDegreeCount === 0 || oddDegreeCount === 2);

    // Detect symmetries
    const symmetries = this.detectSymmetries(pattern);

    // Chromatic number (simple approximation)
    const chromaticNumber = this.estimateChromaticNumber(adjacencyList, Array.from(nodeIds));

    // Planarity check (simple heuristic)
    const planarGraph = this.isPlanar(nodes, edges);

    return {
      basicProperties: {
        nodes,
        edges,
        graphDensity: Math.round(graphDensity * 1000) / 1000,
        connected,
        components
      },
      eulerianProperties: {
        type: eulerianType,
        singleStrokePossible
      },
      degreeAnalysis: {
        averageDegree: Math.round(averageDegree * 100) / 100,
        degreeSequence: degrees,
        maxDegree,
        minDegree: minDegree === Infinity ? 0 : minDegree
      },
      symmetries,
      coloring: {
        chromaticNumber
      },
      planarity: {
        planarGraph
      }
    };
  }

  private static findNearestDot(point: { x: number; y: number }, dots: Dot[]): Dot | null {
    let nearest: Dot | null = null;
    let minDist = Infinity;
    // Use CELL_SPACING (60) as threshold - curves connect to dots within one cell
    const connectionThreshold = 60;

    dots.forEach(dot => {
      const dist = Math.sqrt(
        Math.pow(point.x - dot.center.x, 2) + Math.pow(point.y - dot.center.y, 2)
      );
      if (dist < minDist && dist < connectionThreshold) {
        minDist = dist;
        nearest = dot;
      }
    });

    return nearest;
  }

  private static countComponents(adjacencyList: Map<string, Set<string>>, nodeIds: string[]): number {
    const visited = new Set<string>();
    let components = 0;

    const dfs = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);
      const neighbors = adjacencyList.get(nodeId) || new Set();
      neighbors.forEach(neighbor => dfs(neighbor));
    };

    nodeIds.forEach(nodeId => {
      if (!visited.has(nodeId)) {
        dfs(nodeId);
        components++;
      }
    });

    return components;
  }

  private static detectSymmetries(pattern: KolamPattern): string[] {
    const symmetries: string[] = [];
    const { dots, grid } = pattern;

    // Check vertical symmetry
    if (this.hasVerticalSymmetry(dots, grid)) {
      symmetries.push('Vertical');
    }

    // Check horizontal symmetry
    if (this.hasHorizontalSymmetry(dots, grid)) {
      symmetries.push('Horizontal');
    }

    // Check rotational symmetries
    if (this.hasRotationalSymmetry(dots, grid, 90)) {
      symmetries.push('90° Rotation');
    }
    if (this.hasRotationalSymmetry(dots, grid, 180)) {
      symmetries.push('180° Rotation');
    }
    if (this.hasRotationalSymmetry(dots, grid, 270)) {
      symmetries.push('270° Rotation');
    }

    return symmetries.length > 0 ? symmetries : ['None detected'];
  }

  private static hasVerticalSymmetry(dots: Dot[], grid: any): boolean {
    if (!grid || grid.size < 2 || dots.length === 0) return false;
    
    // Find center x coordinate
    const xCoords = dots.map(d => d.center.x);
    const minX = Math.min(...xCoords);
    const maxX = Math.max(...xCoords);
    const centerX = (minX + maxX) / 2;
    
    // Check if dots are symmetric about vertical axis
    const tolerance = 5;
    let symmetricCount = 0;
    
    dots.forEach(dot => {
      const distFromCenter = Math.abs(dot.center.x - centerX);
      if (distFromCenter < tolerance) {
        symmetricCount++; // On center line
      } else {
        // Check if there's a mirror dot
        const mirrorX = centerX - (dot.center.x - centerX);
        const hasMirror = dots.some(d => 
          Math.abs(d.center.x - mirrorX) < tolerance && 
          Math.abs(d.center.y - dot.center.y) < tolerance
        );
        if (hasMirror) symmetricCount++;
      }
    });
    
    return symmetricCount >= dots.length * 0.8; // 80% symmetric
  }

  private static hasHorizontalSymmetry(dots: Dot[], grid: any): boolean {
    if (!grid || grid.size < 2 || dots.length === 0) return false;
    
    // Find center y coordinate
    const yCoords = dots.map(d => d.center.y);
    const minY = Math.min(...yCoords);
    const maxY = Math.max(...yCoords);
    const centerY = (minY + maxY) / 2;
    
    // Check if dots are symmetric about horizontal axis
    const tolerance = 5;
    let symmetricCount = 0;
    
    dots.forEach(dot => {
      const distFromCenter = Math.abs(dot.center.y - centerY);
      if (distFromCenter < tolerance) {
        symmetricCount++; // On center line
      } else {
        // Check if there's a mirror dot
        const mirrorY = centerY - (dot.center.y - centerY);
        const hasMirror = dots.some(d => 
          Math.abs(d.center.y - mirrorY) < tolerance && 
          Math.abs(d.center.x - dot.center.x) < tolerance
        );
        if (hasMirror) symmetricCount++;
      }
    });
    
    return symmetricCount >= dots.length * 0.8; // 80% symmetric
  }

  private static hasRotationalSymmetry(dots: Dot[], grid: any, angle: number): boolean {
    if (!grid || grid.size < 4 || dots.length === 0) return false;
    
    // Find center point
    const xCoords = dots.map(d => d.center.x);
    const yCoords = dots.map(d => d.center.y);
    const centerX = (Math.min(...xCoords) + Math.max(...xCoords)) / 2;
    const centerY = (Math.min(...yCoords) + Math.max(...yCoords)) / 2;
    
    const angleRad = (angle * Math.PI) / 180;
    const tolerance = 10;
    let symmetricCount = 0;
    
    dots.forEach(dot => {
      // Calculate rotated position
      const dx = dot.center.x - centerX;
      const dy = dot.center.y - centerY;
      const rotatedX = centerX + dx * Math.cos(angleRad) - dy * Math.sin(angleRad);
      const rotatedY = centerY + dx * Math.sin(angleRad) + dy * Math.cos(angleRad);
      
      // Check if there's a dot at rotated position
      const hasRotatedDot = dots.some(d => 
        Math.abs(d.center.x - rotatedX) < tolerance && 
        Math.abs(d.center.y - rotatedY) < tolerance
      );
      if (hasRotatedDot) symmetricCount++;
    });
    
    return symmetricCount >= dots.length * 0.7; // 70% symmetric
  }

  private static estimateChromaticNumber(adjacencyList: Map<string, Set<string>>, nodeIds: string[]): number {
    // Simple greedy coloring algorithm
    const colors = new Map<string, number>();
    let maxColor = 0;

    nodeIds.forEach(nodeId => {
      const neighbors = adjacencyList.get(nodeId) || new Set();
      const usedColors = new Set<number>();
      
      neighbors.forEach(neighbor => {
        const neighborColor = colors.get(neighbor);
        if (neighborColor !== undefined) {
          usedColors.add(neighborColor);
        }
      });

      // Find first available color
      let color = 0;
      while (usedColors.has(color)) {
        color++;
      }
      
      colors.set(nodeId, color);
      maxColor = Math.max(maxColor, color);
    });

    return maxColor + 1; // Colors are 0-indexed
  }

  private static isPlanar(nodes: number, edges: number): boolean {
    // Euler's formula: for planar graph, e <= 3v - 6 (for v >= 3)
    if (nodes < 3) return true;
    return edges <= 3 * nodes - 6;
  }

  private static getEmptyAnalysis(): GraphAnalysis {
    return {
      basicProperties: {
        nodes: 0,
        edges: 0,
        graphDensity: 0,
        connected: false,
        components: 0
      },
      eulerianProperties: {
        type: 'Empty',
        singleStrokePossible: false
      },
      degreeAnalysis: {
        averageDegree: 0,
        degreeSequence: [],
        maxDegree: 0,
        minDegree: 0
      },
      symmetries: ['None'],
      coloring: {
        chromaticNumber: 0
      },
      planarity: {
        planarGraph: true
      }
    };
  }
}

