import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Sparkles, RotateCcw, Play } from 'lucide-react';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '@/styles/snake-rangavalli.css';
import '../../styles/generator-layout.css';

interface SnakeRangavalliPageProps {
  onPageChange?: (page: string) => void;
  username?: string;
}

const PI = Math.PI;

/**
 * Snake Rangavalli (Pulli Kolam / Naga Kolam) Generator
 * 
 * Based on traditional dot-grid (pulli) kolam structure:
 * - Each flower unit is a 4-lobed clover shape
 * - Adjacent flowers share eye-shaped (sikku) connections between lobes
 * - Concentric circles form mandala decorations inside each flower
 * - Snake head at the top with decorative curls
 */

interface Point {
  x: number;
  y: number;
}

interface PetalUnit {
  center: Point;
  row: number;
  col: number;
}

// Default placement matrix for the snake kolam pattern
// Matches the traditional triangular body with legs pattern
const DEFAULT_PLACEMENT_MATRIX = [
  [0, 0, 1, 0, 0],    // Row 0: Apex (1 mandala)
  [0, 1, 1, 1, 0],    // Row 1: 3 mandalas
  [1, 1, 1, 1, 1],    // Row 2: 5 mandalas
  [1, 1, 1, 1, 1],    // Row 3: 5 mandalas
  [1, 1, 1, 1, 1],    // Row 4: 5 mandalas
  [0, 1, 1, 1, 0],    // Row 5: 3 mandalas
  [0, 0, 0, 0, 0],    // Row 6: Gap (empty)
  [0, 1, 0, 1, 0],    // Row 7: Legs (2 mandalas)
  [0, 1, 0, 1, 0],    // Row 8: Legs (2 mandalas)
];

/**
 * Generate a single petal lobe using parametric equation
 * r(t) = radius + amplitude * sin(2t), t ∈ [0, π/2]
 * This creates the characteristic clover petal shape
 */
const generateSingleLobe = (
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  amplitude: number = 0.3
): string => {
  const steps = 30;
  let path = '';
  
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (PI / 2);
    const r = radius + amplitude * Math.sin(2 * t);
    const x = cx + r * Math.cos(startAngle + t);
    const y = cy + r * Math.sin(startAngle + t);
    
    if (i === 0) {
      path += `M ${x} ${y} `;
    } else {
      path += `L ${x} ${y} `;
    }
  }
  
  return path;
};

/**
 * Generate the complete 4-lobed flower/clover shape
 * Each lobe curves outward, creating the characteristic clover pattern
 * Uses parametric equation for smooth, continuous path
 */
const generateFlowerPath = (
  cx: number,
  cy: number,
  radius: number,
  amplitude: number = 0.3
): string => {
  let path = '';
  const steps = 30;
  
  // Generate all 4 lobes in one continuous path
  for (let k = 0; k < 4; k++) {
    const startAngle = k * (PI / 2);
    
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * (PI / 2);
      const r = radius + amplitude * Math.sin(2 * t);
      const x = cx + r * Math.cos(startAngle + t);
      const y = cy + r * Math.sin(startAngle + t);
      
      if (k === 0 && i === 0) {
        path += `M ${x} ${y} `;
      } else {
        path += `L ${x} ${y} `;
      }
    }
  }
  
  path += 'Z'; // Close the path
  
  return path;
};

/**
 * Generate continuous snake body path - NO STRAIGHT LINES
 * The snake curves smoothly around the TOP or BOTTOM of each mandala
 * Never cuts across - always follows the circular perimeter
 */
const generateContinuousSnakePath = (
  units: PetalUnit[],
  radius: number,
  amplitude: number,
  headBottomY: number,
  centerX: number
): { leftPath: string; rightPath: string } => {
  if (units.length === 0) return { leftPath: '', rightPath: '' };
  
  const tailWidth = radius * 0.04;
  const wrapRadius = radius * 1.02; // Tight to the circle edge
  
  // Group units by row
  const rows: { [key: number]: PetalUnit[] } = {};
  units.forEach(unit => {
    if (!rows[unit.row]) rows[unit.row] = [];
    rows[unit.row].push(unit);
  });
  
  Object.keys(rows).forEach(key => {
    rows[Number(key)].sort((a, b) => a.center.x - b.center.x);
  });
  
  const rowKeys = Object.keys(rows).map(Number).sort((a, b) => a - b);
  
  // Separate main body from legs
  let mainBodyRows: number[] = [];
  let legRows: number[] = [];
  
  for (let i = 0; i < rowKeys.length; i++) {
    if (i > 0 && rowKeys[i] - rowKeys[i-1] > 1) {
      mainBodyRows = rowKeys.slice(0, i);
      legRows = rowKeys.slice(i);
      break;
    }
  }
  if (mainBodyRows.length === 0) mainBodyRows = rowKeys;
  
  // Collect all path points
  let spinePoints: { x: number; y: number }[] = [];
  
  // Add arc points around a circle - ALWAYS curves, never straight
  const addCircleArc = (
    cx: number, cy: number,
    startAngle: number, endAngle: number,
    r: number, steps: number = 12
  ) => {
    // Ensure we go the correct direction (shorter or longer arc based on need)
    let angleDiff = endAngle - startAngle;
    
    // Normalize
    while (angleDiff > PI) angleDiff -= 2 * PI;
    while (angleDiff < -PI) angleDiff += 2 * PI;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = startAngle + angleDiff * t;
      spinePoints.push({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      });
    }
  };
  
  // Add S-curve transition between two mandalas (curves around both, never straight)
  const addTransitionCurve = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    goOverTop: boolean, // true = curve over top, false = curve under bottom
    r: number
  ) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    
    // Control point offset for the S-curve
    const curveOffset = r * 0.8;
    const perpOffset = goOverTop ? -curveOffset : curveOffset;
    
    // Generate bezier-like curve points
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      
      // Quadratic bezier with control point above/below midpoint
      const ct = 1 - t;
      const cpX = midX;
      const cpY = midY + perpOffset;
      
      const x = ct * ct * from.x + 2 * ct * t * cpX + t * t * to.x;
      const y = ct * ct * from.y + 2 * ct * t * cpY + t * t * to.y;
      
      spinePoints.push({ x, y });
    }
  };
  
  const headOffset = tailWidth * 4;
  
  // Start from LEFT of head
  spinePoints.push({ x: centerX - headOffset, y: headBottomY });
  
  // === FORWARD PATH: Row by row, left to right, curving over TOP of circles ===
  
  for (let rowIdx = 0; rowIdx < mainBodyRows.length; rowIdx++) {
    const rowKey = mainBodyRows[rowIdx];
    const rowUnits = rows[rowKey];
    const isEvenRow = rowIdx % 2 === 0;
    
    if (isEvenRow) {
      // Even rows: go LEFT to RIGHT, curve over TOP
      for (let i = 0; i < rowUnits.length; i++) {
        const unit = rowUnits[i];
        const isFirst = i === 0;
        const isLast = i === rowUnits.length - 1;
        const isFirstRow = rowIdx === 0;
        const isLastRow = rowIdx === mainBodyRows.length - 1;
        
        // Entry angle
        let entryAngle: number;
        if (isFirstRow && isFirst) {
          entryAngle = -PI / 2; // From head (top)
        } else if (isFirst) {
          entryAngle = -PI * 0.7; // From previous row (upper-left)
        } else {
          entryAngle = PI; // From left neighbor
        }
        
        // Exit angle  
        let exitAngle: number;
        if (isLast && isLastRow) {
          exitAngle = PI / 2; // To bottom (legs)
        } else if (isLast) {
          exitAngle = PI * 0.3; // To next row (lower-right diagonal)
        } else {
          exitAngle = 0; // To right neighbor
        }
        
        // Curve over TOP of this mandala (from entry to exit)
        // Make sure we go the "over the top" way
        if (entryAngle > 0 && exitAngle < PI && exitAngle >= 0) {
          // Need to go over top (negative Y direction)
          addCircleArc(unit.center.x, unit.center.y, entryAngle, -PI, wrapRadius, 8);
          addCircleArc(unit.center.x, unit.center.y, -PI, exitAngle, wrapRadius, 8);
        } else {
          addCircleArc(unit.center.x, unit.center.y, entryAngle, exitAngle, wrapRadius, 12);
        }
      }
    } else {
      // Odd rows: go RIGHT to LEFT, curve over BOTTOM
      for (let i = rowUnits.length - 1; i >= 0; i--) {
        const unit = rowUnits[i];
        const isFirst = i === rowUnits.length - 1; // Rightmost
        const isLast = i === 0; // Leftmost
        const isLastRow = rowIdx === mainBodyRows.length - 1;
        
        let entryAngle: number;
        if (isFirst) {
          entryAngle = -PI * 0.3; // From previous row (upper-right)
        } else {
          entryAngle = 0; // From right neighbor
        }
        
        let exitAngle: number;
        if (isLast && isLastRow) {
          exitAngle = PI / 2; // To bottom
        } else if (isLast) {
          exitAngle = PI * 0.7; // To next row (lower-left diagonal)
        } else {
          exitAngle = PI; // To left neighbor
        }
        
        // Curve over BOTTOM of this mandala
        if (entryAngle < 0 && exitAngle > 0) {
          // Go over bottom (positive Y direction)
          addCircleArc(unit.center.x, unit.center.y, entryAngle, 0, wrapRadius, 6);
          addCircleArc(unit.center.x, unit.center.y, 0, PI/2, wrapRadius, 6);
          addCircleArc(unit.center.x, unit.center.y, PI/2, exitAngle, wrapRadius, 6);
        } else {
          addCircleArc(unit.center.x, unit.center.y, entryAngle, exitAngle, wrapRadius, 12);
        }
      }
    }
  }
  
  // === LEG UNITS ===
  if (legRows.length > 0) {
    for (const rowKey of legRows) {
      const rowUnits = rows[rowKey];
      
      // Forward pass: left to right, curve over top
      for (let i = 0; i < rowUnits.length; i++) {
        const unit = rowUnits[i];
        const entryAngle = i === 0 ? -PI / 2 : PI;
        const exitAngle = i === rowUnits.length - 1 ? PI / 2 : 0;
        
        // Go over top
        addCircleArc(unit.center.x, unit.center.y, entryAngle, -PI/2, wrapRadius, 8);
        addCircleArc(unit.center.x, unit.center.y, -PI/2, exitAngle, wrapRadius, 8);
      }
      
      // Return pass: right to left, curve over bottom
      for (let i = rowUnits.length - 1; i >= 0; i--) {
        const unit = rowUnits[i];
        const entryAngle = i === rowUnits.length - 1 ? PI / 2 : 0;
        const exitAngle = i === 0 ? -PI / 2 : PI;
        
        // Go over bottom
        addCircleArc(unit.center.x, unit.center.y, entryAngle, PI/2, wrapRadius, 8);
        addCircleArc(unit.center.x, unit.center.y, PI/2, exitAngle, wrapRadius, 8);
      }
    }
  }
  
  // === RETURN PATH: Row by row in reverse, opposite direction ===
  
  for (let rowIdx = mainBodyRows.length - 1; rowIdx >= 0; rowIdx--) {
    const rowKey = mainBodyRows[rowIdx];
    const rowUnits = rows[rowKey];
    const isEvenRow = rowIdx % 2 === 0;
    
    if (isEvenRow) {
      // Even rows on return: go RIGHT to LEFT, curve over BOTTOM
      for (let i = rowUnits.length - 1; i >= 0; i--) {
        const unit = rowUnits[i];
        const isFirst = i === rowUnits.length - 1;
        const isLast = i === 0;
        const isFirstRow = rowIdx === mainBodyRows.length - 1;
        const isLastRow = rowIdx === 0;
        
        let entryAngle: number;
        if (isFirstRow && isFirst) {
          entryAngle = PI / 2; // From bottom
        } else if (isFirst) {
          entryAngle = PI * 0.3; // From row below (lower-right)
        } else {
          entryAngle = 0; // From right neighbor
        }
        
        let exitAngle: number;
        if (isLastRow && isLast) {
          exitAngle = -PI / 2; // To head
        } else if (isLast) {
          exitAngle = -PI * 0.7; // To row above (upper-left)
        } else {
          exitAngle = PI; // To left neighbor
        }
        
        // Curve over BOTTOM
        addCircleArc(unit.center.x, unit.center.y, entryAngle, PI/2, wrapRadius, 6);
        addCircleArc(unit.center.x, unit.center.y, PI/2, PI, wrapRadius, 6);
        addCircleArc(unit.center.x, unit.center.y, PI, exitAngle, wrapRadius, 6);
      }
    } else {
      // Odd rows on return: go LEFT to RIGHT, curve over TOP
      for (let i = 0; i < rowUnits.length; i++) {
        const unit = rowUnits[i];
        const isFirst = i === 0;
        const isLast = i === rowUnits.length - 1;
        const isLastRow = rowIdx === 0;
        
        let entryAngle: number;
        if (isFirst) {
          entryAngle = PI * 0.7; // From row below
        } else {
          entryAngle = PI; // From left
        }
        
        let exitAngle: number;
        if (isLastRow && isLast) {
          exitAngle = -PI / 2; // To head
        } else if (isLast) {
          exitAngle = -PI * 0.3; // To row above
        } else {
          exitAngle = 0; // To right
        }
        
        // Curve over TOP
        addCircleArc(unit.center.x, unit.center.y, entryAngle, PI, wrapRadius, 6);
        addCircleArc(unit.center.x, unit.center.y, -PI, -PI/2, wrapRadius, 6);
        addCircleArc(unit.center.x, unit.center.y, -PI/2, exitAngle, wrapRadius, 6);
      }
    }
  }
  
  // End at RIGHT of head (crossing)
  spinePoints.push({ x: centerX + headOffset, y: headBottomY });
  
  // === CREATE SMOOTH PARALLEL PATHS ===
  const createSmoothPath = (points: { x: number; y: number }[], offset: number): string => {
    if (points.length < 2) return '';
    
    const offsetPoints: { x: number; y: number }[] = [];
    
    for (let i = 0; i < points.length; i++) {
      const prev = i > 0 ? points[i - 1] : points[i];
      const next = i < points.length - 1 ? points[i + 1] : points[i];
      
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      
      const perpX = -dy / len;
      const perpY = dx / len;
      
      offsetPoints.push({
        x: points[i].x + perpX * offset,
        y: points[i].y + perpY * offset
      });
    }
    
    // Use cubic bezier for extra smoothness
    let path = `M ${offsetPoints[0].x} ${offsetPoints[0].y}`;
    
    for (let i = 1; i < offsetPoints.length; i++) {
      const p0 = offsetPoints[i - 1];
      const p1 = offsetPoints[i];
      
      // Simple smooth line - the points are already curved
      path += ` L ${p1.x} ${p1.y}`;
    }
    
    return path;
  };
  
  const leftPath = createSmoothPath(spinePoints, tailWidth);
  const rightPath = createSmoothPath(spinePoints, -tailWidth);
  
  return { leftPath, rightPath };
};

/**
 * Generate eye-shaped connection (sikku) between two adjacent flower centers
 * Creates the characteristic almond/eye shape where two flowers meet
 * This represents the snake's body/tail flowing through the pattern
 */
const generateEyeConnection = (
  from: Point,
  to: Point,
  radius: number,
  curvature: number
): string => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  
  // Points on the edge of each flower (where they almost touch)
  const startDist = radius * 0.75;
  const x1 = from.x + startDist * Math.cos(angle);
  const y1 = from.y + startDist * Math.sin(angle);
  const x2 = to.x - startDist * Math.cos(angle);
  const y2 = to.y - startDist * Math.sin(angle);
  
  // Midpoint
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  
  // Perpendicular direction for the eye bulge
  const perpAngle = angle + PI / 2;
  const eyeWidth = dist * curvature * 0.35;
  
  // Control points for the curves - these create the double stroke effect
  const cp1x = midX + eyeWidth * Math.cos(perpAngle);
  const cp1y = midY + eyeWidth * Math.sin(perpAngle);
  const cp2x = midX - eyeWidth * Math.cos(perpAngle);
  const cp2y = midY - eyeWidth * Math.sin(perpAngle);
  
  // Create two curves that form the eye shape (snake's body)
  let path = '';
  path += `M ${x1} ${y1} Q ${cp1x} ${cp1y} ${x2} ${y2} `;
  path += `M ${x1} ${y1} Q ${cp2x} ${cp2y} ${x2} ${y2} `;
  
  return path;
};

/**
 * Generate internal star pattern decoration (no circles)
 * Creates an 8-pointed star with diamond shapes as shown in the reference image
 */
const generateMandalaDecoration = (
  cx: number,
  cy: number,
  maxRadius: number,
  layers: number = 4
): string => {
  let path = '';
  
  const numPoints = 8; // 8-pointed star
  const outerRadius = maxRadius * 0.95;
  const midRadius = maxRadius * 0.55;
  const innerRadius = maxRadius * 0.25;
  
  // Draw the main 8-pointed star with diamond shapes
  for (let i = 0; i < numPoints; i++) {
    const angle = (i * 2 * PI) / numPoints - PI / 2; // Start from top
    const nextAngle = ((i + 1) * 2 * PI) / numPoints - PI / 2;
    const midAngle = (angle + nextAngle) / 2;
    
    // Outer point of the star
    const outerX = cx + outerRadius * Math.cos(angle);
    const outerY = cy + outerRadius * Math.sin(angle);
    
    // Inner point (between star points) - creates the indentation
    const innerX = cx + innerRadius * Math.cos(midAngle);
    const innerY = cy + innerRadius * Math.sin(midAngle);
    
    // Mid points for diamond shape
    const midOuterX = cx + midRadius * Math.cos(angle);
    const midOuterY = cy + midRadius * Math.sin(angle);
    
    // Draw line from center to outer point (main star ray)
    path += `M ${cx} ${cy} L ${outerX} ${outerY} `;
    
    // Draw the diamond/rhombus shape for each point
    // Left side of diamond
    const diamondLeftAngle = angle - PI / numPoints;
    const diamondRightAngle = angle + PI / numPoints;
    
    const diamondLeftX = cx + midRadius * 0.7 * Math.cos(diamondLeftAngle);
    const diamondLeftY = cy + midRadius * 0.7 * Math.sin(diamondLeftAngle);
    const diamondRightX = cx + midRadius * 0.7 * Math.cos(diamondRightAngle);
    const diamondRightY = cy + midRadius * 0.7 * Math.sin(diamondRightAngle);
    
    // Diamond outline
    path += `M ${outerX} ${outerY} L ${diamondLeftX} ${diamondLeftY} `;
    path += `M ${outerX} ${outerY} L ${diamondRightX} ${diamondRightY} `;
    path += `M ${diamondLeftX} ${diamondLeftY} L ${cx} ${cy} `;
    path += `M ${diamondRightX} ${diamondRightY} L ${cx} ${cy} `;
  }
  
  // Draw connecting lines between adjacent star points (outer edge)
  for (let i = 0; i < numPoints; i++) {
    const angle = (i * 2 * PI) / numPoints - PI / 2;
    const nextAngle = ((i + 1) * 2 * PI) / numPoints - PI / 2;
    
    const outerX1 = cx + outerRadius * Math.cos(angle);
    const outerY1 = cy + outerRadius * Math.sin(angle);
    const outerX2 = cx + outerRadius * Math.cos(nextAngle);
    const outerY2 = cy + outerRadius * Math.sin(nextAngle);
    
    // Connect outer points with lines through the indentation
    const midAngle = (angle + nextAngle) / 2;
    const indentX = cx + innerRadius * 1.2 * Math.cos(midAngle);
    const indentY = cy + innerRadius * 1.2 * Math.sin(midAngle);
    
    path += `M ${outerX1} ${outerY1} L ${indentX} ${indentY} L ${outerX2} ${outerY2} `;
  }
  
  // Inner square rotated 45 degrees
  const innerSquareRadius = innerRadius * 1.5;
  for (let i = 0; i < 4; i++) {
    const angle = (i * PI / 2) + PI / 4; // 45 degree offset
    const nextAngle = ((i + 1) * PI / 2) + PI / 4;
    
    const x1 = cx + innerSquareRadius * Math.cos(angle);
    const y1 = cy + innerSquareRadius * Math.sin(angle);
    const x2 = cx + innerSquareRadius * Math.cos(nextAngle);
    const y2 = cy + innerSquareRadius * Math.sin(nextAngle);
    
    path += `M ${x1} ${y1} L ${x2} ${y2} `;
  }
  
  return path;
};

/**
 * Generate the snake head with decorative curls
 */
const generateSnakeHead = (
  cx: number,
  topY: number,
  scale: number
): string => {
  const headWidth = 25 * scale;
  const headHeight = 40 * scale;
  
  let path = '';
  
  // Main head shape - teardrop/bulb shape
  const headCenterY = topY + headHeight * 0.5;
  
  // Start from the bottom (connection to body)
  path += `M ${cx} ${topY + headHeight} `;
  
  // Left side going up
  path += `C ${cx - headWidth * 0.4} ${topY + headHeight * 0.85} `;
  path += `${cx - headWidth * 0.7} ${topY + headHeight * 0.55} `;
  path += `${cx - headWidth * 0.5} ${topY + headHeight * 0.25} `;
  
  // Left antenna/curl
  const curlSize = headWidth * 0.4;
  path += `C ${cx - headWidth * 0.35} ${topY + headHeight * 0.1} `;
  path += `${cx - curlSize * 1.3} ${topY - curlSize * 0.3} `;
  path += `${cx - curlSize * 0.5} ${topY - curlSize * 0.7} `;
  
  // Curl inward
  path += `C ${cx - curlSize * 0.15} ${topY - curlSize * 0.35} `;
  path += `${cx - curlSize * 0.25} ${topY + headHeight * 0.05} `;
  path += `${cx} ${topY + headHeight * 0.15} `;
  
  // Right curl (mirror)
  path += `C ${cx + curlSize * 0.25} ${topY + headHeight * 0.05} `;
  path += `${cx + curlSize * 0.15} ${topY - curlSize * 0.35} `;
  path += `${cx + curlSize * 0.5} ${topY - curlSize * 0.7} `;
  
  path += `C ${cx + curlSize * 1.3} ${topY - curlSize * 0.3} `;
  path += `${cx + headWidth * 0.35} ${topY + headHeight * 0.1} `;
  path += `${cx + headWidth * 0.5} ${topY + headHeight * 0.25} `;
  
  // Right side going down
  path += `C ${cx + headWidth * 0.7} ${topY + headHeight * 0.55} `;
  path += `${cx + headWidth * 0.4} ${topY + headHeight * 0.85} `;
  path += `${cx} ${topY + headHeight} `;
  
  // Eyes
  const eyeY = topY + headHeight * 0.45;
  const eyeOffset = headWidth * 0.22;
  const eyeRadius = 3.5 * scale;
  
  // Left eye
  path += `M ${cx - eyeOffset + eyeRadius} ${eyeY} `;
  path += `A ${eyeRadius} ${eyeRadius} 0 1 1 ${cx - eyeOffset - eyeRadius} ${eyeY} `;
  path += `A ${eyeRadius} ${eyeRadius} 0 1 1 ${cx - eyeOffset + eyeRadius} ${eyeY} `;
  
  // Right eye
  path += `M ${cx + eyeOffset + eyeRadius} ${eyeY} `;
  path += `A ${eyeRadius} ${eyeRadius} 0 1 1 ${cx + eyeOffset - eyeRadius} ${eyeY} `;
  path += `A ${eyeRadius} ${eyeRadius} 0 1 1 ${cx + eyeOffset + eyeRadius} ${eyeY} `;
  
  // Vertical line down the middle of head (nose line)
  const noseStartY = topY + headHeight * 0.55;
  const noseEndY = topY + headHeight * 0.85;
  path += `M ${cx} ${noseStartY} L ${cx} ${noseEndY} `;
  
  return path;
};

/**
 * Generate the neck connection from snake head to the topmost flower
 */
const generateNeckConnection = (
  cx: number,
  headBottomY: number,
  topFlowerY: number,
  neckWidth: number
): string => {
  let path = '';
  const offset = neckWidth / 2;
  
  // Two parallel lines from head to top flower
  path += `M ${cx - offset} ${headBottomY} L ${cx - offset} ${topFlowerY} `;
  path += `M ${cx + offset} ${headBottomY} L ${cx + offset} ${topFlowerY} `;
  
  return path;
};

const SnakeRangavalliPage: React.FC<SnakeRangavalliPageProps> = ({ onPageChange, username }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(100);
  
  // Pattern configuration
  const [spacing, setSpacing] = useState(70); // Distance between flower centers
  const [flowerRadius, setFlowerRadius] = useState(0.45); // Base radius for petals
  const [lobeAmplitude, setLobeAmplitude] = useState(0.3); // Amplitude in r = radius + amplitude*sin(2t)
  const [eyeCurvature, setEyeCurvature] = useState(0.6); // Curvature of eye connections
  const [strokeWidth, setStrokeWidth] = useState(1.8);
  const [strokeColor, setStrokeColor] = useState('#8B1F60');
  const [backgroundColor, setBackgroundColor] = useState('#F5F0E6');
  const [showDots, setShowDots] = useState(true);
  const [showMandala, setShowMandala] = useState(true);
  const [showConnections, setShowConnections] = useState(true);
  const [showSnakeHead, setShowSnakeHead] = useState(true);
  const [mandalaLayers, setMandalaLayers] = useState(4);
  
  // Placement matrix (editable)
  const [placementMatrix, setPlacementMatrix] = useState(DEFAULT_PLACEMENT_MATRIX);
  
  // Generated pattern data
  const [petalUnits, setPetalUnits] = useState<PetalUnit[]>([]);
  const [dotPositions, setDotPositions] = useState<Point[]>([]);
  
  // Canvas dimensions
  const canvasWidth = 600;
  const canvasHeight = 700;
  
  // Calculate unit positions from placement matrix
  const generatePattern = useCallback(() => {
    const nRows = placementMatrix.length;
    const nCols = placementMatrix[0]?.length || 5;
    const centerCol = Math.floor(nCols / 2);
    
    const offsetX = canvasWidth / 2;
    const offsetY = 100; // Leave space for snake head
    
    const newUnits: PetalUnit[] = [];
    const newDots: Point[] = [];
    
    // Generate dot grid (pulli points)
    for (let row = 0; row < nRows + 1; row++) {
      for (let col = 0; col < nCols + 1; col++) {
        const x = offsetX + (col - centerCol - 0.5) * spacing;
        const y = offsetY + row * spacing;
        newDots.push({ x, y });
      }
    }
    
    // Generate petal units based on placement matrix
    for (let row = 0; row < nRows; row++) {
      for (let col = 0; col < nCols; col++) {
        if (placementMatrix[row][col] === 1) {
          const x = offsetX + (col - centerCol) * spacing;
          const y = offsetY + row * spacing + spacing / 2;
          
          newUnits.push({
            center: { x, y },
            row,
            col
          });
        }
      }
    }
    
    setPetalUnits(newUnits);
    setDotPositions(newDots);
  }, [placementMatrix, spacing, canvasWidth]);
  
  // Generate pattern on mount and config change
  useEffect(() => {
    generatePattern();
  }, [generatePattern]);
  
  // Animation handler
  const startAnimation = useCallback(() => {
    setIsAnimating(true);
    setAnimationProgress(0);
    
    const duration = 4000;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / duration) * 100);
      setAnimationProgress(progress);
      
      if (progress < 100) {
        requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };
    
    requestAnimationFrame(animate);
  }, []);
  
  // Reset
  const resetAnimation = useCallback(() => {
    setAnimationProgress(100);
    setIsAnimating(false);
  }, []);
  
  // Download SVG
  const downloadSVG = useCallback(() => {
    if (!svgRef.current) return;
    
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([
      '<?xml version="1.0" encoding="UTF-8"?>\n',
      svgData
    ], { type: 'image/svg+xml;charset=utf-8' });
    
    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(svgBlob);
    downloadLink.download = `snake-rangavalli-${new Date().toISOString().slice(0, 10)}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadLink.href);
  }, []);
  
  // Download PNG
  const downloadPNG = useCallback(() => {
    if (!svgRef.current) return;
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = canvasWidth * 2;
    canvas.height = canvasHeight * 2;
    
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `snake-rangavalli-${new Date().toISOString().slice(0, 10)}.png`;
      downloadLink.click();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [backgroundColor, canvasWidth, canvasHeight]);
  
  // Calculate actual radius
  const actualRadius = spacing * flowerRadius;
  
  // Get visible count for animation
  const getVisibleCount = (total: number) => Math.floor((animationProgress / 100) * total);
  
  // Generate connections between adjacent units
  const generateConnections = useCallback((): string[] => {
    const connections: string[] = [];
    
    for (let i = 0; i < petalUnits.length; i++) {
      const unit = petalUnits[i];
      
      // Find adjacent units
      for (let j = i + 1; j < petalUnits.length; j++) {
        const other = petalUnits[j];
        const dx = Math.abs(unit.col - other.col);
        const dy = Math.abs(unit.row - other.row);
        
        // Connect if horizontally or vertically adjacent
        if ((dx === 1 && dy === 0) || (dx === 0 && dy === 1)) {
          connections.push(
            generateEyeConnection(unit.center, other.center, actualRadius, eyeCurvature)
          );
        }
      }
    }
    
    return connections;
  }, [petalUnits, actualRadius, eyeCurvature]);
  
  const connections = generateConnections();
  
  // Generate continuous snake body path
  const snakePath = petalUnits.length > 0 
    ? generateContinuousSnakePath(
        petalUnits, 
        actualRadius,
        lobeAmplitude * spacing,
        15 + (40 * spacing / 70),
        canvasWidth / 2
      )
    : { leftPath: '', rightPath: '' };
  
  // Calculate metrics
  const totalUnits = petalUnits.length;
  const totalDots = dotPositions.length;
  const mainBodyUnits = petalUnits.filter(u => u.row <= 4).length;
  const legUnits = petalUnits.filter(u => u.row >= 6).length;
  
  // Left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Grid Parameters" icon={<Grid3X3 size={18} />}>
        <div className="control-group">
          <label className="control-label">Unit Spacing</label>
          <input
            type="range"
            min="50"
            max="100"
            value={spacing}
            onChange={(e) => setSpacing(parseInt(e.target.value))}
            className="control-slider"
          />
          <span className="control-value">{spacing}px</span>
        </div>
        
        <div className="control-group">
          <label className="control-label">Base Radius (r₀)</label>
          <input
            type="range"
            min="0.35"
            max="0.55"
            step="0.01"
            value={flowerRadius}
            onChange={(e) => setFlowerRadius(parseFloat(e.target.value))}
            className="control-slider"
          />
          <span className="control-value">{flowerRadius.toFixed(2)}</span>
        </div>
        
        <div className="control-group">
          <label className="control-label">Amplitude (a)</label>
          <input
            type="range"
            min="0.1"
            max="0.5"
            step="0.05"
            value={lobeAmplitude}
            onChange={(e) => setLobeAmplitude(parseFloat(e.target.value))}
            className="control-slider"
          />
          <span className="control-value">{lobeAmplitude.toFixed(2)}</span>
        </div>
        
        <div className="control-group">
          <label className="control-label">Eye Curvature</label>
          <input
            type="range"
            min="0.3"
            max="1.0"
            step="0.05"
            value={eyeCurvature}
            onChange={(e) => setEyeCurvature(parseFloat(e.target.value))}
            className="control-slider"
          />
          <span className="control-value">{eyeCurvature.toFixed(2)}</span>
        </div>
        
        <div className="control-group">
          <label className="control-label">Stroke Width</label>
          <input
            type="range"
            min="1"
            max="4"
            step="0.2"
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
            className="control-slider"
          />
          <span className="control-value">{strokeWidth}px</span>
        </div>
        
        <div className="control-group">
          <label className="control-label">Mandala Layers</label>
          <input
            type="range"
            min="2"
            max="6"
            value={mandalaLayers}
            onChange={(e) => setMandalaLayers(parseInt(e.target.value))}
            className="control-slider"
          />
          <span className="control-value">{mandalaLayers}</span>
        </div>
      </GeneratorSection>
      
      <GeneratorSection title="Colors" icon={<Palette size={18} />}>
        <div className="control-group">
          <label className="control-label">Stroke Color</label>
          <div className="color-picker-row">
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
              className="color-picker"
            />
            <span className="color-value">{strokeColor}</span>
          </div>
        </div>
        
        <div className="control-group">
          <label className="control-label">Background</label>
          <div className="color-picker-row">
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="color-picker"
            />
            <span className="color-value">{backgroundColor}</span>
          </div>
        </div>
        
        <div className="preset-colors">
          <span className="preset-label">Presets:</span>
          <button
            className="preset-btn"
            style={{ backgroundColor: '#8B1F60' }}
            onClick={() => { setStrokeColor('#8B1F60'); setBackgroundColor('#F5F0E6'); }}
            title="Traditional Magenta"
          />
          <button
            className="preset-btn"
            style={{ backgroundColor: '#C41E3A' }}
            onClick={() => { setStrokeColor('#C41E3A'); setBackgroundColor('#FFF8F5'); }}
            title="Vermillion Red"
          />
          <button
            className="preset-btn"
            style={{ backgroundColor: '#1E4D2B' }}
            onClick={() => { setStrokeColor('#1E4D2B'); setBackgroundColor('#F0F5F0'); }}
            title="Forest Green"
          />
          <button
            className="preset-btn"
            style={{ backgroundColor: '#4A2C2A' }}
            onClick={() => { setStrokeColor('#4A2C2A'); setBackgroundColor('#FDF5E6'); }}
            title="Terracotta"
          />
        </div>
      </GeneratorSection>
      
      <GeneratorSection title="Display Options" icon={<Settings size={18} />}>
        <div className="toggle-group">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showSnakeHead}
              onChange={(e) => setShowSnakeHead(e.target.checked)}
            />
            Show Snake Head
          </label>
        </div>
        
        <div className="toggle-group">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showDots}
              onChange={(e) => setShowDots(e.target.checked)}
            />
            Show Dot Grid (Pulli)
          </label>
        </div>
        
        <div className="toggle-group">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showMandala}
              onChange={(e) => setShowMandala(e.target.checked)}
            />
            Show Mandala Decoration
          </label>
        </div>
        
        <div className="toggle-group">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showConnections}
              onChange={(e) => setShowConnections(e.target.checked)}
            />
            Show Eye Connections
          </label>
        </div>
      </GeneratorSection>
      
      <QuickStartPanel
        tips={[
          "Adjust 'Base Radius' to change flower size",
          "Adjust 'Amplitude' to change how much petals bulge: r = r₀ + a·sin(2t)",
          "Adjust 'Eye Curvature' to change the sikku connection shape",
          "Toggle options to see different layers"
        ]}
      />
    </>
  );
  
  // Canvas content
  const canvasContent = (
    <div className="snake-rangavalli-canvas">
      <div className="canvas-toolbar">
        <Button
          variant="outline"
          size="sm"
          onClick={startAnimation}
          disabled={isAnimating}
          className="toolbar-btn"
        >
          <Play size={16} />
          Animate
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={resetAnimation}
          className="toolbar-btn"
        >
          <RotateCcw size={16} />
          Reset
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={generatePattern}
          className="toolbar-btn"
        >
          <Sparkles size={16} />
          Regenerate
        </Button>
        
        <div className="toolbar-spacer" />
        
        <Button variant="outline" size="sm" onClick={downloadSVG} className="toolbar-btn">
          <Download size={16} /> SVG
        </Button>
        
        <Button variant="outline" size="sm" onClick={downloadPNG} className="toolbar-btn">
          <Download size={16} /> PNG
        </Button>
      </div>
      
      <div className="svg-container" style={{ backgroundColor }}>
        <svg
          ref={svgRef}
          width={canvasWidth}
          height={canvasHeight}
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width={canvasWidth} height={canvasHeight} fill={backgroundColor} />
          
          {/* Dot Grid (Pulli) */}
          {showDots && dotPositions.map((dot, i) => (
            <circle
              key={`dot-${i}`}
              cx={dot.x}
              cy={dot.y}
              r={3}
              fill={strokeColor}
              opacity={0.3}
            />
          ))}
          
          {/* Continuous Snake Body Path - flows through all units */}
          {snakePath.leftPath && animationProgress > 5 && (
            <>
              <path
                d={snakePath.leftPath}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={snakePath.rightPath}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
          
          {/* Snake Head */}
          {showSnakeHead && animationProgress > 0 && (
            <path
              d={generateSnakeHead(canvasWidth / 2, 15, spacing / 70)}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                opacity: Math.min(1, animationProgress / 20)
              }}
            />
          )}
          
          {/* Eye Connections (sikku) - rendered first so flowers appear on top */}
          {showConnections && connections.slice(0, getVisibleCount(connections.length)).map((path, i) => (
            <path
              key={`conn-${i}`}
              d={path}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
            />
          ))}
          
          {/* Flower Units */}
          {petalUnits.slice(0, getVisibleCount(petalUnits.length)).map((unit, i) => (
            <g key={`unit-${i}`} className="flower-unit">
              {/* Four-lobed flower shape */}
              <path
                d={generateFlowerPath(
                  unit.center.x,
                  unit.center.y,
                  actualRadius,
                  lobeAmplitude
                )}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              
              {/* Inner mandala decoration */}
              {showMandala && (
                <path
                  d={generateMandalaDecoration(
                    unit.center.x,
                    unit.center.y,
                    actualRadius * 0.65,
                    mandalaLayers
                  )}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth * 0.6}
                  fill="none"
                  strokeLinecap="round"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
      
      {isAnimating && (
        <div className="animation-progress">
          <div className="progress-bar" style={{ width: `${animationProgress}%` }} />
        </div>
      )}
    </div>
  );
  
  // Right sidebar content
  const rightSidebarContent = (
    <>
      <GeneratorSection title="Pattern Properties" icon={<Info size={18} />}>
        <PatternProperty label="Total Flower Units" value={totalUnits} />
        <PatternProperty label="Main Body Units" value={mainBodyUnits} />
        <PatternProperty label="Leg Units" value={legUnits} />
        <PatternProperty label="Dot Grid Points" value={totalDots} />
        <PatternProperty label="Eye Connections" value={connections.length} />
        <PatternProperty label="Grid Columns" value={placementMatrix[0]?.length || 5} />
        <PatternProperty label="Grid Rows" value={placementMatrix.length} />
        <PatternProperty label="Symmetry" value="Vertical Mirror" />
      </GeneratorSection>
      
      <GeneratorSection title="Pattern Structure" icon={<Lightbulb size={18} />}>
        <div className="formula-section">
          <h4>Flower Units</h4>
          <p className="formula-desc">4-lobed clover shapes with outward-curving petals</p>
        </div>
        
        <div className="formula-section">
          <h4>Eye Connections (Sikku)</h4>
          <p className="formula-desc">Almond-shaped curves connecting adjacent flowers</p>
        </div>
        
        <div className="formula-section">
          <h4>Mandala Decoration</h4>
          <p className="formula-desc">8-pointed star pattern inside each flower</p>
        </div>
        
        <div className="formula-section">
          <h4>Grid Layout</h4>
          <p className="formula-desc">Spacing: {spacing}px, Radius: {actualRadius.toFixed(1)}px</p>
        </div>
      </GeneratorSection>
      
      <GeneratorSection title="Placement Matrix" icon={<Grid3X3 size={18} />}>
        <div className="matrix-display">
          {placementMatrix.map((row, i) => (
            <div key={i} className="matrix-row">
              {row.map((cell, j) => (
                <span
                  key={j}
                  className={`matrix-cell ${cell === 1 ? 'active' : ''}`}
                  onClick={() => {
                    const newMatrix = [...placementMatrix];
                    newMatrix[i] = [...newMatrix[i]];
                    newMatrix[i][j] = cell === 1 ? 0 : 1;
                    setPlacementMatrix(newMatrix);
                  }}
                >
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="matrix-hint">Click cells to toggle (1=flower, 0=empty)</p>
      </GeneratorSection>
      
      <ProTipsPanel
        tips={[
          "Pulli Kolam uses dots as anchor points for curves",
          "Each flower loops around 4 dots in a diamond",
          "Adjacent flowers share eye-shaped connections",
          "Traditional patterns have perfect bilateral symmetry",
          "Click the matrix to customize the pattern shape"
        ]}
      />
    </>
  );
  
  return (
    <GeneratorLayout
      leftSidebar={leftSidebarContent}
      canvas={canvasContent}
      rightSidebar={rightSidebarContent}
      className="snake-rangavalli-page"
    />
  );
};

export default SnakeRangavalliPage;
