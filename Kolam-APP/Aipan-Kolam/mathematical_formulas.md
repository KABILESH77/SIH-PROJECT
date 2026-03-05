# Mathematical Formulas Behind Aipan Art Generation

## 1. Coordinate Systems

### Polar to Cartesian Conversion
The fundamental transformation used throughout:
```
x = r × cos(θ)
y = r × sin(θ)
```
Where:
- `r` = radius (distance from center)
- `θ` = angle in radians
- `(x, y)` = Cartesian coordinates

### Radial Symmetry
For n-fold symmetry (e.g., 6, 8, 12 petals):
```
θᵢ = θ₀ + (2π × i) / n
```
Where `i = 0, 1, 2, ..., n-1`

## 2. Petal and Leaf Shapes

### Lotus Petal Formula
```
r(θ) = r_inner + (r_outer - r_inner) × cos²((θ × π) / (2 × petal_width))
```
This creates the characteristic pointed-tip, rounded-base lotus petal.

### Parametric Petal
Width varies sinusoidally along length:
```
x(t) = length × t
y(t) = width × sin(π × t) × (1 - 0.3t)
```
Where `t ∈ [0, 1]` (taper factor makes tip narrower)

## 3. Spiral Patterns

### Archimedean Spiral
```
r = a + b × θ
```
Where:
- `a` = starting radius
- `b` = growth rate
- `θ` = angle

Parametric form:
```
x = (a + b × θ) × cos(θ)
y = (a + b × θ) × sin(θ)
```

## 4. Border Patterns

### Zigzag Border
```
r(θ) = r_mid + amplitude × sign(mod(i, 2))
```
Alternates between inner and outer radius at regular angular intervals.

### Scalloped Ring (Wave Pattern)
```
r(θ) = r₀ + A × sin(n × θ)
```
Where:
- `r₀` = base radius
- `A` = amplitude (scallop depth)
- `n` = number of scallops

### Diamond Border
Diamond vertices at angle θ:
```
v₁ = (r × cos(θ), r × sin(θ)) + (size × cos(θ), size × sin(θ))
v₂ = (r × cos(θ), r × sin(θ)) + (size/2 × cos(θ + π/2), size/2 × sin(θ + π/2))
v₃ = (r × cos(θ), r × sin(θ)) + (size × cos(θ + π), size × sin(θ + π))
v₄ = (r × cos(θ), r × sin(θ)) + (size/2 × cos(θ - π/2), size/2 × sin(θ - π/2))
```

## 5. Sacred Geometry

### Hexagram (Star of David)
Two equilateral triangles:
- Triangle 1 (pointing up): θ₀ = π/2
- Triangle 2 (pointing down): θ₀ = 3π/2

Vertices for equilateral triangle:
```
vᵢ = (r × cos(θ₀ + 2πi/3), r × sin(θ₀ + 2πi/3))
```
Where `i = 0, 1, 2`

### Swastik (4-fold rotational symmetry)
Main cross arms:
```
Horizontal: x ∈ [-s, s], y = 0
Vertical: x = 0, y ∈ [-s, s]
```

Perpendicular extensions (length = s/2):
```
Top arm: from (0, s) to (s/2, s)
Right arm: from (s, 0) to (s, -s/2)
Bottom arm: from (0, -s) to (-s/2, -s)
Left arm: from (-s, 0) to (-s, s/2)
```

## 6. Rotation Transformations

### 2D Rotation Matrix
To rotate a point (x, y) by angle α around origin:
```
x' = x × cos(α) - y × sin(α)
y' = x × sin(α) + y × cos(α)
```

To rotate around point (cₓ, cᵧ):
```
x' = cos(α) × (x - cₓ) - sin(α) × (y - cᵧ) + cₓ
y' = sin(α) × (x - cₓ) + cos(α) × (y - cᵧ) + cᵧ
```

## 7. Dot Ring Patterns

### Circular Arrangement of Dots
For `n` dots on a circle of radius `r`:
```
xᵢ = cₓ + r × cos(2πi/n)
yᵢ = cᵧ + r × sin(2πi/n)
```
Where `i = 0, 1, 2, ..., n-1`

## 8. Fan/Ray Patterns

### Radial Lines
For `n` lines spread over angle Δθ:
```
θᵢ = θ_center - Δθ/2 + (Δθ × i)/(n-1)
```
Line endpoints:
```
end_xᵢ = cₓ + length × cos(θᵢ)
end_yᵢ = cᵧ + length × sin(θᵢ)
```

## 9. Hatching Patterns

### Radial Hatching
Lines from inner radius to outer radius:
```
θᵢ = 2π × i / n_lines

Start point: (r_inner × cos(θᵢ), r_inner × sin(θᵢ))
End point: (r_outer × cos(θᵢ), r_outer × sin(θᵢ))
```

## 10. Bezier Curves (for Om Symbol)

### Quadratic Bezier
```
B(t) = (1-t)² × P₀ + 2(1-t)t × P₁ + t² × P₂
```
Where `t ∈ [0, 1]` and P₀, P₁, P₂ are control points.

### Cubic Bezier
```
B(t) = (1-t)³ × P₀ + 3(1-t)²t × P₁ + 3(1-t)t² × P₂ + t³ × P₃
```

## 11. Teardrop Shape

### Parametric Teardrop
```
x(t) = length × t
y(t) = ±width × sin(π × t) × (1 - k × t)
```
Where:
- `t ∈ [0, 1]`
- `k` = taper factor (usually 0.3)
- `±` creates symmetric halves

## 12. Rose Curves (for Petal Variations)

### General Rose Curve
```
r(θ) = a × cos(k × θ)
```
or
```
r(θ) = a × sin(k × θ)
```

For petal shapes:
```
r(θ) = r_base + amplitude × cos(k × θ)ⁿ
```
Where `n` controls sharpness (usually 2)

## 13. Concentric Ring System

### Multiple Radii Generation
For `n` concentric circles with equal spacing:
```
rᵢ = r_min + (r_max - r_min) × i / (n - 1)
```
Where `i = 0, 1, ..., n-1`

### Logarithmic Spacing (for denser centers)
```
rᵢ = r_min × (r_max/r_min)^(i/(n-1))
```

## 14. Footprint (Laxmi Charan) Geometry

### Foot Outline (Ellipse)
```
x = cₓ + a × cos(θ)
y = cᵧ + b × sin(θ)
```
Where `a` = width/2, `b` = length/2

### Toe Positions
For 5 toes arranged in arc:
```
toe_angle = π/2 + (i - 2) × spacing
toe_radius = base_radius × (1 - k × |i - 2|)
```
Where `i = 0, 1, 2, 3, 4` (middle toe at i=2)

## 15. Color Blending (for Multi-color Aipan)

### Linear Interpolation
```
C(t) = C₁ × (1 - t) + C₂ × t
```
Where `t ∈ [0, 1]`

For RGB colors:
```
R(t) = R₁ × (1 - t) + R₂ × t
G(t) = G₁ × (1 - t) + G₂ × t
B(t) = B₁ × (1 - t) + B₂ × t
```

## 16. Symmetry Operations

### Reflection Across X-axis
```
(x, y) → (x, -y)
```

### Reflection Across Y-axis
```
(x, y) → (-x, y)
```

### n-fold Rotational Symmetry
Apply rotation by `2π/n` repeatedly:
```
Pattern at angle θₖ = θ₀ + k × (2π/n)
```
Where `k = 0, 1, 2, ..., n-1`

## Application Notes

### Typical Radius Values (normalized to [-1, 1])
- Outer border: 0.90 - 0.95
- Main decorative ring: 0.70 - 0.85
- Lotus petals: 0.40 - 0.70
- Inner patterns: 0.25 - 0.40
- Central symbol: 0.10 - 0.25

### Common Symmetry Counts
- 4-fold: Swastik, square patterns
- 6-fold: Hexagrams, some lotus patterns
- 8-fold: Common for lotus and mandalas
- 12-fold: Elaborate mandalas
- 16-24-fold: Border patterns and dot rings

### Line Width Guidelines
- Main outlines: 2-3 pt
- Decorative elements: 1.5-2 pt
- Hatching/detail: 0.8-1 pt
- Fine details: 0.5-0.8 pt

## Mathematical Beauty Principles in Aipan

1. **Golden Ratio (φ ≈ 1.618)**: Sometimes used in petal spacing
2. **Fibonacci Sequence**: Can be used for number of elements in successive rings
3. **Sacred Proportions**: Traditional ratios like 1:2, 1:3, 2:3 for nested patterns
4. **Symmetry**: Radial symmetry is fundamental to Aipan aesthetics

---

*These formulas create the mathematical foundation for generating authentic Aipan art programmatically.*
