/**
 * Generate All Kolam Types Script
 * Generates all available kolam patterns with various sizes
 * 
 * Usage: npx tsx generate-all-kolams.ts
 */

import * as fs from 'fs';
import * as path from 'path';

// Import the generator functions
import { generateKolam1D, generateDiamondKolam, generateLotusKolam, generateStarKolam } from './src/utils/kolamGenerator';
import { generateKolamSVG } from './src/utils/svgGenerator';

// Define kolam types and their sizes
const kolamConfigs = [
  { type: '1d', sizes: [5, 7, 9, 11, 13] },
  { type: 'diamond', sizes: [5, 7, 9] },
  { type: 'lotus', sizes: [5, 7, 9] },
  { type: 'star', sizes: [5, 7, 9] },
];

async function generateAllKolams() {
  const outputDir = __dirname;
  let successCount = 0;
  let errorCount = 0;

  console.log('🎨 Starting generation of all kolam types...\n');

  for (const config of kolamConfigs) {
    const { type, sizes } = config;
    console.log(`\n📐 Generating ${type.toUpperCase()} kolams:`);

    for (const size of sizes) {
      try {
        const validSize = Math.min(Math.max(size, 5), 128);
        console.log(`  ⏳ Generating ${type} kolam (size: ${validSize})...`);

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

        // Generate SVG
        const svgContent = generateKolamSVG(kolam, {
          background: 'none',
          brush: '#000000', // Black for visibility
          padding: 20,
        });

        // Save SVG file
        const fileName = `kolam-${type}-size${validSize}-${Date.now()}.svg`;
        const filePath = path.join(outputDir, fileName);
        fs.writeFileSync(filePath, svgContent, 'utf-8');

        console.log(`  ✅ Saved: ${fileName} (${kolam.dots.length} dots, ${kolam.curves.length} curves)`);
        successCount++;

        // Small delay to avoid timestamp collisions
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error: any) {
        console.error(`  ❌ Failed to generate ${type} kolam (size: ${size}):`, error.message);
        errorCount++;
      }
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`✅ Generation complete!`);
  console.log(`   Success: ${successCount} kolams`);
  console.log(`   Errors: ${errorCount} kolams`);
  console.log(`   Files saved in: ${outputDir}`);
  console.log('='.repeat(60));
}

// Run the generator
generateAllKolams().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});



