# Aipan Art Generator - Mathematical Approach

Generate authentic **Aipan art** (traditional folk art from Kumaon, Uttarakhand) using pure mathematics and Python.

## Overview

Aipan is a ritualistic folk art practiced in Uttarakhand, India. It features intricate geometric patterns, sacred symbols, and radial symmetry drawn with rice paste on red ochre background. This project mathematically recreates these beautiful patterns.

## Features

✨ **Authentic Patterns**:
- Concentric mandala designs
- Lotus petal rings (8, 12, 16-fold symmetry)
- Sacred symbols (Om, Hexagram, Swastik, Footprints)
- Decorative borders (zigzag, scallop, dots, hatching)
- Square and circular compositions

🎨 **Traditional Colors**:
- Deep red/maroon background
- White/cream patterns
- Gold/yellow accents (for Ganesha motifs)

🔢 **Mathematical Elements**:
- Polar coordinate transformations
- Radial symmetry generation
- Bezier curves for complex shapes
- Parametric equations for petals
- Rose curves and Archimedean spirals

## Installation

```bash
# Install required packages
pip install numpy matplotlib
```

## Usage

### Generate All Styles
```python
python aipan_art_generator.py
```

This generates 6 different Aipan art styles:
1. `aipan_mandala_classic.png` - Classic mandala with footprints
2. `aipan_mandala_om.png` - Om-centered mandala
3. `aipan_square_footprints.png` - Square design with footprints
4. `aipan_square_om.png` - Square design with Om
5. `aipan_circular_plate.png` - Circular plate style
6. `aipan_mandala_ganesha.png` - Ganesha-inspired mandala

### Custom Generation

```python
from aipan_art_generator import AipanArtGenerator

# Create generator
gen = AipanArtGenerator(background_color='#8B0000')

# Generate specific style
gen.generate_mandala_aipan('classic')
gen.save('my_aipan.png', dpi=300)
gen.show()
```

### Create Custom Patterns

```python
gen = AipanArtGenerator()
gen.setup_canvas()

# Add individual elements
gen.draw_hexagram((0, 0), 0.3)
gen.draw_lotus_ring((0, 0), 0.35, 0.55, num_petals=12)
gen.draw_dot_ring((0, 0), 0.6, num_dots=24)
gen.draw_om_symbol((0, 0), 0.15)

gen.show()
```

## Pattern Elements

### Sacred Symbols
- **Om (ॐ)**: Sacred Hindu symbol
- **Hexagram**: Star of David pattern (common in Aipan)
- **Swastik**: Ancient sacred symbol
- **Footprints**: Laxmi's feet (Charan Paduka) - symbol of prosperity

### Geometric Patterns
- **Lotus Petals**: Multiple layers with varying symmetry
- **Concentric Circles**: Decorative rings
- **Spirals**: Archimedean spirals
- **Zigzag Borders**: Traditional border patterns
- **Hatching**: Radial line patterns
- **Scalloped Rings**: Wave-like decorative rings

### Decorative Elements
- **Dot Rings**: Circular arrangements of dots
- **Teardrops**: Radially arranged teardrop shapes
- **Fan Patterns**: Ray patterns emanating from points
- **Floral Motifs**: Stylized flowers

## Mathematical Foundations

### Core Transformations

**Polar to Cartesian:**
```
x = r × cos(θ)
y = r × sin(θ)
```

**Radial Symmetry:**
```
θᵢ = θ₀ + (2π × i) / n
```

**Lotus Petal Formula:**
```
r(θ) = r_inner + (r_outer - r_inner) × cos²(θ × π / (2 × petal_width))
```

**Archimedean Spiral:**
```
r = a + b × θ
```

See `mathematical_formulas.md` for complete documentation.

## Traditional Color Scheme

```python
AIPAN_RED = '#8B0000'        # Dark red/maroon background
AIPAN_DEEP_RED = '#6B0F1A'   # Deeper red variation
AIPAN_WHITE = '#FFFEF0'      # Cream white for patterns
AIPAN_YELLOW = '#DAA520'     # Golden yellow accents
AIPAN_ORANGE = '#FF8C00'     # Orange accents
```

## Examples

### Mandala Styles

**Classic Mandala** (`style='classic'`):
- Zigzag outer border
- Lotus petal rings
- Hexagram center
- Footprints in middle

**Om Mandala** (`style='om'`):
- Scalloped border
- Hatched decorative rings
- Fan patterns
- Om symbol in center

**Ganesha Mandala** (`style='ganesha'`):
- Spiral outer ring
- Multiple lotus layers
- Yellow and white color combination
- Circular center (representing Ganesha)

### Square Designs

**Square Aipan** (`motif='footprints'`):
- Decorative square borders
- Floral corner elements
- Central mandala
- Corner footprints

## Customization

### Adjust Symmetry
```python
# 8-fold symmetry
gen.draw_lotus_ring(center, 0.35, 0.55, num_petals=8)

# 16-fold symmetry
gen.draw_lotus_ring(center, 0.35, 0.55, num_petals=16)
```

### Change Colors
```python
# Custom color scheme
gen = AipanArtGenerator(background_color='#4A0E0E')
gen.draw_lotus_ring(center, 0.35, 0.55, num_petals=12, color='#FFD700')
```

### Create Layered Patterns
```python
# Layer multiple decorative rings
radii = [0.9, 0.85, 0.8, 0.75, 0.7]
gen.draw_concentric_circles((0, 0), radii)
```

## Output Options

```python
# High-resolution PNG
gen.save('aipan.png', dpi=300)

# Different formats
gen.save('aipan.pdf', dpi=300)  # Vector format
gen.save('aipan.svg', dpi=300)  # SVG format

# Display in window
gen.show()
```

## Class Structure

```
AipanArtGenerator
├── Basic Primitives
│   ├── draw_circle()
│   ├── draw_dot()
│   └── draw_concentric_circles()
├── Patterns
│   ├── draw_dot_ring()
│   ├── draw_petal_ring()
│   ├── draw_lotus_ring()
│   └── draw_spiral_ring()
├── Sacred Symbols
│   ├── draw_om_symbol()
│   ├── draw_hexagram()
│   ├── draw_footprints()
│   └── draw_swastik()
├── Borders
│   ├── draw_zigzag_border()
│   ├── draw_scallop_ring()
│   └── draw_square_border()
└── Complete Patterns
    ├── generate_mandala_aipan()
    ├── generate_square_aipan()
    └── generate_circular_plate_aipan()
```

## Mathematical Principles

The generator uses several mathematical concepts:

1. **Polar Coordinates**: All radial patterns
2. **Trigonometric Functions**: Sine/cosine for periodic patterns
3. **Parametric Equations**: Petal and leaf shapes
4. **Bezier Curves**: Complex curves (Om symbol)
5. **Rotation Matrices**: Radial symmetry
6. **Rose Curves**: Petal variations
7. **Archimedean Spirals**: Decorative spirals

## Cultural Significance

Aipan art is traditionally drawn:
- During festivals (Diwali, Makar Sankranti)
- For welcoming guests
- At thresholds and sacred spaces
- On plates for offerings
- As floor decorations

Common motifs represent:
- **Footprints**: Goddess Laxmi (wealth and prosperity)
- **Om**: Divine sound and spiritual unity
- **Lotus**: Purity and enlightenment
- **Hexagram**: Balance and harmony

## License

MIT License - Feel free to use and modify for your projects.

## Contributing

Contributions welcome! Areas for expansion:
- More sacred symbols (Ganesha details, Trishul, etc.)
- Color gradient variations
- Animation of pattern drawing
- 3D projections of patterns
- Additional regional variations

## References

- Traditional Aipan patterns from Kumaon region
- Sacred geometry principles
- Mathematical curve generation
- Hindu iconography

---

**Generated with ❤️ using Mathematics and Python**

*Preserving traditional art through code*
