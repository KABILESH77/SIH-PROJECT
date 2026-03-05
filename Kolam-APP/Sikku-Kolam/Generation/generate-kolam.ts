#!/usr/bin/env node
/**
 * Standalone Kolam Generator Script
 * Generates kolam patterns and saves them as SVG files
 * 
 * Usage:
 *   npx tsx generate-kolam.ts [size] [type]
 *   or
 *   node --loader ts-node/esm generate-kolam.ts [size] [type]
 * 
 * Examples:
 *   npx tsx generate-kolam.ts 7 1d
 *   npx tsx generate-kolam.ts 5 diamond
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Import the generator functions
import { generateKolam1D, generateDiamondKolam, generateLotusKolam, generateStarKolam } from './src/utils/kolamGenerator.js';
import { generateKolamSVG } from './src/utils/svgGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get command line arguments
const args = process.argv.slice(2);
const size = args[0] ? parseInt(args[0], 10) : 7;
const type = args[1]?.toLowerCase() || '1d';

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

  // Create output directory
  const outputDir = path.join(__dirname, 'Generation');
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



