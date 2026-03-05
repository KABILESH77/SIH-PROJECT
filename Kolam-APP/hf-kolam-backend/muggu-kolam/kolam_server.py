"""
Flask backend server for Muggu/Kolam pattern generation.
Provides REST API for the frontend to request custom patterns.
"""

from flask import Flask, request, jsonify, send_file, render_template
from flask_cors import CORS
import matplotlib
matplotlib.use('Agg')  # Non-GUI backend
import matplotlib.pyplot as plt
import numpy as np
import io
import base64
from advanced_kolam_patterns import AdvancedCurves, GeometricKolam
from exact_heart_kolam import generate_exact_kolam, generate_heart_muggu_curves

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

# Color palettes
PALETTES = {
    'traditional': ['#FFFFFF', '#FFD700', '#FF6B6B', '#4ECDC4'],
    'sunset': ['#FF6B6B', '#FFA07A', '#FFD93D', '#6BCB77'],
    'ocean': ['#48CAE4', '#00B4D8', '#0077B6', '#90E0EF'],
    'earth': ['#D4A373', '#CCD5AE', '#E9EDC9', '#FEFAE0'],
    'neon': ['#FF00FF', '#00FFFF', '#FFFF00', '#FF0080'],
    'rangoli': ['#FF1744', '#FFEB3B', '#76FF03', '#00E5FF', '#D500F9']
}


def generate_pattern_image(curves, title="Kolam Pattern", palette='traditional', 
                          bg_color='#0a0a1a', gradient=False):
    """Generate pattern and return as base64 encoded image."""
    fig, ax = plt.subplots(1, 1, figsize=(8, 8))
    ax.set_facecolor(bg_color)
    fig.patch.set_facecolor(bg_color)
    
    colors = PALETTES.get(palette, PALETTES['traditional'])
    
    for i, curve in enumerate(curves):
        if len(curve) < 2:
            continue
        
        color = colors[i % len(colors)]
        ax.plot(curve[:, 0], curve[:, 1],
               color=color, linewidth=2, solid_capstyle='round')
    
    ax.set_aspect('equal')
    ax.axis('off')
    ax.set_title(title, color='white', fontsize=14, fontweight='bold', pad=20)
    
    plt.tight_layout()
    
    # Convert to base64
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=150, bbox_inches='tight',
               facecolor=bg_color, edgecolor='none')
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    plt.close(fig)
    
    return img_base64


def generate_heart_kolam_image(params):
    """Generate the heart kolam pattern with custom colors."""
    try:
        # Extract custom colors from params
        colors = {}
        if 'magenta' in params:
            colors['magenta'] = params['magenta']
        if 'pink' in params:
            colors['pink'] = params['pink']
        if 'blue' in params:
            colors['blue'] = params['blue']
        if 'green' in params:
            colors['green'] = params['green']
        if 'red' in params:
            colors['red'] = params['red']
        if 'white' in params:
            colors['white'] = params['white']
        
        # Generate the kolam
        fig, ax = generate_exact_kolam(colors=colors if colors else None, figsize=(10, 10))
        
        # Convert to base64
        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=150, bbox_inches='tight',
                   facecolor='black', edgecolor='none')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        plt.close(fig)
        
        return jsonify({
            'image': img_base64,
            'title': 'Heart Kolam (27 dots - 9 pattern)',
            'pattern_type': 'heart_kolam'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/')
def index():
    """Serve the main HTML page."""
    return render_template('index.html')


@app.route('/api/patterns', methods=['GET'])
def get_available_patterns():
    """Return list of available pattern types."""
    patterns = {
        'advanced_curves': [
            'maurer_rose', 'butterfly'
        ],
        'geometric': [
            'lotus_mandala', 'rangoli_star'
        ],
        'traditional': [
            'heart_muggu'
        ]
    }
    return jsonify(patterns)


@app.route('/api/palettes', methods=['GET'])
def get_palettes():
    """Return available color palettes."""
    return jsonify(list(PALETTES.keys()))


@app.route('/api/generate', methods=['POST'])
def generate_pattern():
    """Generate pattern based on user parameters."""
    try:
        data = request.json
        pattern_type = data.get('pattern_type')
        params = data.get('parameters', {})
        palette = data.get('palette', 'traditional')
        bg_color = data.get('bg_color', '#0a0a1a')
        
        # Handle heart_muggu separately
        if pattern_type == 'heart_muggu':
            return generate_heart_kolam_image(params)
        
        curves = []
        title = "Kolam Pattern"
        
        # Advanced Curves
        if pattern_type == 'epicycloid':
            R = params.get('R', 3)
            r = params.get('r', 1)
            curves = [AdvancedCurves.epicycloid(R, r)]
            title = f"Epicycloid Kolam ({R}:{r})"
            
        elif pattern_type == 'hypocycloid':
            R = params.get('R', 5)
            r = params.get('r', 1)
            curves = [AdvancedCurves.hypocycloid(R, r)]
            title = f"Hypocycloid Kolam ({R}:{r})"
            
        elif pattern_type == 'maurer_rose':
            n = params.get('n', 6)
            d = params.get('d', 71)
            radius = params.get('radius', 2.5)
            curves = [AdvancedCurves.maurer_rose(n, d, radius)]
            title = f"Maurer Rose (n={n}, d={d}°)"
            
        elif pattern_type == 'butterfly':
            scale = params.get('scale', 1.5)
            curves = [AdvancedCurves.butterfly_curve(scale)]
            title = "Butterfly Kolam"
            
        # Geometric
        elif pattern_type == 'lotus_mandala':
            petals = params.get('petals', 8)
            layers = params.get('layers', 3)
            radius = params.get('radius', 3)
            curves = GeometricKolam.lotus_mandala(petals, layers, radius)
            title = f"Lotus Mandala"
            
        elif pattern_type == 'rangoli_star':
            n_points = params.get('n_points', 8)
            layers = params.get('layers', 4)
            radius = params.get('radius', 3)
            curves = GeometricKolam.rangoli_star(n_points, layers, radius)
            title = f"Rangoli Star"
            
        else:
            return jsonify({'error': 'Unknown pattern type'}), 400
        
        # Generate image
        img_data = generate_pattern_image(curves, title, palette, bg_color)
        
        return jsonify({
            'image': img_data,
            'title': title,
            'pattern_type': pattern_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/preset/<preset_name>', methods=['GET'])
def get_preset(preset_name):
    """Get preset pattern configurations."""
    presets = {
        'heart_muggu_traditional': {
            'pattern_type': 'heart_muggu',
            'parameters': {
                'num_main_hearts': 8,
                'main_heart_size': 2.6,
                'num_blue_hearts': 8,
                'num_red_hearts': 8,
                'num_pink_hearts': 8,
                'border_curl_layers': 4,
                'show_center_diamond': True,
                'show_inner_leaves': True,
                'magenta': '#FF00FF',
                'pink': '#FF1493',
                'blue': '#0066FF',
                'green': '#00DD00',
                'red': '#FF0000',
                'white': '#FFFFFF'
            },
            'palette': 'rangoli'
        },
        'heart_muggu_simple': {
            'pattern_type': 'heart_muggu',
            'parameters': {
                'num_main_hearts': 4,
                'main_heart_size': 3.0,
                'num_blue_hearts': 4,
                'num_red_hearts': 4,
                'num_pink_hearts': 4,
                'border_curl_layers': 1,
                'show_center_diamond': True,
                'show_inner_leaves': False,
                'magenta': '#FF00FF',
                'pink': '#FF69B4',
                'blue': '#0099FF',
                'green': '#00CC00',
                'red': '#FF3333',
                'white': '#FFFFFF'
            },
            'palette': 'rangoli'
        },
        'heart_muggu_grand': {
            'pattern_type': 'heart_muggu',
            'parameters': {
                'num_main_hearts': 12,
                'main_heart_size': 2.0,
                'num_blue_hearts': 12,
                'num_red_hearts': 12,
                'num_pink_hearts': 12,
                'border_curl_layers': 4,
                'show_center_diamond': True,
                'show_inner_leaves': True,
                'magenta': '#FF00FF',
                'pink': '#FF1493',
                'blue': '#0066FF',
                'green': '#00DD00',
                'red': '#FF0000',
                'white': '#FFD700'
            },
            'palette': 'rangoli'
        },
        'epicycloid_classic': {
            'pattern_type': 'epicycloid',
            'parameters': {'R': 4, 'r': 1},
            'palette': 'ocean'
        },
        'maurer_beauty': {
            'pattern_type': 'maurer_rose',
            'parameters': {'n': 6, 'd': 71, 'radius': 2.5},
            'palette': 'rangoli'
        },
        'butterfly_elegant': {
            'pattern_type': 'butterfly',
            'parameters': {'scale': 1.5},
            'palette': 'sunset'
        },
        'lotus_traditional': {
            'pattern_type': 'lotus_mandala',
            'parameters': {'petals': 12, 'layers': 4, 'radius': 3.5},
            'palette': 'traditional'
        },
        'rangoli_festive': {
            'pattern_type': 'rangoli_star',
            'parameters': {'n_points': 8, 'layers': 5, 'radius': 3.5},
            'palette': 'rangoli'
        },
        'hypocycloid_star': {
            'pattern_type': 'hypocycloid',
            'parameters': {'R': 5, 'r': 1},
            'palette': 'neon'
        }
    }
    
    preset = presets.get(preset_name)
    if preset:
        return jsonify(preset)
    else:
        return jsonify({'error': 'Preset not found'}), 404


@app.route('/api/generate_realtime', methods=['POST'])
def generate_realtime():
    """Generate pattern and return curve data for real-time drawing."""
    try:
        data = request.json
        pattern_type = data.get('pattern_type')
        params = data.get('parameters', {})
        palette = data.get('palette', 'traditional')
        
        # Heart Muggu - special handling with fill support
        if pattern_type == 'heart_muggu':
            heart_curves = generate_heart_muggu_curves(params)
            title = "Heart Muggu (27 dots - 9 pattern)"
            
            # Return heart muggu curves directly (they have their own colors)
            return jsonify({
                'curves': heart_curves,
                'title': title,
                'pattern_type': pattern_type,
                'palette': palette,
                'is_heart_muggu': True
            })
        
        curves = []
        title = "Kolam Pattern"
        
        # Advanced Curves
        if pattern_type == 'epicycloid':
            R = params.get('R', 3)
            r = params.get('r', 1)
            curves = [AdvancedCurves.epicycloid(R, r)]
            title = f"Epicycloid Kolam ({R}:{r})"
            
        elif pattern_type == 'hypocycloid':
            R = params.get('R', 5)
            r = params.get('r', 1)
            curves = [AdvancedCurves.hypocycloid(R, r)]
            title = f"Hypocycloid Kolam ({R}:{r})"
            
        elif pattern_type == 'maurer_rose':
            n = params.get('n', 6)
            d = params.get('d', 71)
            radius = params.get('radius', 2.5)
            curves = [AdvancedCurves.maurer_rose(n, d, radius)]
            title = f"Maurer Rose (n={n}, d={d}°)"
            
        elif pattern_type == 'butterfly':
            scale = params.get('scale', 1.5)
            curves = [AdvancedCurves.butterfly_curve(scale)]
            title = "Butterfly Kolam"
            
        # Geometric
        elif pattern_type == 'lotus_mandala':
            petals = params.get('petals', 8)
            layers = params.get('layers', 3)
            radius = params.get('radius', 3)
            curves = GeometricKolam.lotus_mandala(petals, layers, radius)
            title = f"Lotus Mandala"
            
        elif pattern_type == 'rangoli_star':
            n_points = params.get('n_points', 8)
            layers = params.get('layers', 4)
            radius = params.get('radius', 3)
            curves = GeometricKolam.rangoli_star(n_points, layers, radius)
            title = f"Rangoli Star"
            
        else:
            return jsonify({'error': 'Unknown pattern type'}), 400
        
        # Convert curves to list format for JSON
        colors = PALETTES.get(palette, PALETTES['traditional'])
        
        # Find bounds for normalization
        all_points = np.vstack(curves)
        min_x, max_x = all_points[:, 0].min(), all_points[:, 0].max()
        min_y, max_y = all_points[:, 1].min(), all_points[:, 1].max()
        
        # Add padding
        padding = 0.1
        range_x = max_x - min_x
        range_y = max_y - min_y
        max_range = max(range_x, range_y)
        
        center_x = (min_x + max_x) / 2
        center_y = (min_y + max_y) / 2
        
        curve_data = []
        for i, curve in enumerate(curves):
            if len(curve) < 2:
                continue
            
            # Normalize points to 0-1 range with aspect ratio preserved
            normalized_points = []
            for point in curve:
                nx = 0.5 + (point[0] - center_x) / (max_range * (1 + padding))
                ny = 0.5 - (point[1] - center_y) / (max_range * (1 + padding))  # Flip Y for canvas
                normalized_points.append([nx, ny])
            
            curve_data.append({
                'points': normalized_points,
                'color': colors[i % len(colors)]
            })
        
        return jsonify({
            'curves': curve_data,
            'title': title,
            'pattern_type': pattern_type,
            'palette': palette
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("""
    ╔══════════════════════════════════════════════════════════════════╗
    ║         MUGGU/KOLAM PATTERN GENERATOR - WEB SERVER               ║
    ║                                                                  ║
    ║  Server running on: http://localhost:5000                        ║
    ║  Patterns: Epicycloid, Hypocycloid, Maurer Rose, Butterfly       ║
    ║            Lotus Mandala, Rangoli Star                           ║
    ╚══════════════════════════════════════════════════════════════════╝
    """)
    app.run(debug=True, host='0.0.0.0', port=5000)
