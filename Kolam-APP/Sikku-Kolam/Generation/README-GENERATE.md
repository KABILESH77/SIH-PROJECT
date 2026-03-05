# Kolam Generation Guide

## Quick Start

To generate kolam patterns, you have two options:

### Option 1: Using the Standalone Script (Recommended)

```bash
cd Generation
npx tsx run-generate.ts [size] [type]
```

Examples:
```bash
npx tsx run-generate.ts 7 1d
npx tsx run-generate.ts 5 diamond
npx tsx run-generate.ts 10 lotus
```

### Option 2: Using the Next.js API Route

Start the Next.js dev server:
```bash
cd Generation
npm run dev
```

Then access the API endpoint:
```
http://localhost:3000/api/generate-Kolams?type=1d&size=7
```

The generated SVG files will be saved in the `Generation` folder.

## Generated Files

- SVG files are saved as: `kolam-{type}-size{size}-{timestamp}.svg`
- Files are saved in the `Generation` directory
- Patterns match the reference images in `drawings.png`

## Pattern Types

- `1d` - 1D symmetric kolam (default)
- `diamond` - Diamond pattern kolam
- `lotus` - Lotus pattern kolam  
- `star` - Star pattern kolam

## Size Parameter

- Minimum: 5
- Maximum: 128
- Default: 7



