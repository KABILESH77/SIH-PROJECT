# Muggu/Kolam Pattern Designer - Web Application

A beautiful web-based interface for creating customizable traditional Indian Muggu/Kolam patterns.

## Features

### 🎨 Pattern Categories

**Advanced Curves**
- **Epicycloid** - Circle rolling outside another circle
- **Hypocycloid** - Circle rolling inside another circle  
- **Maurer Rose** - Geometric rose patterns
- **Butterfly Curve** - Beautiful parametric curve

**Geometric Patterns**
- **Lotus Mandala** - Layered petal design
- **Rangoli Star** - Traditional star patterns

### 🌈 Color Palettes
- Traditional, Rangoli, Sunset, Ocean, Earth, Neon

### ✨ Interactive Features
- Real-time parameter adjustment with sliders
- Color palette preview
- Quick preset patterns
- Download generated patterns as PNG

## Installation

```bash
pip install -r requirements.txt
python kolam_server.py
```

Open browser to: **http://localhost:5000**

## Quick Presets

- **Epicycloid** - Classic rolling circle pattern
- **Hypocycloid** - Star-shaped curve
- **Maurer Rose** - Stunning geometric pattern
- **Butterfly** - Elegant parametric curve
- **Lotus** - Traditional mandala design
- **Rangoli Star** - Festive star pattern

## Pattern Parameters

| Pattern | Parameters |
|---------|-----------|
| Epicycloid | Fixed Circle Radius, Rolling Circle Radius |
| Hypocycloid | Fixed Circle Radius, Rolling Circle Radius |
| Maurer Rose | Rose Petals, Angle Degree, Size |
| Butterfly | Scale |
| Lotus Mandala | Petals per Layer, Number of Layers, Size |
| Rangoli Star | Star Points, Layers, Size |

## Project Structure

```
Muggu/
├── advanced_kolam_patterns.py    # Pattern generation algorithms
├── kolam_server.py               # Flask backend API
├── templates/
│   └── index.html                # Web frontend
├── requirements.txt              # Python dependencies
└── README.md                     # This file
```

---

**Enjoy creating beautiful Muggu/Kolam patterns! 🌸**
