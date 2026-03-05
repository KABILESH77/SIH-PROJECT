"""
Jothi Kolam Art Generator - Flask API Server
Serves authentic Tamil Kolam patterns with mathematical analysis.
"""

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from kolam_generator import generate_kolam
import os

app = Flask(__name__, static_folder='../frontend')
CORS(app)


@app.route('/')
def serve_index():
    """Serve the frontend."""
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files."""
    return send_from_directory(app.static_folder, filename)


@app.route('/api/generate', methods=['POST'])
def generate():
    """
    Generate Jothi Kolam pattern.
    
    Request body:
    {
        "style": "diya" | "lotus" | "diamond" | "floral" | "star",
        "complexity": 1-5,
        "petals": 4-16,
        "layers": 2-5,
        "size": 400-800
    }
    
    Returns:
    {
        "success": true,
        "elements": [...],
        "metrics": {...},
        "background": "#hex"
    }
    """
    try:
        data = request.get_json() or {}
        
        style = data.get('style', 'lotus')
        size = min(max(int(data.get('size', 500)), 400), 800)
        
        params = {
            'complexity': min(max(int(data.get('complexity', 3)), 1), 5),
            'petals': min(max(int(data.get('petals', 8)), 4), 16),
            'layers': min(max(int(data.get('layers', 3)), 2), 5)
        }
        
        result = generate_kolam(style, params, size)
        
        return jsonify({
            'success': True,
            'elements': result['elements'],
            'metrics': result['metrics'],
            'background': result['background']
        })
        
    except Exception as e:
        print(f"Error generating kolam: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/styles', methods=['GET'])
def get_styles():
    """Return available kolam styles with descriptions."""
    return jsonify({
        'styles': [
            {
                'id': 'diya',
                'name': 'Diya (தீபம்)',
                'english': 'Oil Lamp',
                'description': 'Traditional oil lamp with integrated flame and decorative petals'
            },
            {
                'id': 'lotus',
                'name': 'Lotus Mandala (தாமரை மண்டலம்)',
                'english': 'Lotus Mandala',
                'description': 'Multi-layered lotus with concentric teardrop petals'
            },
            {
                'id': 'diamond',
                'name': 'Diamond Lotus (வைர தாமரை)',
                'english': 'Diamond Frame',
                'description': 'Rotated square frame with lotus center and corner fans'
            },
            {
                'id': 'floral',
                'name': 'Floral Swirl (சுருள் மலர்)',
                'english': 'Flowing Floral',
                'description': 'Elegant S-curved petals with dot decorations'
            },
            {
                'id': 'star',
                'name': 'Star Geometric (நட்சத்திர கோலம்)',
                'english': 'Geometric Star',
                'description': 'Nested geometric shapes with shell decorations'
            }
        ]
    })


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'healthy', 'version': '2.0.0'})


if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("   Jothi Kolam Art Generator v2.0")
    print("   Authentic Tamil Kolam Patterns")
    print("=" * 60)
    print("\n   Server running at: http://localhost:5000")
    print("   Press Ctrl+C to stop\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
