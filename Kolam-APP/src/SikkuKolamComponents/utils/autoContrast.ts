/**
 * Auto-Contrast System for Canvas Drawing
 * Automatically adjusts stroke colors based on background for optimal visibility
 */

/**
 * Calculate luminance of a color (0-255 scale)
 * Uses relative luminance formula: 0.299*R + 0.587*G + 0.114*B
 */
function getLuminance(color: string): number {
  // Handle hex colors
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }
  
  // Handle rgb/rgba colors
  const rgbMatch = color.match(/\d+/g);
  if (rgbMatch && rgbMatch.length >= 3) {
    const r = parseInt(rgbMatch[0]);
    const g = parseInt(rgbMatch[1]);
    const b = parseInt(rgbMatch[2]);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }
  
  // Default to medium gray if parsing fails
  return 128;
}

/**
 * AutoColor - Automatically selects optimal stroke color based on background
 * @param elementColor - Original color of the element (may be ignored if auto-contrast is enabled)
 * @param backgroundColor - Background color to contrast against
 * @param contrastThreshold - Luminance threshold (default: 150)
 * @returns Optimal color for visibility (#000000 for dark, #FFFFFF for light)
 */
export function AutoColor(
  elementColor: string,
  backgroundColor: string,
  contrastThreshold: number = 150
): string {
  const bgLuminance = getLuminance(backgroundColor);
  
  // If background is light (luminance > threshold), use dark stroke
  // If background is dark (luminance <= threshold), use light stroke
  return bgLuminance > contrastThreshold ? '#000000' : '#FFFFFF';
}

/**
 * Get background color from canvas or container element
 * @param element - Canvas or container element
 * @returns Background color as hex string
 */
export function getBackgroundColor(element: HTMLElement | null): string {
  if (!element) return '#FFFFFF'; // Default to white
  
  // Try to get computed background color
  const computedStyle = window.getComputedStyle(element);
  const bgColor = computedStyle.backgroundColor;
  
  // If we have a valid color, return it
  if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
    // Convert rgb/rgba to hex if needed
    if (bgColor.startsWith('rgb')) {
      const rgbMatch = bgColor.match(/\d+/g);
      if (rgbMatch && rgbMatch.length >= 3) {
        const r = parseInt(rgbMatch[0]).toString(16).padStart(2, '0');
        const g = parseInt(rgbMatch[1]).toString(16).padStart(2, '0');
        const b = parseInt(rgbMatch[2]).toString(16).padStart(2, '0');
        return `#${r}${g}${b}`;
      }
    }
    return bgColor;
  }
  
  // Check parent element
  const parent = element.parentElement;
  if (parent) {
    return getBackgroundColor(parent);
  }
  
  // Default fallback
  return '#FFFFFF';
}

/**
 * Enhanced AutoColor with high contrast mode support
 * @param elementColor - Original color
 * @param backgroundColor - Background color
 * @param highContrast - Whether high contrast mode is enabled
 * @param contrastThreshold - Luminance threshold
 * @returns Optimal color with optional high contrast adjustments
 */
export function AutoColorEnhanced(
  elementColor: string,
  backgroundColor: string,
  highContrast: boolean = false,
  contrastThreshold: number = 150
): string {
  const baseColor = AutoColor(elementColor, backgroundColor, contrastThreshold);
  
  // In high contrast mode, ensure maximum contrast
  if (highContrast) {
    const bgLuminance = getLuminance(backgroundColor);
    // Use pure black or white for maximum contrast
    return bgLuminance > contrastThreshold ? '#000000' : '#FFFFFF';
  }
  
  return baseColor;
}

