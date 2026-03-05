# Aipan Art Generator - Interactive Web Dashboard

## 🚀 Quick Start

### Installation

```bash
# Install required packages
pip install -r requirements.txt
```

### Running the Dashboard

```bash
# Start the Flask server
python app.py
```

The dashboard will be available at: **http://localhost:5000**

## 📋 Features

### Left Sidebar - Customization Controls

✨ **Quick Presets**:
- Classic Mandala
- Om Mandala
- Square Aipan
- Circular Plate
- Elaborate Mandala
- Minimal Lotus

🎨 **Pattern Types**:
- Mandala (Circular)
- Square Border
- Circular Plate

🎛️ **Customizable Parameters**:

**Outer Border**:
- Radius adjustment (0.7 - 0.98)
- Dot ring toggle
- Dot count (12 - 60)

**Zigzag Border**:
- Inner/outer radius
- Zigzag count (8 - 48)

**Lotus Petals**:
- Symmetry (4 - 24 petals)
- Inner/outer radius
- Enable/disable

**Spirals**:
- Archimedean spirals
- Radius and count adjustment

**Central Symbol**:
- Hexagram (Star of David)
- Om (ॐ)
- Swastik
- Size adjustment
- Optional footprints

**Square Pattern**:
- Size and border width
- Floral border
- Flower count

**Circular Pattern**:
- Scalloped edge
- Scallop count and depth
- Hatching pattern

### Center Canvas - Art Display

🖼️ **Features**:
- High-quality image rendering
- Real-time generation
- Download PNG option
- Loading animations

📊 **Pattern Statistics**:
- Circles count
- Dots count
- Petals count
- Symbols count
- Spirals count
- Borders count

### Right Sidebar - Mathematical Details

📐 **Mathematical Operations Table**:

Each generated element shows:
1. **Operation Type**: Circle, Lotus Petal, Hexagram, etc.
2. **Formula**: Mathematical equation used
3. **Parameters**: Actual values used in generation
4. **Description**: What the element represents

**Example Operations**:

```
Circle
x² + y² = r²
Parameters: radius=0.95
Outer boundary circle at r=0.95
```

```
Lotus Petals
r(θ) = r₁ + (r₂-r₁)·cos²(θπ/2w)
Parameters: inner=0.35, outer=0.55, count=12
12-fold symmetric lotus petals
```

```
Dot Ring
xᵢ = r·cos(2πi/n), yᵢ = r·sin(2πi/n)
Parameters: radius=0.92, n=40
40 dots arranged in circle
```

```
Hexagram
Two triangles: θᵢ = θ₀ + 2πi/3
Parameters: radius=0.22, triangles=2
Star of David (6-pointed star)
```

## 🎯 Usage Workflow

### Quick Generation with Presets

1. Select a preset from dropdown (e.g., "Classic Mandala")
2. Click "✨ Generate Aipan Art"
3. View the generated art in center canvas
4. Check mathematical details in right sidebar
5. Download using "💾 Download PNG"

### Custom Design

1. Choose **Pattern Type** (Mandala/Square/Circular)
2. Adjust **Background Color**
3. Customize individual elements:
   - Toggle features on/off
   - Adjust radii with sliders
   - Change symmetry counts
   - Select central symbols
4. Click "✨ Generate Aipan Art"
5. Review mathematical operations
6. Fine-tune and regenerate

### Understanding the Math

The right sidebar shows **real-time mathematical operations**:
- **Sequential order** of drawing
- **Exact formulas** used for each shape
- **Parameter values** applied
- **Description** of each element

This educational feature helps you understand:
- How polar coordinates create radial patterns
- Rose curves for lotus petals
- Trigonometric functions for symmetry
- Bezier curves for complex symbols

## 🔧 Customization Tips

### Creating Elaborate Patterns

- Increase **Petal Symmetry** to 16-24 for dense patterns
- Enable **Spirals** for decorative outer rings
- Use **Zigzag Borders** with high count (32-48)
- Add multiple **Dot Rings** for layered effect

### Minimalist Designs

- Reduce **Petal Symmetry** to 6-8
- Disable **Outer Dots** and **Zigzag**
- Use single **Om** or **Lotus** in center
- Choose larger **Petal Outer Radius** (0.6-0.7)

### Traditional Authentic Look

- Use **Dark Red** or **Deep Red** background
- Enable **Zigzag Border**
- Use **12-fold** symmetry for lotus
- Add **Hexagram** with **Footprints**
- Keep **Outer Dot Ring**

### Modern Variations

- Try **Burgundy** or **Sienna** backgrounds
- Use **16-fold** or **24-fold** symmetry
- Add **Spirals** for contemporary look
- Experiment with **Scalloped** edges

## 📊 Mathematical Operations Guide

### Common Formulas You'll See

**Polar to Cartesian Conversion**:
```
x = r × cos(θ)
y = r × sin(θ)
```

**N-fold Radial Symmetry**:
```
θᵢ = θ₀ + (2π × i) / n
```

**Lotus Petal Shape**:
```
r(θ) = r₁ + (r₂-r₁) × cos²((θ × π) / (2 × w))
```

**Zigzag Pattern**:
```
r(θ) = r_mid ± A × sign(i mod 2)
```

**Scalloped Edge**:
```
r(θ) = r₀ + A × sin(n × θ)
```

**Archimedean Spiral**:
```
r = a + b × θ
```

## 🎨 Color Schemes

**Traditional Colors**:
- `#8B0000` - Dark Red (Classic)
- `#6B0F1A` - Deep Red
- `#FFFEF0` - Cream White (patterns)

**Alternative Backgrounds**:
- `#A0522D` - Sienna
- `#800020` - Burgundy

## 💡 Technical Details

### Architecture

- **Backend**: Flask (Python)
- **Frontend**: Vanilla JavaScript + CSS3
- **Graphics**: Matplotlib
- **Real-time**: AJAX for async generation

### File Structure

```
Aipan/
├── app.py                      # Flask application
├── aipan_art_generator.py      # Core art generation
├── templates/
│   └── index.html              # Dashboard UI
├── static/
│   ├── css/
│   │   └── style.css           # Styling
│   └── js/
│       └── app.js              # Frontend logic
└── requirements.txt            # Dependencies
```

### API Endpoints

**GET /** - Dashboard page

**GET /presets** - Available preset configurations

**POST /generate** - Generate art with config
```json
{
  "pattern_type": "mandala",
  "background_color": "#8B0000",
  "petal_symmetry": 12,
  ...
}
```

Response:
```json
{
  "image": "base64_encoded_png",
  "operations": [...],
  "element_count": {...}
}
```

## 🔍 Troubleshooting

**Server won't start**:
```bash
# Check if port 5000 is available
# Or change port in app.py
app.run(debug=True, port=5001)
```

**Generation takes too long**:
- Reduce **Petal Symmetry** count
- Disable **Spirals**
- Lower **Dot Counts**

**Mathematical operations not showing**:
- Check browser console for errors
- Ensure proper JSON response from server

## 🚀 Future Enhancements

Planned features:
- [ ] Animation of pattern generation
- [ ] Export to SVG vector format
- [ ] 3D projection mode
- [ ] Color gradient options
- [ ] Pattern gallery with sharing
- [ ] Mobile-responsive design
- [ ] Multiple art comparison view
- [ ] Pattern randomizer

## 📚 Learning Resources

Use the **Mathematical Operations** table to:
- Learn polar coordinate geometry
- Understand radial symmetry
- Study parametric equations
- Explore trigonometric patterns

Each generation is a lesson in:
- Computational geometry
- Mathematical art
- Sacred geometry principles
- Traditional Indian art mathematics

## 🤝 Contributing

Want to add features?
- New preset patterns
- Additional symbols (Trishul, detailed Ganesha)
- Color schemes
- Border patterns
- Mathematical formulas

## 📄 License

MIT License - Feel free to modify and use!

---

**Created with ❤️ using Mathematics, Python, and Web Technologies**

*Preserving Kumaoni heritage through interactive digital art*
