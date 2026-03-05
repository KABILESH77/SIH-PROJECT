# 🪔 Jothi Kolam Art Generator

A mathematical approach to generating traditional South Indian **Jothi Kolam** (Flame/Lamp Kolam) patterns using Python and modern web technologies.

![Jothi Kolam](https://img.shields.io/badge/Art-Jothi%20Kolam-orange)
![Python](https://img.shields.io/badge/Python-3.8%2B-blue)
![Flask](https://img.shields.io/badge/Flask-Backend-green)

## 🌟 Features

- **Mathematical Generation**: Creates authentic Jothi Kolam patterns using:
  - Bezier curves for smooth flame shapes
  - Rose curves (Rhodonea) for petal patterns
  - Archimedean spirals for decorative elements
  - Epicycloid curves for complex patterns
  - Radial symmetry transformations

- **Multiple Styles**:
  - 🔥 **Classic** - Traditional flame kolam with radial symmetry
  - 🪷 **Lotus** - Lotus flower patterns with multiple petal layers
  - 🌀 **Spiral** - Intricate spiral patterns with epicycloid curves
  - ⬡ **Geometric** - Nested polygons with flame decorations
  - ✨ **Custom** - Fully customizable with all parameters

- **Color Themes**:
  - Traditional (Orange/Gold)
  - Festive (Multi-color celebration)
  - Modern (Neon palette)
  - Monochrome (Black & White)
  - Diwali (Golden theme)
  - Rangoli (Bright powder colors)

- **Attractive Web UI** with real-time preview and download capability

## 📐 Mathematical Foundation

### Rose Curve (Petals)
```
r = cos(k · θ)
```
Where k determines the number of petals

### Archimedean Spiral
```
r = a + b · θ
```
For decorative spiral elements

### Bezier Curves
Control points define smooth flame shapes with characteristic S-curves

### Epitrochoid Curve
```
x = (R+r)cos(t) - d·cos((R+r)t/r)
y = (R+r)sin(t) - d·sin((R+r)t/r)
```
For complex spirograph-like decorations

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd Jothi-Kolam-V2
   ```

2. **Install Python dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:5000
   ```

## 📁 Project Structure

```
Jothi-Kolam-V2/
├── backend/
│   ├── app.py              # Flask API server
│   ├── kolam_generator.py  # Mathematical kolam generation
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main HTML page
│   ├── styles.css          # CSS styling
│   └── script.js           # Frontend JavaScript
├── Jothi-Images/           # Reference images
└── README.md               # This file
```

## 🎨 Usage

### Web Interface

1. **Select a Style**: Choose from Classic, Lotus, Spiral, Geometric, or Custom
2. **Adjust Parameters**: Use sliders to modify:
   - Number of flames/petals
   - Complexity level
   - Border style
   - Additional decorations
3. **Choose Color Theme**: Select from 6 beautiful color schemes
4. **Generate**: Click "Generate Kolam" to create your pattern
5. **Download**: Save your creation as a PNG image

### Quick Presets

Click on preset buttons for instant beautiful designs:
- **Simple** - Clean 8-flame design
- **Ornate** - Detailed 12-flame with dots
- **Lotus** - Beautiful lotus pattern
- **Spiral** - Mesmerizing spiral design
- **Diwali** - Festive special
- **Minimal** - Elegant minimalist

### API Endpoints

```
POST /api/generate
Body: {
  "style": "classic|lotus|spiral|geometric|custom",
  "params": { ... style-specific parameters }
}
Response: { "success": true, "image": "data:image/png;base64,..." }

GET /api/styles       - Get available styles
GET /api/color-schemes - Get color schemes
GET /api/presets      - Get preset configurations
GET /api/health       - Health check
```

## 🔥 About Jothi Kolam

**Jothi Kolam** (ஜோதி கோலம்) is a traditional South Indian art form representing the sacred flame or lamp (Jothi/Deepam). These intricate patterns are drawn during festivals, especially:

- **Karthigai Deepam** - Festival of lights in Tamil Nadu
- **Diwali** - Festival of lights celebrated across India
- **Pongal** - Harvest festival

The patterns symbolize:
- 🔥 Divine light dispelling darkness
- 🏠 Prosperity and welcome
- 🙏 Spiritual devotion
- 🌺 Beauty and harmony

## 🛠️ Technical Details

### Backend (Python/Flask)
- **Flask** for REST API
- **NumPy** for mathematical computations
- **Matplotlib** for rendering
- **Base64** encoding for image transfer

### Frontend (HTML/CSS/JS)
- Modern responsive design
- CSS animations and transitions
- Tamil font support (Noto Sans Tamil)
- Mobile-friendly interface

## 📝 License

This project is created for educational and cultural appreciation purposes.
Feel free to use and modify for personal and non-commercial use.

## 🙏 Acknowledgments

- Traditional Tamil kolam artists who preserve this beautiful art form
- Mathematical curve theories that make digital generation possible
- South Indian cultural heritage

---

**ஜோதி ஒளிரட்டும்** - May the light shine bright! 🪔
