"""
Flask API Server for Kolam Processing
Provides endpoints for analysis and generation
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from typing import Dict
import base64
import numpy as np
import cv2
from io import BytesIO
from PIL import Image

from kolam_analyzer import KolamAnalyzer
from kolam_generator import KolamGenerator

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication


def base64_to_image(base64_string: str) -> np.ndarray:
    """Convert base64 string to numpy array"""
    # Remove data URL prefix if present
    if ',' in base64_string:
        base64_string = base64_string.split(',')[1]
    
    # Decode base64
    img_data = base64.b64decode(base64_string)
    img = Image.open(BytesIO(img_data))
    
    # Convert to numpy array
    img_array = np.array(img)
    
    # Convert RGB to BGR if needed (OpenCV format)
    if len(img_array.shape) == 3 and img_array.shape[2] == 3:
        img_array = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)
    
    return img_array


def image_to_base64(image: np.ndarray) -> str:
    """Convert numpy array to base64 string"""
    # Convert to PIL Image
    if len(image.shape) == 2:
        pil_img = Image.fromarray(image)
    else:
        pil_img = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    
    # Convert to base64
    buffer = BytesIO()
    pil_img.save(buffer, format='PNG')
    img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
    
    return f"data:image/png;base64,{img_base64}"


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'Kolam API is running'})


@app.route('/api/analyze', methods=['POST'])
def analyze_kolam():
    """
    Analyze kolam image and extract geometric parameters
    
    Request body:
    {
        "image": "base64_encoded_image"
    }
    
    Response:
    {
        "kolamType": "Sikku",
        "detectedInputs": {
            "dot_count_total": 25,
            "grid_type": "square",
            ...
        }
    }
    """
    try:
        data = request.json
        image_base64 = data.get('image')
        
        if not image_base64:
            return jsonify({'error': 'No image provided'}), 400
        
        # Convert base64 to image
        img_array = base64_to_image(image_base64)
        
        # Analyze image
        analyzer = KolamAnalyzer()
        analysis_result = analyzer.full_analysis(img_array)
        
        # Classify kolam type based on characteristics
        kolam_type = classify_kolam_type(analysis_result)
        
        return jsonify({
            'kolamType': kolam_type,
            'detectedInputs': analysis_result
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/generate', methods=['POST'])
def generate_kolam():
    """
    Generate kolam based on constraints
    
    Request body:
    {
        "constraints": {
            "dotCount": 25,
            "gridSize": "5x5",
            "symmetryType": "radial",
            "petalCount": 8
        },
        "kolamType": "Sikku",
        "detectedParams": {...}  // optional
    }
    
    Response:
    {
        "image": "base64_encoded_image"
    }
    """
    try:
        data = request.json
        constraints = data.get('constraints', {})
        kolam_type = data.get('kolamType', 'Sikku')
        detected_params = data.get('detectedParams', {})
        
        # Convert frontend constraint names to backend format
        backend_constraints = {
            'dot_count': constraints.get('dotCount', 25),
            'grid_size': constraints.get('gridSize', '5x5'),
            'symmetry_type': constraints.get('symmetryType', 'radial'),
            'petal_count': constraints.get('petalCount', 8)
        }
        
        # Merge with detected params if provided
        if detected_params:
            # Use detected params as defaults, override with user constraints
            merged = {**detected_params, **backend_constraints}
            backend_constraints = merged
        
        # Generate kolam
        generator = KolamGenerator(width=1000, height=1000)
        generated_image = generator.generate_from_constraints(
            backend_constraints,
            kolam_type
        )
        
        # Convert to base64
        image_base64 = generator.get_image_base64()
        
        return jsonify({'image': image_base64})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/reconstruct', methods=['POST'])
def reconstruct_kolam():
    """
    Intelligent reconstruction: analyze + generate
    
    Request body:
    {
        "image": "base64_encoded_image",
        "constraints": {...}
    }
    
    Response:
    {
        "analysis": {...},
        "generatedImage": "base64_encoded_image"
    }
    """
    try:
        data = request.json
        image_base64 = data.get('image')
        constraints = data.get('constraints', {})
        
        if not image_base64:
            return jsonify({'error': 'No image provided'}), 400
        
        # Step 1: Analyze
        img_array = base64_to_image(image_base64)
        analyzer = KolamAnalyzer()
        analysis_result = analyzer.full_analysis(img_array)
        kolam_type = classify_kolam_type(analysis_result)
        
        # Step 2: Merge constraints
        backend_constraints = {
            'dot_count': constraints.get('dotCount', analysis_result.get('dot_count_total', 25)),
            'grid_size': constraints.get('gridSize', f"{analysis_result.get('grid_rows', 5)}x{analysis_result.get('grid_columns', 5)}"),
            'symmetry_type': constraints.get('symmetryType', 'radial'),
            'petal_count': constraints.get('petalCount', analysis_result.get('number_of_petals', 8))
        }
        
        # Merge all detected params
        merged_constraints = {**analysis_result, **backend_constraints}
        
        # Step 3: Generate
        generator = KolamGenerator(width=1000, height=1000)
        generated_image = generator.generate_from_constraints(
            merged_constraints,
            kolam_type
        )
        
        generated_base64 = generator.get_image_base64()
        
        return jsonify({
            'analysis': {
                'kolamType': kolam_type,
                'detectedInputs': analysis_result
            },
            'generatedImage': generated_base64
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def classify_kolam_type(analysis: Dict) -> str:
    """Classify kolam type based on analysis results"""
    # Simple heuristic-based classification
    radial_count = analysis.get('radial_symmetry_count', 0)
    petal_count = analysis.get('number_of_petals', 0)
    grid_type = analysis.get('grid_type', '')
    
    if radial_count >= 8 or petal_count >= 8:
        return 'Mandala'
    elif radial_count in [4, 6]:
        return 'Jothi'
    elif grid_type == 'square' and petal_count > 0:
        return 'Sikku'
    elif grid_type in ['triangular', 'hexagonal']:
        return 'Muggu'
    else:
        return 'Alpona'


if __name__ == '__main__':
    print("🎨 Kolam API Server Starting...")
    print("📡 Endpoints:")
    print("   - POST /api/analyze - Analyze kolam image")
    print("   - POST /api/generate - Generate kolam from constraints")
    print("   - POST /api/reconstruct - Full intelligent reconstruction")
    print("\n🚀 Server running on http://localhost:5000")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
