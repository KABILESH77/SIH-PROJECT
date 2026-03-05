/**
 * Standalone Kolam Generator Script
 * This script generates kolam patterns using the existing generator code
 * 
 * Usage: npx tsx run-generate.ts [size] [type]
 * Example: npx tsx run-generate.ts 7 1d
 */

import * as fs from 'fs';
import * as path from 'path';

// We'll need to handle the path aliases - tsx should read tsconfig.json
// But if that doesn't work, we can use a workaround

async function main() {
  try {
    console.log('Starting kolam generation...');
    // Dynamic import to handle path aliases - tsx should read tsconfig.json
    const kolamGenerator = await import('./src/utils/kolamGenerator');
    const svgGenerator = await import('./src/utils/svgGenerator');
    console.log('Imports successful');

    const { generateKolam1D, generateDiamondKolam, generateLotusKolam, generateStarKolam } = kolamGenerator;
    const { generateKolamSVG } = svgGenerator;

    // Get command line arguments
    const args = process.argv.slice(2);
    const size = args[0] ? parseInt(args[0], 10) : 7;
    const type = (args[1] || '1d').toLowerCase();

    // Validate size
    const validSize = Math.min(Math.max(size, 5), 128);

    console.log(`🎨 Generating Kolam: type=${type}, size=${validSize}`);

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

    // Save in the Generation folder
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
    if (error.message) {
      console.error('Error details:', error.message);
    }
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  }
}

main();

