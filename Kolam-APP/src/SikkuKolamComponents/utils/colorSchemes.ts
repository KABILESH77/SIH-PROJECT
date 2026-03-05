/**
 * Color Schemes for Kolam Patterns
 */

export type ColorScheme = 'traditional' | 'diwali' | 'holi' | 'modern';

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  dotColor: string;
}

export const COLOR_SCHEMES: Record<ColorScheme, ColorPalette> = {
  traditional: {
    primary: '#ffffff',      // White
    secondary: '#f0f0f0',    // Light gray
    accent: '#DAA520',       // Gold
    background: '#1a1a1a',   // Dark background
    dotColor: '#ffffff'      // White dots
  },
  diwali: {
    primary: '#dc2626',      // Red
    secondary: '#ea580c',    // Orange
    accent: '#fbbf24',       // Gold
    background: '#fef3c7',    // Light yellow
    dotColor: '#dc2626'      // Red dots
  },
  holi: {
    primary: '#ec4899',      // Pink
    secondary: '#8b5cf6',    // Purple
    accent: '#10b981',       // Green
    background: '#fef3c7',   // Light yellow
    dotColor: '#ec4899'      // Pink dots
  },
  modern: {
    primary: '#3b82f6',      // Blue
    secondary: '#8b5cf6',    // Purple
    accent: '#10b981',       // Green
    background: '#ffffff',   // White
    dotColor: '#3b82f6'      // Blue dots
  }
};

export function getColorForLayer(
  colorScheme: ColorScheme,
  layerIndex: number,
  totalLayers: number
): string {
  const palette = COLOR_SCHEMES[colorScheme];
  const colors = [palette.primary, palette.secondary, palette.accent];
  return colors[layerIndex % colors.length];
}


