/**
 * Standalone Kolam Generator Script
 * Generates kolam patterns and saves them as SVG files
 * 
 * Usage:
 *   npm run generate [size] [type]
 *   or
 *   npx tsx generate-kolam-standalone.ts [size] [type]
 * 
 * Examples:
 *   npm run generate 7 1d
 *   npm run generate 5 diamond
 */

import * as fs from 'fs';
import * as path from 'path';

// Import the generator functions - using relative paths
// Note: We need to handle the path aliases used in the project
// For tsx, we can use tsconfig-paths or adjust imports
import { generateKolam1D, generateDiamondKolam, generateLotusKolam, generateStarKolam } from './src/utils/kolamGenerator.js';
import { generateKolamSVG } from './src/utils/svgGenerator.js';

// Get command line arguments
const args = process.argv.slice(2);
const size = args[0] ? parseInt(args[0], 10) : 7;
const type = (args[1] || '1d').toLowerCase();

// Validate size
const validSize = Math.min(Math.max(size, 5), 128);

console.log(`🎨 Generating Kolam: type=${type}, size=${validSize}`);

try {
  // Generate kolam pattern
  let kolam;
  switch (type) {
    case 'diamond':
      kolam = generateDiamondKolam(validSize);
      break;
    case 'lotus':
      kolam = generateLotusKolam(validSize);
      break;
    case 'star':
      kolam = generateStarKolam(validSize);
      break;
    case '1d':
    default:
      kolam = generateKolam1D(validSize);
      break;
  }

  if (!kolam || !kolam.dots?.length || !kolam.curves?.length) {
    throw new Error('Kolam generator returned empty data.');
  }

  console.log('✅ Kolam summary:', {
    width: kolam.dimensions?.width,
    height: kolam.dimensions?.height,
    dots: kolam.dots.length,
    curves: kolam.curves.length,
  });

  // Generate SVG
  const svgContent = generateKolamSVG(kolam, {
    background: 'none',
    brush: '#000000', // Black for visibility
    padding: 20,
  });

  // Create output directory - save in the Generation folder
  const outputDir = __dirname;
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save SVG file
  const fileName = `kolam-${type}-size${validSize}-${Date.now()}.svg`;
  const filePath = path.join(outputDir, fileName);
  fs.writeFileSync(filePath, svgContent, 'utf-8');

  console.log(`💾 Saved Kolam: ${filePath}`);
  console.log(`✅ Successfully generated kolam pattern!`);

} catch (error: any) {
  console.error('❌ Kolam generation failed:', error);
  process.exit(1);
}

