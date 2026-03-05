# Kolam Generator Input Parameters Guide

This document provides detailed information about each input field/parameter in the various Kolam generators. Understanding these parameters will help you create the exact patterns you desire.

---

## Table of Contents

1. [Aipan Art Generator](#1-aipan-art-generator)
2. [Alpona Generator](#2-alpona-generator)
3. [Mandala Generator](#3-mandala-generator)
4. [Muggu/Kolam Patterns (Advanced Curves)](#4-muggukolam-patterns-advanced-curves)
5. [Hridaya Kolam Generator](#5-hridaya-kolam-generator)
6. [Kambi Kolam Generator](#6-kambi-kolam-generator)
7. [Ther (Chariot) Kolam Generator](#7-ther-chariot-kolam-generator)
8. [Flower Mandala Kolam Generator](#8-flower-mandala-kolam-generator)
9. [Jothi Kolam Generator](#9-jothi-kolam-generator)
10. [Aripan Animator (Kolam Animator)](#10-aripan-animator-kolam-animator)
11. [Sikku Kolam Generator](#11-sikku-kolam-generator)

---

## 1. Aipan Art Generator

**File:** `Aipan-Kolam/aipan_art_generator.py`

Aipan is a traditional folk art from the Kumaon region of Uttarakhand, India. This generator creates authentic Aipan patterns using mathematical formulas.

### Global Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `size` | int | 1000 | Canvas resolution in pixels | Higher resolution, more detail, larger file size | Lower resolution, less detail, smaller file |
| `background_color` | str | `#8B0000` | Background color (traditional Aipan red) | N/A (color value) | N/A (color value) |

### Circle & Dot Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `radius` | float | varies | Circle/ring radius | Larger circles, more spread out | Smaller circles, more compact |
| `num_dots` | int | varies | Number of dots in a ring | More dots, denser ring pattern | Fewer dots, sparser pattern |
| `dot_radius` | float | 0.012 | Size of individual dots | Larger, more visible dots | Smaller, finer dots |
| `start_angle` | float | 0 | Starting angle for dot placement (radians) | Rotates entire ring clockwise | Rotates ring counter-clockwise |

### Petal Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `num_petals` | int | varies | Number of petals in ring | More petals, fuller floral look | Fewer petals, more open design |
| `petal_length` | float | varies | Length of each petal | Longer, more elongated petals | Shorter, compact petals |
| `petal_width` | float | varies | Width of each petal | Wider, rounder petals | Thinner, more pointed petals |
| `fill` | bool | True | Whether to fill the petal | Solid colored petals | Outline only petals |

### Lotus Petal Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `inner_radius` | float | varies | Inner starting radius of lotus petals | Petals start further from center | Petals start closer to center |
| `outer_radius` | float | varies | Outer extent of lotus petals | Longer petals reaching outward | Shorter petals |
| `petal_width` | float | π/8 | Angular width of each petal | Wider, overlapping petals | Narrower, separated petals |

### Geometric Pattern Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `linewidth` | float | 2 | Stroke width for lines | Thicker, bolder lines | Thinner, more delicate lines |

### Spiral Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `start_radius` | float | varies | Starting radius of spiral | Spiral starts further from center | Spiral starts closer to center |
| `end_radius` | float | varies | Ending radius of spiral | Spiral extends further outward | Spiral is more compact |
| `num_turns` | float | 2 | Number of complete rotations | More turns, tighter spiral | Fewer turns, looser spiral |

---

## 2. Alpona Generator

**File:** `Alpona-main/alponagen.py`

Fractal-based mathematical generation of Alpona/Mandala style images from West Bengal.

### Main Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `width` | int | 1024 | Canvas width in pixels | Wider canvas, more horizontal space | Narrower canvas |
| `height` | int | 1024 | Canvas height in pixels | Taller canvas, more vertical space | Shorter canvas |
| `n_layers` | int | 15-25 (random) | Number of decorative layers | More intricate, complex patterns | Simpler patterns with fewer elements |
| `base_radius` | float | min(w,h)/2.2 | Base radius for the design | Larger central design | Smaller central design with more margin |

### Layer Style Parameters

| Style Type | Description | Effect of Increase | Effect of Decrease |
|------------|-------------|-------------------|-------------------|
| **Filled Styles** | | | |
| `draw_triangles_filled` | Solid triangular patterns | More triangular elements | Fewer triangles |
| `draw_circles_filled` | Solid circular elements | More/larger circles | Fewer/smaller circles |
| `draw_spiral` | Spiral decorations | Tighter, more turns in spiral | Looser spiral |
| `draw_sunburst_filled` | Sun ray patterns | More rays, denser sunburst | Fewer rays |
| `draw_petals_filled` | Filled flower petals | More petals | Fewer petals |
| `draw_checkerboard` | Alternating pattern | Finer checkerboard grid | Coarser grid |
| `draw_lotus_petals_filled` | Lotus-style petals | More lotus petals | Fewer petals |
| `draw_braid` | Braided patterns | Tighter braid weave | Looser weave |
| `draw_sprouts` | Decorative sprout motifs | More sprout elements | Fewer sprouts |
| **Outlined Styles** | | | |
| `draw_triangles_outlined` | Triangle outlines | More triangle outlines | Fewer outlines |
| `draw_circles_outlined` | Circle outlines | More circle rings | Fewer rings |
| `draw_tesselation` | Tessellated patterns | Finer tessellation | Coarser patterns |
| `draw_petals_outlined` | Petal outlines | More petal outlines | Fewer outlines |
| `draw_radial_lines` | Lines radiating from center | More radial lines | Fewer lines |
| `draw_sunburst_outlined` | Sunburst outlines | More rays | Fewer rays |
| `draw_concentric_rings` | Concentric circle rings | More rings | Fewer rings |
| `draw_lotus_petals_outlined` | Lotus petal outlines | More lotus outlines | Fewer outlines |

---

## 3. Mandala Generator

**File:** `mandala-art/mandala_generator.py`

Mathematical mandala generator supporting Rose curves, Spirographs, and Gielis Superformula.

### Rose Curve Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `a` | float | 1.0 | Amplitude/size of the rose | Larger rose pattern | Smaller rose pattern |
| `k` | float | 7 | Petal multiplier (number of petals) | More petals (if k is odd: k petals, if k is even: 2k petals) | Fewer petals |
| `use_sin` | bool | False | Use sin instead of cos | Rotates the pattern by 90°/k | Standard orientation |
| `repeats` | int | 12 | Number of rotated copies | More overlapping copies, denser pattern | Fewer copies, sparser |
| `scale` | float | 1.0 | Overall size multiplier | Larger overall pattern | Smaller pattern |
| `rotate_offset` | float | 0.0 | Initial rotation offset | Rotates entire mandala | Changes starting position |

### Epitrochoid (Spirograph) Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `R` | float | 5.0 | Fixed circle radius | Larger base pattern, more loops | Smaller base pattern |
| `r` | float | 3.0 | Rolling circle radius | Changes loop size and count | Different loop pattern |
| `d` | float | 5.0 | Distance from rolling circle center | More pronounced loops, spikier | Smoother, rounder curves |
| `repeats` | int | 12 | Number of rotated copies | More overlapping, denser mandala | Fewer copies |

**Note:** The ratio R:r determines the number of loops. Simple ratios (like 3:1) create simpler patterns.

### Hypotrochoid Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `R` | float | 5.0 | Outer circle radius | Larger pattern | Smaller pattern |
| `r` | float | 3.0 | Inner rolling circle radius | Changes pattern complexity | Different number of cusps |
| `d` | float | 5.0 | Drawing point distance | More pointed cusps | Rounder inner loops |

**Special Cases:**
- R/r = 3 → Creates a **deltoid** (3-pointed)
- R/r = 4 → Creates an **astroid** (4-pointed star)

### Superformula (Gielis) Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `m` | float | 6.0 | Symmetry factor (number of lobes) | More lobes/points | Fewer lobes |
| `n1` | float | 0.3 | First shape parameter | Rounder overall shape | More star-like, pointed |
| `n2` | float | 1.7 | Second shape parameter | Affects lobe width | Changes lobe sharpness |
| `n3` | float | 1.7 | Third shape parameter | Affects lobe depth | Changes concavity |
| `a` | float | 1.0 | Horizontal scaling | Horizontally stretched | Compressed horizontally |
| `b` | float | 1.0 | Vertical scaling | Vertically stretched | Compressed vertically |
| `repeats` | int | 12 | Number of rotated copies | Denser mandala | Simpler mandala |

**Tip:** Small n1 values (0.1-0.5) create star-like shapes. Equal n2 and n3 create symmetric lobes.

### Visual Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `linewidth` | float | 1.2 | Line thickness | Bolder lines | Finer lines |
| `alpha` | float | 0.95 | Opacity (0-1) | More opaque | More transparent |
| `bgcolor` | str | "#0f0520" | Background color | N/A | N/A |
| `dpi` | int | 300 | Output resolution | Higher quality export | Lower quality, smaller file |

---

## 4. Muggu/Kolam Patterns (Advanced Curves)

**File:** `muggu-kolam/advanced_kolam_patterns.py`

Mathematical curve generators for kolam patterns including Epicycloid, Hypocycloid, Maurer Rose, and Butterfly curves.

### Epicycloid Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `R` | float | 4.0 | Fixed circle radius | Larger base circle | Smaller base circle |
| `r` | float | 1.0 | Rolling circle radius | More cusps if R/r is integer | Fewer cusps |
| `num_points` | int | 1000 | Curve resolution | Smoother curve | More jagged curve |
| `center` | tuple | (0,0) | Center position | Moves pattern | Changes position |

**Note:** Number of cusps = R/r (when integer)

### Hypocycloid Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `R` | float | 5.0 | Outer circle radius | Larger pattern | Smaller pattern |
| `r` | float | 1.0 | Inner circle radius | Different cusp count | Changes geometry |
| `num_points` | int | 1000 | Resolution | Smoother rendering | Faster but coarser |

### Maurer Rose Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `n` | int | 6 | Rose petal count | More petals in base rose | Fewer petals |
| `d` | int | 71 | Angle step in degrees | Changes geometric pattern dramatically | Different pattern |
| `radius` | float | 2.0 | Overall size | Larger pattern | Smaller pattern |
| `num_points` | int | 360 | Number of connected points | More intricate pattern | Simpler pattern |

**Tip:** Try prime numbers for `d` (like 71, 97, 137) for interesting patterns.

### Butterfly Curve Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `scale` | float | 1.0 | Size multiplier | Larger butterfly | Smaller butterfly |
| `num_points` | int | 2000 | Curve resolution | Smoother wings | Coarser rendering |
| `center` | tuple | (0,0) | Position | Moves the butterfly | Changes position |

### Lotus Mandala Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `petals` | int | 8 | Petals per layer | More petals, fuller look | Fewer petals, more open |
| `layers` | int | 3 | Number of petal layers | More intricate, layered design | Simpler design |
| `radius` | float | 3.0 | Overall size | Larger lotus | Smaller lotus |

### Rangoli Star Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `n_points` | int | 8 | Star points | More pointed star | Fewer points |
| `layers` | int | 4 | Nested star layers | More concentric stars | Fewer layers |
| `radius` | float | 3.0 | Outer radius | Larger rangoli | Smaller rangoli |

---

## 5. Hridaya Kolam Generator

**File:** `hridaya-kolam/kolam_generator.py`

Generates Hridaya Kolam using modular arithmetic sequences with radial symmetry.

### Core Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `m` | int | required | Dots per arm (sequence length) | More dots per arm, larger pattern | Fewer dots, simpler pattern |
| `n` | int | required | Number of arms (radial divisions) | More arms, higher symmetry | Fewer arms, simpler symmetry |

**Important:** `m` and `n` must be **coprime** (gcd(m,n) = 1) for the pattern to work correctly.

### Connection Style Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `curve_direction` | str | 'outward' | Curve bulging direction | N/A | N/A |
| `curvature` | float | 0.3 | Bezier curve intensity | More curved, rounded connections | Straighter lines |

### Visual Examples by m,n values:
- `m=5, n=2` → Simple 5-arm pattern
- `m=7, n=3` → 7-arm with 3-fold crossing
- `m=11, n=4` → Complex 11-arm pattern
- `m=13, n=5` → Intricate 13-arm design

---

## 6. Kambi Kolam Generator

**File:** `mandala-art/kambi_kolam.py`

Generates Kambi (thread/line) Kolam using graph theory and Eulerian circuits.

### Grid Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `rows` | int | required | Number of dot rows | Taller grid, more complex paths | Shorter grid, simpler |
| `cols` | int | required | Number of dot columns | Wider grid, more paths | Narrower grid |
| `dot_spacing` | float | 1.0 | Distance between dots | More spread out pattern | More compact pattern |

### Pattern Types

| Pattern | Description | Complexity |
|---------|-------------|------------|
| Pattern 1 | Simple meander (traditional Sikku) | Low |
| Pattern 2 | Diagonal connections | Medium |
| Pattern 3 | Mixed horizontal, vertical, and selective diagonals | Medium-High |
| Pattern 4 | Wave pattern with curves | Medium |
| Pattern 5 | Complex interlocking with multiple loops | High |

### Path Smoothing

| Parameter | Type | Description | Effect of Increase | Effect of Decrease |
|-----------|------|-------------|-------------------|-------------------|
| Bezier smoothing | - | Converts angular paths to curves | Smoother, more organic look | More geometric, angular |

---

## 7. Ther (Chariot) Kolam Generator

**File:** `mandala-art/ther_kolam_generator.py`

Generates a Ther (Chariot) Kolam using a pyramid dot grid structure.

### Grid Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `base` | int | 15 | Base width (dots in bottom row) | Wider chariot base | Narrower chariot |
| `rows` | int | 8 | Number of pyramid rows | Taller chariot hull | Shorter chariot |
| `spacing` | float | 36.0 | Distance between dots (pixels) | Larger overall pattern | More compact pattern |

### Hull Parameters

| Parameter | Description | Effect of Increase | Effect of Decrease |
|-----------|-------------|-------------------|-------------------|
| Hull offset | Outward offset from dots | More rounded hull edges | Tighter hull around dots |
| Apex height | Top point extension | Taller, more pointed top | Flatter top |

### Interior Loop Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| Control distance `k` | float | spacing * 0.25 | Bezier curve control point distance | Rounder, more curved loops | Tighter, more angular loops |

### Wheel Parameters

| Element | Description |
|---------|-------------|
| Wheel position | Automatically aligned under left and right masses |
| Wheel radius | Proportional to spacing |

---

## 8. Flower Mandala Kolam Generator

**File:** `mandala-art/flower_mandala_kolam.py`

Real-time step-by-step drawing of a 10-petal flower kolam (mandala) using tkinter.

### Global Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `N` | int | 10 | Number of petals (radial symmetry) | More petals, denser flower | Fewer petals |
| `SCALE` | float | 100.0 | Pixels per unit | Larger drawing | Smaller drawing |
| `DRAW_DELAY` | float | 0.0006 | Animation delay (seconds) | Slower animation | Faster animation |

### Petal Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `a` | float | 1.0 | Petal width parameter | Wider petals | Narrower petals |
| `b` | float | 1.4 | Petal length parameter | Longer petals | Shorter petals |
| `alpha_factor` | float | 2.5 | Shape curvature factor | More curved petal tips | Flatter petals |
| `t_steps` | int | 420 | Petal resolution | Smoother petal edges | Coarser edges |

### Scalloped Border Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `d` | float | 0.03 | Base offset distance | Thicker scalloped border | Thinner border |
| `m` | int | 30 | Scallop frequency | More scallops per petal | Fewer, larger scallops |

### Concentric Ring Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `rings` | list | varies | List of (r0, A, k) tuples | More rings | Fewer rings |
| `r0` | float | varies | Base radius | Larger ring | Smaller ring |
| `A` | float | varies | Sinusoidal amplitude | More wavy ring | Smoother ring |
| `k` | int | varies | Wave frequency | More waves per ring | Fewer waves |
| `radial_strokes` | int | 16 | Decorative radial lines | More radial decorations | Fewer decorations |

### Spiral Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `a` | float | 0.01 | Starting radius | Spiral starts larger | Spiral starts tighter |
| `b` | float | 0.025 | Growth rate | Faster expanding spiral | Tighter spiral |
| `rotations` | float | 2.5 | Number of turns | More spiral turns | Fewer turns |
| `samples` | int | 320 | Curve resolution | Smoother spiral | Coarser spiral |

### Outer Lace Ring Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `R0` | float | 5.0 | Base radius | Larger outer ring | Smaller ring |
| `A` | float | 0.2 | Wave amplitude | More pronounced waves | Subtler waves |
| `m` | int | 60 | Wave frequency | More waves around ring | Fewer waves |
| `samples` | int | 1200 | Resolution | Smoother curve | Coarser curve |

---

## 9. Jothi Kolam Generator

**File:** `Jothi-Kolam/backend/kolam_generator.py`

Generates authentic Jothi (lamp) Kolam patterns as SVG with unique variations.

### Global Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `size` | int | 500 | Canvas size in pixels | Larger output | Smaller output |
| `variation` | float | random | Randomization seed (0-1) | N/A (random) | N/A |

### Pattern Types

| Pattern | Description |
|---------|-------------|
| **Diya (Lamp)** | Traditional oil lamp with integrated flame |
| **Lotus Mandala** | Layered lotus with teardrop petals |
| **Diamond Lotus** | Rotated square frame with lotus center |
| **Floral Swirl** | Curved flowing petals with dots |
| **Star Geometric** | Nested geometric shapes with flower center |

### Teardrop/Petal Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `width` | float | varies | Petal width | Wider, rounder petals | Narrower petals |
| `height` | float | varies | Petal length | Longer petals | Shorter petals |
| `angle` | float | 0 | Rotation angle (radians) | Rotates petal | Changes orientation |
| `smoothness` | float | 1.2 | Curve smoothness factor | Smoother, more rounded curves | Sharper curves |

### Lotus Petal Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `curve_factor` | float | 1.4 | How much petals curve outward | More bulging, rounded petals | Flatter petals |

### Flame Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `width` | float | varies | Flame width | Wider flame | Narrower flame |
| `height` | float | varies | Flame height | Taller flame | Shorter flame |
| `flicker` | float | 0 | Randomness in flame shape | More flickering look | Steady flame |

### Diya Base Styles

| Style | Description |
|-------|-------------|
| 0 | Classic bowl shape |
| 1 | Deeper bowl |
| 2 | Wide shallow bowl |

### Scallop Border Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `scallops` | int | varies | Number of scallops | More, smaller scallops | Fewer, larger scallops |
| `depth` | float | 0.08 | Scallop indentation depth | Deeper scallops | Shallower scallops |
| `variation` | float | 0 | Random variation | More organic, hand-drawn look | More uniform |

### Curved Petal (S-Curve) Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `length` | float | varies | Petal length | Longer S-curve | Shorter curve |
| `curve` | float | varies | Curvature intensity | More pronounced S-shape | Straighter line |
| `thickness` | float | 1.0 | Line thickness | Thicker petals | Thinner petals |

### Spiral Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `start_r` | float | varies | Starting radius | Spiral starts further out | Starts from center |
| `end_r` | float | varies | Ending radius | Spiral extends further | Shorter spiral |
| `turns` | float | varies | Number of rotations | More spiral coils | Fewer coils |

---

## 10. Aripan Animator (Kolam Animator)

**File:** `Aripan-Gen/kolam_animator.py`

Flask-based animated Aripan/Kolam generator with real-time turtle-style drawing.

### Core Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `n_petals` | int | 8 | Number of petals (4-16) | More petals, fuller design | Fewer petals, simpler |
| `style` | str | 'classic' | Drawing style | N/A | N/A |

### Radii Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `R_outer` | float | 1.0 | Outer boundary radius | Larger overall design | More compact design |
| `R_petal_tip` | float | 0.92 | Petal tip reach | Petals extend further | Shorter petals |
| `R_petal_base` | float | 0.45 | Petal starting radius | Petals start further from center | Petals start closer to center |
| `R_star` | float | 0.65 | Star polygon radius | Larger inner star | Smaller star |
| `R_center` | float | 0.18 | Center circle radius | Larger center decoration | Smaller center |

### Animation Parameters

| Parameter | Type | Description | Effect of Increase | Effect of Decrease |
|-----------|------|-------------|-------------------|-------------------|
| `progress` | float (0-1) | Drawing completion | More of shape drawn | Less drawn |

### Drawing Command Types

| Type | Description |
|------|-------------|
| `dot` | Single point marker |
| `line` | Straight line segment |
| `circle` | Circular shape |
| `bezier` | Curved path |

---

## 11. Sikku Kolam Generator

**File:** `Sikku-Kolam/Generation/generate-kolam.ts`

TypeScript-based Sikku (loop) Kolam generator producing SVG output.

### Core Parameters

| Parameter | Type | Default | Description | Effect of Increase | Effect of Decrease |
|-----------|------|---------|-------------|-------------------|-------------------|
| `size` | int | 7 | Grid size (5-128) | Larger, more complex pattern | Simpler, smaller pattern |
| `type` | str | '1d' | Pattern type | N/A | N/A |

### Pattern Types

| Type | Description | Complexity |
|------|-------------|------------|
| `1d` | Basic 1-dimensional sikku pattern | Low-Medium |
| `diamond` | Diamond-shaped kolam | Medium |
| `lotus` | Lotus-inspired sikku | Medium-High |
| `star` | Star-shaped pattern | Medium-High |

### Size Effects

| Size | Result |
|------|--------|
| 5 | Minimal pattern, quick generation |
| 7 | Standard complexity |
| 9-13 | More intricate patterns |
| 15+ | Highly complex patterns, longer generation |

### SVG Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `background` | str | 'none' | Background color |
| `brush` | str | '#000000' | Stroke color |
| `padding` | int | 20 | Border padding in pixels |

---

## General Tips for All Generators

### Understanding Scale Parameters
- **Increasing scale/radius**: Creates larger patterns with more visual impact
- **Decreasing scale/radius**: Creates more compact, detailed patterns

### Understanding Resolution/Points Parameters
- **Higher resolution**: Smoother curves, but slower generation
- **Lower resolution**: Faster generation, may show angular artifacts

### Understanding Symmetry Parameters
- **Higher symmetry (more petals/arms)**: More intricate, mandala-like patterns
- **Lower symmetry**: Simpler, often more elegant designs

### Color Parameters
- Colors are typically specified as hex codes (e.g., `#FF0000` for red)
- Some generators use RGBA tuples (e.g., `(255, 0, 0, 255)`)

### Animation Parameters
- Delay values control drawing speed
- Higher delays = slower, more visible animation
- Lower delays = faster generation

---

## Quick Reference Table

| Generator | Key Parameters | Primary Use |
|-----------|---------------|-------------|
| **Aipan** | size, radius, num_petals, linewidth | Traditional Uttarakhand patterns |
| **Alpona** | width, height, n_layers | Bengal fractal mandalas |
| **Mandala** | k, R, r, m, n1, n2, n3, repeats | Mathematical spirographs |
| **Muggu** | R, r, n, d, petals, layers | Tamil Nadu kolam curves |
| **Hridaya** | m, n, curvature | Modular arithmetic patterns |
| **Kambi** | rows, cols, pattern type | Thread/line kolams |
| **Ther** | base, rows, spacing | Chariot-shaped kolams |
| **Flower Mandala** | N, a, b, m, scallops | Animated flower mandalas |
| **Jothi** | size, pattern type, curve_factor | Lamp/diya kolams |
| **Aripan** | n_petals, R_* parameters | Animated petal designs |
| **Sikku** | size, type | Loop-based kolams |

---

*Document generated for Kolam-APP project. Last updated: December 2025*
