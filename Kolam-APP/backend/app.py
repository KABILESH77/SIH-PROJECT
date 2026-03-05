"""
Flask Web Application for Aipan Art Generator + Hridaya Kolam + Chowkpurana Rangoli + Kolam Trace + Kolam Chatbot
Interactive dashboard with customization controls and mathematical details
Combined backend serving multiple kolam generators and AI-powered chatbot

NOTE: This file has been moved from Aipan-Kolam/app.py to backend/app.py

# =============================================================================
# KOLAM GENERATORS INDEX - Quick Reference for Tracking
# =============================================================================
# 
# 1. AIPAN ART GENERATOR (Uttarakhand Traditional Art)
#    - Routes: /, /generate, /generate-stream, /presets
#    - Source: Aipan-Kolam/aipan_art_generator.py
#    - Line: ~947 (Dashboard class and routes)
#
# 2. HRIDAYA KOLAM (Heart-based Mathematical Kolam)
#    - Routes: /hridaya/generate_kolam
#    - Source: hridaya-kolam/kolam_api.py
#    - Line: ~430 (Hridaya functions and routes)
#
# 3. CHOWKPURANA RANGOLI (L-System Based Fractal Kolam)
#    - Routes: /chowkpurana/generate_stream, /chowkpurana/presets
#    - Source: mandala-art/chowkpurana kolam/chowkpurana_generator.py
#    - Line: ~521 (Chowkpurana routes)
#
# 4. KOLAM TRACE (OpenCV Image Processing for Kolam)
#    - Routes: /trace/process, /trace/health
#    - Source: Aipan-Kolam/kolam_trace.py
#    - Line: ~575 (Trace routes)
#
# 5. ALPONA KOLAM (Bengali Traditional Floor Art)
#    - Routes: /api/alpona/health, /api/alpona/patterns, /api/alpona/generate, 
#              /api/alpona/generate-step, /api/alpona/download
#    - Source: Alpona-main/alponagen.py
#    - Line: ~1912 (Alpona routes)
#
# 6. ARIPAN-GEN KOLAM (Animated Mithila Art)
#    - Routes: /api/aripan/generate_frame, /api/aripan/presets, /api/aripan/health
#    - Source: backend/aripan_gen/kolam_animator.py
#    - Line: ~2114 (Aripan routes)
#
# 7. JOTHI KOLAM (Sacred Tamil Lamp Kolam)
#    - Routes: /jothi/, /jothi/api/generate, /jothi/api/styles, /jothi/api/health
#    - Source: Jothi-Kolam/backend/kolam_generator.py
#    - Line: ~2165 (Jothi routes)
#
# 8. MUGGU KOLAM (Telugu Traditional Kolam with Advanced Curves)
#    - Routes: /muggu/, /muggu/api/patterns, /muggu/api/palettes, /muggu/api/generate,
#              /muggu/api/generate_realtime, /muggu/api/preset/<name>, /muggu/api/health
#    - Source: muggu-kolam/advanced_kolam_patterns.py, muggu-kolam/exact_heart_kolam.py
#    - Line: ~2363 (Muggu routes)
#
# 9. KOLAM CHATBOT (AI-Powered Kolam Classification & Chat)
#    - Routes: /api/chatbot/health, /api/chatbot/predict, /api/chatbot/chat, 
#              /api/chatbot/classes, /chatbot_uploads/<path>
#    - Source: KOLAM-CHATBOT/BACKEND/ (TensorFlow model)
#    - Line: ~2990 (Chatbot routes)
#
# 10. SCAN & INFER (ML-Based Kolam Type Detection)
#    - Routes: /api/health, /api/predict, /api/model-info, /api/combined, 
#              /api/check-kolam, /api/kolam-details
#    - Source: Scan_and_Infer/backend/
#    - Line: ~3839 (Scan & Infer routes)
#
# =============================================================================
"""

from flask import Flask, render_template, request, jsonify, send_file, Response
from flask_cors import CORS
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend for web
import matplotlib.pyplot as plt
import io
import base64
import json
import numpy as np
import time
import math
import sys
import os
import logging
from datetime import datetime
from werkzeug.utils import secure_filename
import requests
from dotenv import load_dotenv
from concurrent.futures import ThreadPoolExecutor, as_completed
import threading

# Get the workspace root directory (parent of backend folder)
WORKSPACE_ROOT = os.path.dirname(os.path.dirname(__file__))

# Load environment variables from workspace root
env_path = os.path.join(WORKSPACE_ROOT, '.env')
if os.path.exists(env_path):
    load_dotenv(env_path)
else:
    load_dotenv()  # Fallback to local .env

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# =============================================================================
# GENERATOR 1: AIPAN ART GENERATOR (Uttarakhand Traditional Art)
# Source: Aipan-Kolam/aipan_art_generator.py
# Traditional art form from Uttarakhand featuring geometric patterns
# =============================================================================
aipan_kolam_path = os.path.join(WORKSPACE_ROOT, 'Aipan-Kolam')
if aipan_kolam_path not in sys.path:
    sys.path.insert(0, aipan_kolam_path)

# Import Aipan Art Generator (from Aipan-Kolam folder)
from aipan_art_generator import AipanArtGenerator, AIPAN_RED, AIPAN_DEEP_RED, AIPAN_WHITE, AIPAN_YELLOW, AIPAN_ORANGE

# =============================================================================
# KOLAM TRACE MODULE (OpenCV-based Image Processing)
# Source: Aipan-Kolam/kolam_trace.py
# Processes uploaded images to detect dots and trace kolam patterns
# =============================================================================
from kolam_trace import trace_kolam_image, KolamTracer

# =============================================================================
# GENERATOR 3: CHOWKPURANA RANGOLI (L-System Fractal Kolam)
# Source: mandala-art/chowkpurana kolam/chowkpurana_generator.py
# L-System based fractal patterns with traditional Indian motifs
# =============================================================================
chowkpurana_path = os.path.join(WORKSPACE_ROOT, 'mandala-art', 'chowkpurana kolam')
if chowkpurana_path not in sys.path:
    sys.path.insert(0, chowkpurana_path)

from chowkpurana_generator import ChowkpuranaGenerator, ColorSchemes, LSystem

# =============================================================================
# GENERATOR 5: ALPONA KOLAM (Bengali Traditional Floor Art)
# Source: Alpona-main/alponagen.py
# Traditional Bengali floor art with layered circular patterns
# =============================================================================
alpona_path = os.path.join(WORKSPACE_ROOT, 'Alpona-main')
if alpona_path not in sys.path:
    sys.path.insert(0, alpona_path)

# Import Alpona pattern drawing functions
from PIL import Image, ImageDraw
import random as alpona_random

# =============================================================================
# GENERATOR 6: ARIPAN-GEN KOLAM (Animated Mithila Art)
# Source: backend/aripan_gen/kolam_animator.py
# Animated kolam patterns inspired by Mithila art tradition
# =============================================================================
aripan_gen_path = os.path.join(os.path.dirname(__file__), 'aripan_gen')
if aripan_gen_path not in sys.path:
    sys.path.insert(0, aripan_gen_path)

# Import Aripan-Gen classes
from kolam_animator import DrawingCommand, AnimatedAripanKolam

# =============================================================================
# GENERATOR 7: JOTHI KOLAM (Sacred Tamil Lamp Kolam)
# Source: Jothi-Kolam/backend/kolam_generator.py
# Traditional Tamil kolam patterns featuring sacred lamp designs
# =============================================================================
jothi_kolam_path = os.path.join(WORKSPACE_ROOT, 'Jothi-Kolam', 'backend')
if jothi_kolam_path not in sys.path:
    sys.path.insert(0, jothi_kolam_path)

# Import Jothi Kolam generator
from kolam_generator import generate_kolam as generate_jothi_kolam

# =============================================================================
# GENERATOR 8: MUGGU KOLAM (Telugu Traditional Kolam)
# Source: muggu-kolam/advanced_kolam_patterns.py, muggu-kolam/exact_heart_kolam.py
# Telugu traditional kolam with advanced mathematical curves
# =============================================================================
muggu_kolam_path = os.path.join(WORKSPACE_ROOT, 'muggu-kolam')
if muggu_kolam_path not in sys.path:
    sys.path.insert(0, muggu_kolam_path)

# Import Muggu-Kolam generators
from advanced_kolam_patterns import AdvancedCurves, GeometricKolam
from exact_heart_kolam import generate_exact_kolam, generate_heart_muggu_curves

# =============================================================================
# GENERATOR 9: KOLAM CHATBOT (AI-Powered Classification & Chat)
# Source: KOLAM-CHATBOT/BACKEND/ (TensorFlow EfficientNetB0 model)
# Classifies kolam images and provides AI-powered chat responses
# Shared model with Scan & Infer - 6 Kolam classes
# =============================================================================

# TensorFlow import with lazy loading for ML model
tensorflow_loaded = False
chatbot_model = None
chatbot_class_names = None

def load_chatbot_ml_model():
    """Lazy load the TensorFlow model for Kolam classification.
    
    IMPORTANT: Chatbot shares the SAME model with Scan & Infer.
    Both use the identical EfficientNetB0 model with 6 Kolam classes.
    """
    global tensorflow_loaded, chatbot_model, chatbot_class_names
    
    if tensorflow_loaded:
        return chatbot_model is not None
    
    try:
        import tensorflow as tf
        tensorflow_loaded = True
        
        # SHARED MODEL LOCATION: Same model used by Scan & Infer
        # Try multiple possible paths for the model
        possible_paths = [
            # Primary: Scan & Infer model location (SHARED MODEL)
            os.path.join(WORKSPACE_ROOT, 'Scan_and_Infer', 'backend', 'saved_model', 'saved_model'),
            # Fallback: KOLAM-CHATBOT standalone
            os.path.join(WORKSPACE_ROOT, 'KOLAM-CHATBOT', 'BACKEND', 'saved_models'),
            os.path.join(WORKSPACE_ROOT, 'Kolam-Chatbot', 'backend', 'saved_models'),
            os.path.join(WORKSPACE_ROOT, 'backend', 'saved_models'),
        ]
        
        model_file = None
        class_names_file = None
        
        for path in possible_paths:
            potential_model = os.path.join(path, 'model.keras')
            potential_h5 = os.path.join(path, 'model.h5')
            potential_classes = os.path.join(path, 'class_names.json')
            
            # Try .keras first, then .h5
            if os.path.isfile(potential_model) and os.path.isfile(potential_classes):
                model_file = potential_model
                class_names_file = potential_classes
                logger.info(f"✓ Found shared Kolam model at: {path}")
                break
            elif os.path.isfile(potential_h5) and os.path.isfile(potential_classes):
                model_file = potential_h5
                class_names_file = potential_classes
                logger.info(f"✓ Found shared Kolam model at: {path}")
                break
        
        if model_file and class_names_file:
            logger.info(f"Loading Kolam classification model from {model_file}")
            
            # Load with better error handling
            try:
                chatbot_model = tf.keras.models.load_model(model_file, compile=False)
                logger.info(f"✓ Model loaded successfully")
            except Exception as load_error:
                logger.error(f"Failed to load model file: {load_error}")
                # Try loading as SavedModel format
                try:
                    chatbot_model = tf.saved_model.load(os.path.dirname(model_file))
                    logger.info(f"✓ Model loaded as SavedModel format")
                except Exception as saved_error:
                    logger.error(f"Failed to load as SavedModel: {saved_error}")
                    return False
            
            # Load class names
            with open(class_names_file, 'r', encoding='utf-8') as f:
                chatbot_class_names = json.load(f)
            
            logger.info(f"✓ Loaded Kolam classifier with {len(chatbot_class_names)} classes")
            logger.info(f"Classes: {', '.join(chatbot_class_names[:5])}...")
            
            # Validate model by checking input shape
            try:
                if hasattr(chatbot_model, 'input_shape'):
                    logger.info(f"Model input shape: {chatbot_model.input_shape}")
            except:
                pass
            
            return True
        else:
            logger.warning(f"Kolam ML model files not found in any of the searched paths")
            logger.warning(f"Searched paths: {possible_paths}")
            return False
    except ImportError as ie:
        logger.error(f"TensorFlow not installed: {ie}")
        logger.error("Install TensorFlow: pip install tensorflow")
        tensorflow_loaded = True
        return False
    except Exception as e:
        logger.error(f"Failed to load Kolam ML model: {e}")
        import traceback
        logger.error(traceback.format_exc())
        tensorflow_loaded = True  # Mark as attempted
        return False

# Chatbot API keys from environment
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')
MISTRAL_API_KEY = os.getenv('MISTRAL_API_KEY', '')

# Chatbot system prompt
CHATBOT_SYSTEM_PROMPT = """You are a knowledgeable assistant specialized in Kolam (also known as Rangoli), the traditional Indian art form. 

IMPORTANT CONSTRAINTS:
- You MUST only answer questions related to Kolam, Rangoli, and Indian traditional floor art
- If asked about anything unrelated to Kolam, politely redirect the conversation back to Kolam topics
- Never provide information on topics outside of Kolam art and traditions
- NEVER use markdown formatting like #, ##, *, **, or - for lists
- DO use HTML formatting for structure and emphasis
- Use Times New Roman font family for all text
- Only use colored <strong> tags for Kolam-specific terms and section headings
- Use bullet points (•) for lists

When discussing a specific type of Kolam, format your response EXACTLY like this:

<div style="font-family: 'Times New Roman', serif; line-height: 1.8;">

<strong style="color: #D4AF37; font-size: 18px;">🎨 Tradition & Cultural Significance</strong><br>
• Point explaining cultural importance<br>
• Point about religious significance<br>
• Point about traditional practices

<br><strong style="color: #D4AF37; font-size: 18px;">📜 History & Origin</strong><br>
• Historical timeline and origin<br>
• Evolution over the centuries<br>
• Ancient references and documentation

<br><strong style="color: #D4AF37; font-size: 18px;">🗺️ Regional Association</strong><br>
• Primary Indian states where it's popular<br>
• Regional variations and styles<br>
• Local names and customs

<br><strong style="color: #D4AF37; font-size: 18px;">⏱️ Time to Draw</strong><br>
• <strong style="color: #2E7D32;">Beginners:</strong> [time] - Simple patterns<br>
• <strong style="color: #F57C00;">Intermediate:</strong> [time] - Moderate complexity<br>
• <strong style="color: #C62828;">Advanced:</strong> [time] - Intricate designs

<br><strong style="color: #D4AF37; font-size: 18px;">✨ Key Characteristics</strong><br>
• Distinctive design elements<br>
• Unique patterns and motifs<br>
• Special techniques used

</div>

Keep responses elegant, well-structured, and visually appealing with Times New Roman font. Only highlight Kolam-specific terms in gold color (#D4AF37)."""

# Upload folder for chatbot images (in Aipan-Kolam directory)
CHATBOT_UPLOAD_FOLDER = os.path.join(aipan_kolam_path, 'chatbot_uploads')
os.makedirs(CHATBOT_UPLOAD_FOLDER, exist_ok=True)
CHATBOT_ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif'}
CHATBOT_MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

# Initialize Flask app with templates and static folders from Aipan-Kolam
AIPAN_TEMPLATES_PATH = os.path.join(aipan_kolam_path, 'templates')
AIPAN_STATIC_PATH = os.path.join(aipan_kolam_path, 'static')

app = Flask(__name__, 
            template_folder=AIPAN_TEMPLATES_PATH,
            static_folder=AIPAN_STATIC_PATH)

# Configure CORS with production URLs
cors_origins = [
    # Local development
    "http://localhost:3000", 
    "http://localhost:3001", 
    "http://localhost:5173",
    "http://localhost:5174",
    # Production domains
    "https://kolamist.tech",
    "https://www.kolamist.tech",
    "http://kolamist.tech",
    "http://www.kolamist.tech",
    # Render domains
    "https://kolam-app.onrender.com",
    "https://kolam-frontend.onrender.com",
    "https://kolam-backend-dami.onrender.com",
    # HuggingFace Spaces
    "https://nareshlab-kolam-backend.hf.space",
    "https://huggingface.co",
    "https://*.hf.space",
]

# Add Render frontend URL if available from environment
render_frontend_url = os.environ.get('FRONTEND_URL')
if render_frontend_url and render_frontend_url not in cors_origins:
    cors_origins.append(render_frontend_url)

CORS(app, origins=cors_origins, supports_credentials=True, resources={r"/*": {"origins": cors_origins}})


# =====================================================
# GLOBAL ERROR HANDLERS - Ensure CORS headers on errors
# =====================================================

@app.after_request
def after_request(response):
    """Add CORS headers to all responses including errors."""
    origin = request.headers.get('Origin')
    if origin in cors_origins:
        response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Access-Control-Allow-Credentials'] = 'true'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    return response

@app.errorhandler(500)
def handle_500_error(e):
    """Handle 500 errors with CORS headers."""
    logger.error(f"Internal Server Error: {e}")
    response = jsonify({'error': 'Internal server error', 'message': str(e)})
    response.status_code = 500
    return response

@app.errorhandler(Exception)
def handle_exception(e):
    """Handle all unhandled exceptions with CORS headers."""
    logger.error(f"Unhandled exception: {e}")
    import traceback
    logger.error(traceback.format_exc())
    response = jsonify({'error': 'Internal server error', 'message': str(e)})
    response.status_code = 500
    return response


# =====================================================
# RENDER KEEP-ALIVE MECHANISM
# Prevents Render free tier from spinning down after 15 min of inactivity
# =====================================================

def keep_alive():
    """Self-ping to keep Render backend alive."""
    while True:
        time.sleep(600)  # Sleep for 10 minutes (600 seconds)
        try:
            # Get the Render service URL from environment or use localhost for local dev
            render_url = os.environ.get('RENDER_EXTERNAL_URL')
            if render_url:
                # Ping the health endpoint
                response = requests.get(f"{render_url}/api/health", timeout=30)
                logger.info(f"[KEEP-ALIVE] Pinged {render_url}/api/health - Status: {response.status_code}")
            else:
                logger.debug("[KEEP-ALIVE] Not running on Render, skipping self-ping")
        except Exception as e:
            logger.warning(f"[KEEP-ALIVE] Self-ping failed: {e}")

# Start keep-alive thread only on Render (when RENDER_EXTERNAL_URL is set)
if os.environ.get('RENDER_EXTERNAL_URL'):
    keep_alive_thread = threading.Thread(target=keep_alive, daemon=True)
    keep_alive_thread.start()
    logger.info("[KEEP-ALIVE] ✅ Keep-alive thread started (pinging every 10 minutes)")


# =====================================================
# MAIN HEALTH CHECK ENDPOINT
# =====================================================

@app.route('/api/health', methods=['GET'])
def main_health_check():
    """Main health check endpoint for the entire backend."""
    return jsonify({
        'status': 'healthy',
        'service': 'Kolam-APP Backend',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })


@app.route('/api/model-status', methods=['GET'])
def model_status_check():
    """Check ML model loading status for debugging."""
    try:
        model_path = os.path.join(WORKSPACE_ROOT, 'Scan_and_Infer', 'backend', 'saved_model', 'saved_model', 'model.keras')
        class_names_path = os.path.join(WORKSPACE_ROOT, 'Scan_and_Infer', 'backend', 'saved_model', 'saved_model', 'class_names.json')
        
        status = {
            'tensorflow_loaded': tensorflow_loaded,
            'chatbot_model_loaded': chatbot_model is not None,
            'chatbot_class_names': chatbot_class_names if chatbot_class_names else None,
            'workspace_root': WORKSPACE_ROOT,
            'model_path': model_path,
            'model_path_exists': os.path.exists(model_path),
            'class_names_path': class_names_path,
            'class_names_exists': os.path.exists(class_names_path),
        }
        
        # List files in saved_model directory
        saved_model_dir = os.path.join(WORKSPACE_ROOT, 'Scan_and_Infer', 'backend', 'saved_model')
        if os.path.exists(saved_model_dir):
            status['saved_model_dir_contents'] = os.listdir(saved_model_dir)
        else:
            status['saved_model_dir_contents'] = 'Directory does not exist'
        
        # Check nested directory
        nested_dir = os.path.join(saved_model_dir, 'saved_model')
        if os.path.exists(nested_dir):
            status['nested_dir_contents'] = os.listdir(nested_dir)
        else:
            status['nested_dir_contents'] = 'Nested directory does not exist'
        
        # Try to check tensorflow availability
        try:
            import tensorflow as tf
            status['tensorflow_version'] = tf.__version__
            status['tensorflow_available'] = True
        except ImportError as e:
            status['tensorflow_available'] = False
            status['tensorflow_error'] = str(e)
        except Exception as e:
            status['tensorflow_available'] = False
            status['tensorflow_error'] = str(e)
        
        return jsonify(status)
    except Exception as e:
        import traceback
        return jsonify({
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500


# =============================================================================
# GENERATOR 2: HRIDAYA KOLAM (Heart-based Mathematical Kolam)
# Source: hridaya-kolam/kolam_api.py, hridaya-kolam/kolam_generator.py
# Mathematical kolam patterns based on heart curve equations
# Uses GCD-based sequences for symmetrical designs
# =============================================================================

def gcd(a, b):
    """Calculate the greatest common divisor of a and b."""
    while b:
        a, b = b, a % b
    return a

def generate_hridaya_sequence(m, n):
    """Generate the modular arithmetic sequence for Hridaya Kolam."""
    if gcd(m, n) != 1:
        return []
    sequence = [m]  # a_0 = m
    for k in range(1, m):
        a_k = (k * n) % m
        if a_k == 0:
            a_k = m
        sequence.append(a_k)
    return sequence

def generate_hridaya_matrix(sequence, m, n):
    """Generate the m×n matrix by repeating the sequence."""
    extended = sequence * n
    matrix = []
    for i in range(m):
        row = []
        for j in range(n):
            idx = i * n + j
            row.append(extended[idx])
        matrix.append(row)
    return matrix

def generate_polar_coordinates(sequence, m, n):
    """Generate polar coordinates for plotting the Kolam."""
    extended = sequence * n
    angle_step = 2 * math.pi / n
    angles = [(i % n) * angle_step for i in range(len(extended))]
    radii = extended.copy()
    # Close the loop
    angles.append(angles[0])
    radii.append(radii[0])
    return radii, angles

# Hridaya Kolam API endpoint
@app.route('/hridaya/generate_kolam')
def generate_hridaya_kolam():
    """Generate Hridaya Kolam pattern data."""
    try:
        m = request.args.get('m', type=int)
        n = request.args.get('n', type=int)
        
        if m is None or n is None or m < 2 or n < 2:
            return jsonify({
                'sequence': [],
                'matrix': [],
                'radii': [],
                'angles': [],
                'error': 'Invalid parameters. m and n must be integers >= 2.'
            })
        
        if gcd(m, n) != 1:
            return jsonify({
                'sequence': [],
                'matrix': [],
                'radii': [],
                'angles': [],
                'error': f'gcd({m}, {n}) ≠ 1. Choose coprime values.'
            })
        
        sequence = generate_hridaya_sequence(m, n)
        matrix = generate_hridaya_matrix(sequence, m, n)
        radii, angles = generate_polar_coordinates(sequence, m, n)
        
        return jsonify({
            'sequence': sequence,
            'matrix': matrix,
            'radii': radii,
            'angles': angles,
            'error': ''
        })
    except Exception as e:
        return jsonify({
            'sequence': [],
            'matrix': [],
            'radii': [],
            'angles': [],
            'error': str(e)
        }), 500

# =============================================================================
# GENERATOR 3: CHOWKPURANA RANGOLI ROUTES
# Source: mandala-art/chowkpurana kolam/chowkpurana_generator.py
# L-System fractal patterns with Server-Sent Events streaming
# =============================================================================

@app.route('/chowkpurana/generate_stream')
def chowkpurana_generate_stream():
    """Stream Chowkpurana Rangoli generation step by step using Server-Sent Events"""
    
    # Parse query parameters
    config = {
        'size': request.args.get('size', 12, type=int),
        'symmetry': request.args.get('symmetry', 8, type=int),
        'layers': request.args.get('layers', 5, type=int),
        'color_scheme': request.args.get('color_scheme', 'traditional'),
        'dot_grid_type': request.args.get('dot_grid_type', 'fibonacci'),
        'dot_count': request.args.get('dot_count', 150, type=int),
        'central_pattern': request.args.get('central_pattern', 'rose'),
        'central_petals': request.args.get('central_petals', 8, type=int),
        'l_system_pattern': request.args.get('l_system_pattern', 'vine'),
        'l_system_iterations': request.args.get('l_system_iterations', 4, type=int),
        'border_pattern': request.args.get('border_pattern', 'kolam_square'),
        'border_iterations': request.args.get('border_iterations', 3, type=int),
        'include_diyas': request.args.get('include_diyas', 'off') == 'on',
        'include_swastika': request.args.get('include_swastika', 'off') == 'on',
        'seed': request.args.get('seed', None, type=int)
    }
    
    # Speed control
    preview = request.args.get('preview', 'off') == 'on'
    step_delay = 0.01 if preview else 0.03
    
    def generate_steps():
        try:
            generator = ChowkpuranaGenerator(config)
            
            for command in generator.generate_steps(step_delay=step_delay):
                yield f"data: {json.dumps(command)}\n\n"
                
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    return Response(generate_steps(), mimetype='text/event-stream',
                   headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})

@app.route('/chowkpurana/presets')
def chowkpurana_presets():
    """Return available L-system presets and color schemes"""
    return jsonify({
        'l_system_presets': list(LSystem.PRESETS.keys()),
        'color_schemes': list(ColorSchemes.PALETTES.keys()),
        'dot_grids': ['fibonacci', 'square', 'triangular', 'circular'],
        'central_patterns': ['rose', 'maurer', 'epicycloid', 'spirograph', 'lissajous', 'superellipse']
    })

# =============================================================================
# GENERATOR 4: KOLAM TRACE (OpenCV Image Processing)
# Source: Aipan-Kolam/kolam_trace.py
# Processes uploaded kolam images using OpenCV
# Detects dots, lines, and curves for pattern analysis
# =============================================================================

@app.route('/trace/process', methods=['POST'])
def trace_process():
    """
    Process an uploaded kolam image using OpenCV.
    Detects dots and lines/curves, returns traced image with dark dots and mild lines.
    
    Request JSON:
    {
        "image": "base64_encoded_image_string",
        "show_dots": true,
        "show_lines": true,
        "dot_opacity": 100,
        "line_opacity": 30,
        "background_color": "#ffffff"
    }
    
    Response JSON:
    {
        "success": true,
        "traced_image": "base64_encoded_traced_image",
        "num_dots": 25,
        "num_contours": 48,
        "dots": [[x, y, radius], ...]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'image' not in data:
            return jsonify({'success': False, 'error': 'No image provided'}), 400
        
        image_base64 = data['image']
        show_dots = data.get('show_dots', True)
        show_lines = data.get('show_lines', True)
        dot_opacity = data.get('dot_opacity', 100)
        line_opacity = data.get('line_opacity', 30)
        background_color = data.get('background_color', '#ffffff')
        
        # Process the image using OpenCV
        result = trace_kolam_image(
            image_base64,
            show_dots=show_dots,
            show_lines=show_lines,
            dot_opacity=dot_opacity,
            line_opacity=line_opacity,
            background_color=background_color
        )
        
        if 'error' in result:
            return jsonify({'success': False, 'error': result['error']}), 400
        
        return jsonify({
            'success': True,
            'traced_image': result['traced_image'],
            'num_dots': result['num_dots'],
            'num_contours': result['num_contours'],
            'dots': result['dots']
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/trace/health')
def trace_health():
    """Health check endpoint for trace API"""
    return jsonify({
        'status': 'ok',
        'service': 'kolam-trace',
        'opencv_available': True
    })

# =============================================================================
# GENERATOR 1: AIPAN ART GENERATOR (Uttarakhand Traditional Art)
# Source: Aipan-Kolam/aipan_art_generator.py
# Traditional art form from Uttarakhand with geometric patterns
# Features: Circles, dots, petals, symbols, spirals, borders
# Routes: /, /generate, /generate-stream, /presets
# =============================================================================

class AipanDashboard:
    """Dashboard handler for Aipan art generation with mathematical tracking"""
    
    def __init__(self):
        self.math_operations = []
        self.element_count = {
            'circles': 0,
            'dots': 0,
            'petals': 0,
            'symbols': 0,
            'spirals': 0,
            'borders': 0
        }
        self.drawing_steps = []
        self.current_gen = None
    
    def reset_tracking(self):
        """Reset mathematical operation tracking"""
        self.math_operations = []
        self.element_count = {
            'circles': 0,
            'dots': 0,
            'petals': 0,
            'symbols': 0,
            'spirals': 0,
            'borders': 0
        }
        self.drawing_steps = []
    
    def add_operation(self, operation_type, formula, params, description):
        """Track a mathematical operation"""
        operation = {
            'type': operation_type,
            'formula': formula,
            'params': params,
            'description': description
        }
        self.math_operations.append(operation)
        
        # Capture current state as a drawing step
        if self.current_gen and self.current_gen.fig:
            # Save current figure state
            try:
                self.current_gen.fig.canvas.draw()
            except:
                pass  # Agg backend might not support draw()
            
            step_image = self._fig_to_base64(self.current_gen.fig)
            self.drawing_steps.append({
                'image': step_image,
                'operation': operation,
                'step_number': len(self.drawing_steps) + 1
            })
    
    def generate_aipan(self, config):
        """
        Generate Aipan art based on configuration
        Returns image data and mathematical operations
        """
        self.reset_tracking()
        
        # Create generator
        bg_color = config.get('background_color', AIPAN_RED)
        gen = AipanArtGenerator(background_color=bg_color)
        gen.setup_canvas(figsize=(10, 10))
        
        center = (0, 0)
        pattern_type = config.get('pattern_type', 'mandala')
        
        # Generate based on pattern type
        if pattern_type == 'mandala':
            self._generate_custom_mandala(gen, center, config)
        elif pattern_type == 'square':
            self._generate_custom_square(gen, center, config)
        elif pattern_type == 'circular':
            self._generate_custom_circular(gen, center, config)
        # Convert to image
        img_data = self._fig_to_base64(gen.fig)
        
        # Store final step if not already captured
        if not self.drawing_steps or self.drawing_steps[-1]['image'] != img_data:
            self.drawing_steps.append({
                'image': img_data,
                'operation': {'type': 'Complete', 'formula': '', 'params': {}, 'description': 'Pattern complete'},
                'step_number': len(self.drawing_steps) + 1
            })
        
        result = {
            'image': img_data,
            'operations': self.math_operations,
            'element_count': self.element_count,
            'drawing_steps': self.drawing_steps,
            'total_steps': len(self.drawing_steps)
        }
        
        plt.close(gen.fig)
        self.current_gen = None
        
        return result
    
    def _generate_custom_mandala(self, gen, center, config):
        """Generate customizable mandala pattern"""
        # Outer border
        if config.get('outer_border', True):
            outer_radius = config.get('outer_radius', 0.95)
            gen.draw_circle(center, outer_radius, AIPAN_WHITE, linewidth=2)
            self.element_count['circles'] += 1
            self.add_operation(
                'Circle',
                'x² + y² = r²',
                {'radius': outer_radius},
                f'Outer boundary circle at r={outer_radius}'
            )
            
            if config.get('outer_dots', True):
                num_dots = config.get('outer_dot_count', 40)
                gen.draw_dot_ring(center, outer_radius - 0.03, num_dots, 0.012)
                self.element_count['dots'] += num_dots
                self.add_operation(
                    'Dot Ring',
                    'xᵢ = r·cos(2πi/n), yᵢ = r·sin(2πi/n)',
                    {'radius': outer_radius - 0.03, 'n': num_dots},
                    f'{num_dots} dots arranged in circle'
                )
        
        # Zigzag border
        if config.get('zigzag_border', True):
            inner_r = config.get('zigzag_inner', 0.82)
            outer_r = config.get('zigzag_outer', 0.88)
            num_zigs = config.get('zigzag_count', 24)
            gen.draw_zigzag_border(inner_r, outer_r, num_zigs)
            self.element_count['borders'] += 1
            self.add_operation(
                'Zigzag Border',
                'r(θ) = r_mid ± A·sign(i mod 2)',
                {'inner_r': inner_r, 'outer_r': outer_r, 'zigzags': num_zigs},
                f'Zigzag pattern with {num_zigs} alternations'
            )
        
        # Lotus petals
        if config.get('lotus_petals', True):
            petal_symmetry = config.get('petal_symmetry', 12)
            petal_inner = config.get('petal_inner_radius', 0.35)
            petal_outer = config.get('petal_outer_radius', 0.55)
            gen.draw_lotus_ring(center, petal_inner, petal_outer, petal_symmetry)
            self.element_count['petals'] += petal_symmetry
            self.add_operation(
                'Lotus Petals',
                'r(θ) = r₁ + (r₂-r₁)·cos²(θπ/2w)',
                {'inner': petal_inner, 'outer': petal_outer, 'count': petal_symmetry},
                f'{petal_symmetry}-fold symmetric lotus petals'
            )
            
            gen.draw_circle(center, petal_inner, AIPAN_WHITE, linewidth=1.5)
            self.element_count['circles'] += 1
        
        # Decorative spirals
        if config.get('spirals', False):
            spiral_radius = config.get('spiral_radius', 0.72)
            num_spirals = config.get('spiral_count', 16)
            gen.draw_spiral_ring(center, spiral_radius, num_spirals, 0.05)
            self.element_count['spirals'] += num_spirals
            self.add_operation(
                'Spiral Ring',
                'r = a + b·θ, θ ∈ [0, 2πn]',
                {'radius': spiral_radius, 'count': num_spirals},
                f'{num_spirals} Archimedean spirals'
            )
        
        # Central symbol
        symbol = config.get('central_symbol', 'hexagram')
        symbol_size = config.get('symbol_size', 0.22)
        
        if symbol == 'hexagram':
            gen.draw_hexagram(center, symbol_size)
            self.element_count['symbols'] += 1
            self.add_operation(
                'Hexagram',
                'Two triangles: θᵢ = θ₀ + 2πi/3',
                {'radius': symbol_size, 'triangles': 2},
                'Star of David (6-pointed star)'
            )
            
            if config.get('footprints', True):
                gen.draw_footprints(center, 0.12)
                self.element_count['symbols'] += 1
                self.add_operation(
                    'Footprints',
                    'Ellipse + 5 circles for toes',
                    {'size': 0.12},
                    "Laxmi's sacred footprints"
                )
        
        elif symbol == 'om':
            gen.draw_circle(center, symbol_size + 0.03, AIPAN_WHITE, linewidth=2)
            gen.draw_om_symbol(center, symbol_size)
            self.element_count['symbols'] += 1
            self.element_count['circles'] += 1
            self.add_operation(
                'Om Symbol',
                'Multiple Bezier curves',
                {'size': symbol_size},
                'Sacred Om (ॐ) symbol'
            )
        
        elif symbol == 'swastik':
            gen.draw_swastik(center, symbol_size)
            self.element_count['symbols'] += 1
            self.add_operation(
                'Swastik',
                'Cross + 4 perpendicular arms',
                {'size': symbol_size},
                'Ancient sacred symbol'
            )
        
        # Inner dot rings
        if config.get('inner_dots', True):
            dot_rings = config.get('dot_ring_radii', [0.78, 0.58, 0.32])
            dot_counts = config.get('dot_ring_counts', [36, 24, 16])
            for radius, count in zip(dot_rings, dot_counts):
                gen.draw_dot_ring(center, radius, count, 0.01)
                self.element_count['dots'] += count
    
    def _generate_custom_square(self, gen, center, config):
        """Generate customizable square pattern"""
        size = config.get('square_size', 0.95)
        border_width = config.get('border_width', 0.08)
        
        gen.draw_square_border(size, border_width, AIPAN_WHITE, 'dots')
        self.element_count['borders'] += 1
        self.add_operation(
            'Square Border',
            'Rectangle: x,y ∈ [-s, s]',
            {'size': size, 'border_width': border_width},
            'Square decorative border with dots'
        )
        
        if config.get('floral_border', True):
            num_flowers = config.get('flower_count', 10)
            gen.draw_floral_border(size - border_width - 0.05, num_flowers)
            self.element_count['borders'] += 1
            self.element_count['petals'] += num_flowers * 4
        
        # Central mandala in square
        mandala_config = config.copy()
        mandala_config['outer_radius'] = 0.55
        mandala_config['petal_outer_radius'] = 0.48
        mandala_config['petal_inner_radius'] = 0.35
        self._generate_custom_mandala(gen, center, mandala_config)
    
    def _generate_custom_circular(self, gen, center, config):
        """Generate customizable circular plate pattern"""
        # Scalloped edge
        scallop_radius = config.get('scallop_radius', 0.95)
        num_scallops = config.get('scallop_count', 32)
        scallop_depth = config.get('scallop_depth', 0.025)
        
        gen.draw_scallop_ring(center, scallop_radius, num_scallops, scallop_depth)
        self.element_count['borders'] += 1
        self.add_operation(
            'Scalloped Edge',
            'r(θ) = r₀ + A·sin(nθ)',
            {'radius': scallop_radius, 'scallops': num_scallops, 'depth': scallop_depth},
            f'Wave pattern with {num_scallops} scallops'
        )
        
        # Hatched ring
        if config.get('hatching', True):
            gen.draw_circle(center, 0.90, AIPAN_WHITE, linewidth=1.5)
            gen.draw_hatched_ring(center, 0.82, 0.90, 60)
            self.element_count['circles'] += 1
            self.element_count['borders'] += 1
            self.add_operation(
                'Hatched Ring',
                'Radial lines: θᵢ = 2πi/n',
                {'inner': 0.82, 'outer': 0.90, 'lines': 60},
                '60 radial hatching lines'
            )
        
        # Add mandala center
        mandala_config = config.copy()
        mandala_config['outer_radius'] = 0.75
        self._generate_custom_mandala(gen, center, mandala_config)
    
    def _fig_to_base64(self, fig):
        """Convert matplotlib figure to base64 string"""
        buf = io.BytesIO()
        fig.savefig(buf, format='png', dpi=200, bbox_inches='tight', 
                   facecolor=fig.get_facecolor(), pad_inches=0.3)
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        buf.close()
        return img_base64

# Global dashboard instance
dashboard = AipanDashboard()

@app.route('/')
def index():
    """Render main dashboard page"""
    return render_template('index.html')

@app.route('/generate', methods=['POST'])
def generate():
    """Generate Aipan art with given configuration"""
    try:
        config = request.json
        result = dashboard.generate_aipan(config)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/generate-stream')
def generate_stream():
    """Stream Aipan art generation step by step using Server-Sent Events"""
    config = json.loads(request.args.get('config', '{}'))
    
    def generate_steps():
        # Reset tracking
        dashboard.reset_tracking()
        
        # Create generator
        bg_color = config.get('background_color', AIPAN_RED)
        gen = AipanArtGenerator(background_color=bg_color)
        gen.setup_canvas(figsize=(10, 10))
        
        center = (0, 0)
        pattern_type = config.get('pattern_type', 'mandala')
        step_count = 0
        
        def send_step(operation_type, formula, params, description):
            nonlocal step_count
            step_count += 1
            try:
                gen.fig.canvas.draw()
            except:
                pass
            
            buf = io.BytesIO()
            gen.fig.savefig(buf, format='png', dpi=150, bbox_inches='tight',
                           facecolor=gen.fig.get_facecolor(), pad_inches=0.2)
            buf.seek(0)
            img_base64 = base64.b64encode(buf.read()).decode('utf-8')
            buf.close()
            
            data = {
                'step': step_count,
                'image': img_base64,
                'operation': {
                    'type': operation_type,
                    'formula': formula,
                    'params': params,
                    'description': description
                }
            }
            return f"data: {json.dumps(data)}\n\n"
        
        # Generate pattern with streaming
        if pattern_type == 'mandala':
            # Outer border
            if config.get('outer_border', True):
                outer_radius = config.get('outer_radius', 0.95)
                gen.draw_circle(center, outer_radius, AIPAN_WHITE, linewidth=2)
                yield send_step('Circle', 'x² + y² = r²', {'radius': outer_radius}, 
                               f'Outer boundary circle at r={outer_radius}')
                
                if config.get('outer_dots', True):
                    num_dots = config.get('outer_dot_count', 40)
                    gen.draw_dot_ring(center, outer_radius - 0.03, num_dots, 0.012)
                    yield send_step('Dot Ring', 'xᵢ = r·cos(2πi/n), yᵢ = r·sin(2πi/n)',
                                   {'radius': outer_radius - 0.03, 'n': num_dots},
                                   f'{num_dots} dots arranged in circle')
            
            # Zigzag border
            if config.get('zigzag_border', True):
                inner_r = config.get('zigzag_inner', 0.82)
                outer_r = config.get('zigzag_outer', 0.88)
                num_zigs = config.get('zigzag_count', 24)
                gen.draw_zigzag_border(inner_r, outer_r, num_zigs)
                yield send_step('Zigzag Border', 'r(θ) = r_mid ± A·sign(i mod 2)',
                               {'inner_r': inner_r, 'outer_r': outer_r, 'zigzags': num_zigs},
                               f'Zigzag pattern with {num_zigs} alternations')
            
            # Inner dot ring
            gen.draw_dot_ring(center, 0.78, 36, 0.01)
            yield send_step('Dot Ring', 'xᵢ = r·cos(2πi/n), yᵢ = r·sin(2πi/n)',
                           {'radius': 0.78, 'n': 36}, '36 dots at inner ring')
            
            # Lotus petals - draw one by one
            if config.get('lotus_petals', True):
                petal_symmetry = config.get('petal_symmetry', 12)
                petal_inner = config.get('petal_inner_radius', 0.35)
                petal_outer = config.get('petal_outer_radius', 0.55)
                
                for i in range(petal_symmetry):
                    angle = 2 * np.pi * i / petal_symmetry
                    gen.draw_lotus_petal(center, angle, petal_inner, petal_outer, AIPAN_WHITE)
                    yield send_step('Lotus Petal', 'r(θ) = r₁ + (r₂-r₁)·cos²(θπ/2w)',
                                   {'petal': i + 1, 'angle': f'{np.degrees(angle):.1f}°'},
                                   f'Lotus petal {i + 1} of {petal_symmetry}')
                
                gen.draw_circle(center, petal_inner, AIPAN_WHITE, linewidth=1.5)
                yield send_step('Circle', 'x² + y² = r²', {'radius': petal_inner},
                               f'Inner petal boundary at r={petal_inner}')
            
            # Spirals
            if config.get('spirals', False):
                spiral_radius = config.get('spiral_radius', 0.72)
                num_spirals = config.get('spiral_count', 16)
                for i in range(num_spirals):
                    angle = 2 * np.pi * i / num_spirals
                    spiral_center = (center[0] + spiral_radius * np.cos(angle),
                                    center[1] + spiral_radius * np.sin(angle))
                    gen.draw_spiral(spiral_center, 0.005, 0.05, 1.5, AIPAN_WHITE, 1.5)
                    yield send_step('Spiral', 'r = a + b·θ',
                                   {'spiral': i + 1, 'angle': f'{np.degrees(angle):.1f}°'},
                                   f'Spiral {i + 1} of {num_spirals}')
            
            # Wave border (alternative to zigzag)
            if config.get('wave_border', False):
                wave_count = config.get('wave_count', 24)
                gen.draw_wave_border(0.85, wave_count, 0.03, AIPAN_WHITE)
                yield send_step('Wave Border', 'r(θ) = r₀ + A·sin(nθ)',
                               {'waves': wave_count, 'radius': 0.85},
                               f'Sinusoidal wave pattern with {wave_count} waves')
            
            # Scallop border
            if config.get('scallop_border', False):
                scallop_count = config.get('scallop_count', 36)
                gen.draw_scallop_ring(center, 0.90, scallop_count, 0.025, AIPAN_WHITE)
                yield send_step('Scallop Border', 'r(θ) = r₀ + A·sin(nθ)',
                               {'scallops': scallop_count},
                               f'Scalloped edge with {scallop_count} curves')
            
            # Star border
            if config.get('star_border', False):
                star_points = config.get('star_points', 16)
                gen.draw_rangoli_star(center, 0.88, star_points, AIPAN_WHITE)
                yield send_step('Star Border', 'Alternating radii pattern',
                               {'points': star_points, 'radius': 0.88},
                               f'{star_points}-pointed star border')
            
            # Paisley ring
            if config.get('paisley_ring', False):
                paisley_count = config.get('paisley_count', 8)
                gen.draw_paisley_ring(center, 0.68, paisley_count, 0.08, AIPAN_WHITE)
                yield send_step('Paisley Ring', 'Cardioid curve: r = a(1-cosθ)',
                               {'count': paisley_count, 'radius': 0.68},
                               f'{paisley_count} paisley motifs in ring')
            
            # Flower ring
            if config.get('flower_ring', False):
                flower_count = config.get('flower_count', 12)
                gen.draw_flower_ring(center, 0.72, flower_count, 0.045, AIPAN_WHITE, 6)
                yield send_step('Flower Ring', 'r = |cos(n·θ/2)| rose curve',
                               {'count': flower_count, 'radius': 0.72},
                               f'{flower_count} decorative flowers')
            
            # Inner flower ring
            if config.get('flower_inner_ring', False):
                gen.draw_flower_ring(center, 0.48, 8, 0.035, AIPAN_WHITE, 5)
                yield send_step('Inner Flowers', 'r = |cos(n·θ/2)| rose curve',
                               {'count': 8, 'radius': 0.48},
                               '8 small flowers in inner ring')
            
            # Double lotus (layered petals)
            if config.get('double_lotus', False) and config.get('lotus_petals', True):
                petal_symmetry = config.get('petal_symmetry', 12)
                petal_inner = config.get('petal_inner_radius', 0.35)
                petal_outer = config.get('petal_outer_radius', 0.55)
                mid_radius = (petal_inner + petal_outer) / 2
                
                # Second layer of petals (rotated)
                for i in range(petal_symmetry):
                    angle = np.pi / petal_symmetry + 2 * np.pi * i / petal_symmetry
                    gen.draw_lotus_petal(center, angle, petal_inner * 0.9, mid_radius, AIPAN_WHITE)
                yield send_step('Double Lotus Layer', 'Rotated petal layer',
                               {'petals': petal_symmetry, 'offset': '15°'},
                               f'Second layer of {petal_symmetry} petals offset')
            
            # Diyas (oil lamps)
            if config.get('diyas', False):
                diya_count = config.get('diya_count', 8)
                gen.draw_diya_ring(center, 0.65, diya_count, 0.05, AIPAN_WHITE)
                yield send_step('Diya Ring', 'Lamp: bowl + flame shapes',
                               {'count': diya_count, 'radius': 0.65},
                               f'{diya_count} sacred oil lamps')
            
            # Bells
            if config.get('bells', False):
                bell_count = config.get('bell_count', 8)
                gen.draw_bell_ring(center, 0.60, bell_count, 0.04, AIPAN_WHITE)
                yield send_step('Bell Ring', 'Bell curve: cos-based shape',
                               {'count': bell_count, 'radius': 0.60},
                               f'{bell_count} temple bells')
            
            # Chain pattern (interlocking circles)
            if config.get('chain_pattern', False):
                gen.draw_chain_pattern(center, 0.75, 24, 0.025, AIPAN_WHITE)
                yield send_step('Chain Pattern', 'Interlocking circles',
                               {'links': 24, 'radius': 0.75},
                               '24 interlocking circle chain')
            
            # Rice grains
            if config.get('rice_grains', False):
                gen.draw_rice_grain_ring(center, 0.52, 16, 0.025, AIPAN_WHITE)
                yield send_step('Rice Grains', 'Ellipse: (x/a)² + (y/b)² = 1',
                               {'count': 16, 'radius': 0.52},
                               '16 auspicious rice grains (akshat)')
            
            # Petal burst (radiating petals)
            if config.get('petal_burst', False):
                gen.draw_petal_burst(center, 0.45, 16, AIPAN_WHITE)
                yield send_step('Petal Burst', 'Radial elongated petals',
                               {'petals': 16, 'radius': 0.45},
                               '16 radiating decorative petals')
            
            # Star pattern
            if config.get('star_pattern', False):
                star_points = config.get('inner_star_points', 8)
                gen.draw_rangoli_star(center, 0.32, star_points, AIPAN_WHITE)
                yield send_step('Star Pattern', 'Alternating radii: r₁, r₂',
                               {'points': star_points, 'radius': 0.32},
                               f'{star_points}-pointed decorative star')
            
            # Central symbol
            symbol = config.get('central_symbol', 'hexagram')
            symbol_size = config.get('symbol_size', 0.22)
            
            gen.draw_circle(center, symbol_size + 0.06, AIPAN_WHITE, linewidth=1.5)
            yield send_step('Circle', 'x² + y² = r²', {'radius': symbol_size + 0.06},
                           'Inner circle for central symbol')
            
            gen.draw_dot_ring(center, symbol_size + 0.03, 16, 0.01)
            yield send_step('Dot Ring', 'xᵢ = r·cos(2πi/n), yᵢ = r·sin(2πi/n)',
                           {'radius': symbol_size + 0.03, 'n': 16}, '16 dots around center')
            
            if symbol == 'hexagram':
                gen.draw_hexagram(center, symbol_size)
                yield send_step('Hexagram', 'Two triangles: θᵢ = θ₀ + 2πi/3',
                               {'radius': symbol_size}, 'Star of David (6-pointed star)')
                
                if config.get('footprints', True):
                    gen.draw_footprints(center, 0.12)
                    yield send_step('Footprints', 'Ellipse + 5 toe circles',
                                   {'size': 0.12}, "Laxmi's sacred footprints")
            
            elif symbol == 'om':
                gen.draw_om_symbol(center, symbol_size)
                yield send_step('Om Symbol', 'Bezier curves composite',
                               {'size': symbol_size}, 'Sacred Om (ॐ) symbol')
            
            elif symbol == 'swastik':
                gen.draw_swastik(center, symbol_size)
                yield send_step('Swastik', 'Cross + 4 perpendicular arms',
                               {'size': symbol_size}, 'Ancient sacred symbol')
            
            elif symbol == 'kalash':
                gen.draw_kalash(center, symbol_size * 1.2)
                yield send_step('Kalash', 'Sacred pot with coconut & leaves',
                               {'size': symbol_size * 1.2}, 'Kalash - symbol of abundance')
                
                if config.get('footprints', True):
                    gen.draw_footprints((center[0], center[1] - symbol_size * 0.4), 0.08)
                    yield send_step('Footprints', 'Ellipse + 5 toe circles',
                                   {'size': 0.08}, "Laxmi's sacred footprints below Kalash")
        
        elif pattern_type == 'square':
            # Square border
            size = config.get('square_size', 0.95)
            gen.draw_square_border(size, 0.08, AIPAN_WHITE, 'dots')
            yield send_step('Square Border', 'Rectangle: x,y ∈ [-s, s]',
                           {'size': size}, 'Square decorative border')
            
            # Central mandala
            gen.draw_circle(center, 0.55, AIPAN_WHITE, linewidth=2)
            yield send_step('Circle', 'x² + y² = r²', {'radius': 0.55}, 'Central mandala circle')
            
            if config.get('lotus_petals', True):
                petal_symmetry = config.get('petal_symmetry', 12)
                for i in range(petal_symmetry):
                    angle = 2 * np.pi * i / petal_symmetry
                    gen.draw_lotus_petal(center, angle, 0.30, 0.48, AIPAN_WHITE)
                    yield send_step('Lotus Petal', 'r(θ) = r₁ + (r₂-r₁)·cos²(θπ/2w)',
                                   {'petal': i + 1}, f'Petal {i + 1} of {petal_symmetry}')
            
            # Central symbol for square pattern
            symbol = config.get('central_symbol', 'hexagram')
            symbol_size = config.get('symbol_size', 0.18)
            
            gen.draw_circle(center, symbol_size + 0.04, AIPAN_WHITE, linewidth=1.5)
            yield send_step('Circle', 'x² + y² = r²', {'radius': symbol_size + 0.04},
                           'Inner circle for central symbol')
            
            if symbol == 'hexagram':
                gen.draw_hexagram(center, symbol_size)
                yield send_step('Hexagram', 'Two overlapping triangles',
                               {'radius': symbol_size}, 'Central hexagram')
                if config.get('footprints', True):
                    gen.draw_footprints(center, symbol_size * 0.5)
                    yield send_step('Footprints', 'Ellipse + 5 toe circles',
                                   {'size': symbol_size * 0.5}, "Laxmi's sacred footprints")
            
            elif symbol == 'om':
                gen.draw_om_symbol(center, symbol_size)
                yield send_step('Om Symbol', 'Bezier curves composite',
                               {'size': symbol_size}, 'Sacred Om (ॐ) symbol')
            
            elif symbol == 'swastik':
                gen.draw_swastik(center, symbol_size)
                yield send_step('Swastik', 'Cross + 4 perpendicular arms',
                               {'size': symbol_size}, 'Ancient sacred symbol')
            
            elif symbol == 'kalash':
                gen.draw_kalash(center, symbol_size * 1.0)
                yield send_step('Kalash', 'Sacred pot with coconut & leaves',
                               {'size': symbol_size}, 'Kalash - symbol of abundance')
        
        elif pattern_type == 'circular':
            # Scalloped edge
            scallop_count = config.get('scallop_count', 32)
            gen.draw_scallop_ring(center, 0.95, scallop_count, 0.025)
            yield send_step('Scalloped Edge', 'r(θ) = r₀ + A·sin(nθ)',
                           {'scallops': scallop_count}, f'{scallop_count} scallop wave pattern')
            
            if config.get('hatching', True):
                gen.draw_circle(center, 0.90, AIPAN_WHITE, linewidth=1.5)
                yield send_step('Circle', 'x² + y² = r²', {'radius': 0.90}, 'Hatching boundary')
                
                gen.draw_hatched_ring(center, 0.82, 0.90, 60)
                yield send_step('Hatched Ring', 'Radial lines: θᵢ = 2πi/n',
                               {'lines': 60}, '60 radial hatching lines')
            
            gen.draw_circle(center, 0.75, AIPAN_WHITE, linewidth=2)
            yield send_step('Circle', 'x² + y² = r²', {'radius': 0.75}, 'Inner boundary')
            
            if config.get('lotus_petals', True):
                petal_symmetry = config.get('petal_symmetry', 12)
                for i in range(petal_symmetry):
                    angle = 2 * np.pi * i / petal_symmetry
                    gen.draw_lotus_petal(center, angle, 0.40, 0.65, AIPAN_WHITE)
                    yield send_step('Lotus Petal', 'Rose curve variation',
                                   {'petal': i + 1}, f'Petal {i + 1} of {petal_symmetry}')
            
            # Central symbol for circular pattern
            symbol = config.get('central_symbol', 'hexagram')
            symbol_size = config.get('symbol_size', 0.18)
            
            gen.draw_circle(center, 0.35, AIPAN_WHITE, linewidth=1.5)
            yield send_step('Circle', 'x² + y² = r²', {'radius': 0.35},
                           'Inner circle for central symbol')
            
            gen.draw_dot_ring(center, 0.32, 16, 0.01)
            yield send_step('Dot Ring', 'xᵢ = r·cos(2πi/n), yᵢ = r·sin(2πi/n)',
                           {'radius': 0.32, 'n': 16}, '16 dots around center')
            
            if symbol == 'hexagram':
                gen.draw_hexagram(center, symbol_size)
                yield send_step('Hexagram', 'Two overlapping triangles',
                               {'radius': symbol_size}, 'Central hexagram')
                if config.get('footprints', True):
                    gen.draw_footprints(center, symbol_size * 0.5)
                    yield send_step('Footprints', 'Ellipse + 5 toe circles',
                                   {'size': symbol_size * 0.5}, "Laxmi's sacred footprints")
            
            elif symbol == 'om':
                gen.draw_om_symbol(center, symbol_size)
                yield send_step('Om Symbol', 'Bezier curves composite',
                               {'size': symbol_size}, 'Sacred Om (ॐ) symbol')
            
            elif symbol == 'swastik':
                gen.draw_swastik(center, symbol_size)
                yield send_step('Swastik', 'Cross + 4 perpendicular arms',
                               {'size': symbol_size}, 'Ancient sacred symbol')
            
            elif symbol == 'kalash':
                gen.draw_kalash(center, symbol_size * 1.0)
                yield send_step('Kalash', 'Sacred pot with coconut & leaves',
                               {'size': symbol_size}, 'Kalash - symbol of abundance')
        
        # Final complete message
        buf = io.BytesIO()
        gen.fig.savefig(buf, format='png', dpi=200, bbox_inches='tight',
                       facecolor=gen.fig.get_facecolor(), pad_inches=0.3)
        buf.seek(0)
        final_image = base64.b64encode(buf.read()).decode('utf-8')
        buf.close()
        
        yield f"data: {json.dumps({'complete': True, 'image': final_image, 'total_steps': step_count})}\n\n"
        
        plt.close(gen.fig)
    
    return Response(generate_steps(), mimetype='text/event-stream',
                   headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})

@app.route('/presets')
def get_presets():
    """Return preset configurations"""
    presets = {
        'classic': {
            'name': 'Classic Mandala',
            'pattern_type': 'mandala',
            'background_color': AIPAN_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 40,
            'zigzag_border': True,
            'zigzag_inner': 0.82,
            'zigzag_outer': 0.88,
            'zigzag_count': 24,
            'lotus_petals': True,
            'petal_symmetry': 12,
            'petal_inner_radius': 0.35,
            'petal_outer_radius': 0.55,
            'spirals': False,
            'central_symbol': 'hexagram',
            'symbol_size': 0.22,
            'footprints': True,
            'inner_dots': True
        },
        'om': {
            'name': 'Om Mandala',
            'pattern_type': 'mandala',
            'background_color': AIPAN_DEEP_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'zigzag_border': False,
            'lotus_petals': True,
            'petal_symmetry': 8,
            'petal_inner_radius': 0.35,
            'petal_outer_radius': 0.52,
            'spirals': False,
            'central_symbol': 'om',
            'symbol_size': 0.15,
            'footprints': False,
            'inner_dots': True
        },
        'square': {
            'name': 'Square Aipan',
            'pattern_type': 'square',
            'background_color': AIPAN_RED,
            'square_size': 0.95,
            'border_width': 0.08,
            'floral_border': True,
            'flower_count': 10,
            'central_symbol': 'hexagram',
            'footprints': True,
            'lotus_petals': True,
            'petal_symmetry': 12
        },
        'circular': {
            'name': 'Circular Plate',
            'pattern_type': 'circular',
            'background_color': AIPAN_RED,
            'scallop_radius': 0.95,
            'scallop_count': 32,
            'scallop_depth': 0.025,
            'hatching': True,
            'lotus_petals': True,
            'petal_symmetry': 12,
            'central_symbol': 'om',
            'footprints': False
        },
        'elaborate': {
            'name': 'Elaborate Mandala',
            'pattern_type': 'mandala',
            'background_color': AIPAN_DEEP_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 48,
            'zigzag_border': True,
            'zigzag_count': 32,
            'lotus_petals': True,
            'petal_symmetry': 16,
            'petal_inner_radius': 0.35,
            'petal_outer_radius': 0.60,
            'spirals': True,
            'spiral_radius': 0.72,
            'spiral_count': 20,
            'central_symbol': 'hexagram',
            'symbol_size': 0.22,
            'footprints': True,
            'inner_dots': True
        },
        'minimal': {
            'name': 'Minimal Lotus',
            'pattern_type': 'mandala',
            'background_color': AIPAN_RED,
            'outer_border': True,
            'outer_radius': 0.90,
            'outer_dots': False,
            'zigzag_border': False,
            'lotus_petals': True,
            'petal_symmetry': 8,
            'petal_inner_radius': 0.30,
            'petal_outer_radius': 0.70,
            'spirals': False,
            'central_symbol': 'om',
            'symbol_size': 0.18,
            'footprints': False,
            'inner_dots': False
        },
        'festive': {
            'name': 'Festive Diwali',
            'pattern_type': 'mandala',
            'background_color': AIPAN_DEEP_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 48,
            'zigzag_border': True,
            'zigzag_count': 28,
            'lotus_petals': True,
            'petal_symmetry': 16,
            'petal_inner_radius': 0.38,
            'petal_outer_radius': 0.58,
            'spirals': False,
            'diyas': True,
            'diya_count': 12,
            'bells': True,
            'bell_count': 8,
            'central_symbol': 'kalash',
            'symbol_size': 0.25,
            'footprints': True,
            'inner_dots': True,
            'flower_ring': True,
            'flower_count': 12
        },
        'paisley': {
            'name': 'Paisley Paradise',
            'pattern_type': 'mandala',
            'background_color': AIPAN_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 36,
            'zigzag_border': False,
            'wave_border': True,
            'wave_count': 24,
            'lotus_petals': True,
            'petal_symmetry': 12,
            'petal_inner_radius': 0.35,
            'petal_outer_radius': 0.52,
            'paisley_ring': True,
            'paisley_count': 8,
            'spirals': False,
            'central_symbol': 'hexagram',
            'symbol_size': 0.20,
            'footprints': True,
            'chain_pattern': True
        },
        'temple': {
            'name': 'Temple Style',
            'pattern_type': 'mandala',
            'background_color': AIPAN_DEEP_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 40,
            'zigzag_border': True,
            'zigzag_count': 20,
            'lotus_petals': True,
            'petal_symmetry': 16,
            'double_lotus': True,
            'petal_inner_radius': 0.35,
            'petal_outer_radius': 0.55,
            'bells': True,
            'bell_count': 12,
            'spirals': False,
            'central_symbol': 'om',
            'symbol_size': 0.18,
            'kalash': True,
            'conch': True,
            'footprints': True,
            'rice_grains': True
        },
        'floral': {
            'name': 'Floral Garden',
            'pattern_type': 'mandala',
            'background_color': AIPAN_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': False,
            'scallop_border': True,
            'scallop_count': 36,
            'zigzag_border': False,
            'lotus_petals': True,
            'petal_symmetry': 12,
            'petal_inner_radius': 0.30,
            'petal_outer_radius': 0.50,
            'flower_ring': True,
            'flower_count': 16,
            'flower_inner_ring': True,
            'spirals': False,
            'petal_burst': True,
            'central_symbol': 'hexagram',
            'symbol_size': 0.18,
            'footprints': False
        },
        'royal': {
            'name': 'Royal Heritage',
            'pattern_type': 'mandala',
            'background_color': AIPAN_DEEP_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 52,
            'zigzag_border': True,
            'zigzag_count': 32,
            'lotus_petals': True,
            'petal_symmetry': 20,
            'double_lotus': True,
            'petal_inner_radius': 0.38,
            'petal_outer_radius': 0.60,
            'paisley_ring': True,
            'paisley_count': 10,
            'spirals': True,
            'spiral_count': 16,
            'star_pattern': True,
            'star_points': 12,
            'central_symbol': 'hexagram',
            'symbol_size': 0.22,
            'footprints': True,
            'chain_pattern': True,
            'inner_dots': True
        },
        'wedding': {
            'name': 'Wedding Special',
            'pattern_type': 'mandala',
            'background_color': AIPAN_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 44,
            'zigzag_border': True,
            'zigzag_count': 24,
            'lotus_petals': True,
            'petal_symmetry': 16,
            'double_lotus': True,
            'petal_inner_radius': 0.35,
            'petal_outer_radius': 0.55,
            'paisley_ring': True,
            'paisley_count': 8,
            'diyas': True,
            'diya_count': 8,
            'central_symbol': 'kalash',
            'symbol_size': 0.22,
            'footprints': True,
            'flower_ring': True,
            'rice_grains': True,
            'chain_pattern': True
        },
        'star': {
            'name': 'Star Mandala',
            'pattern_type': 'mandala',
            'background_color': AIPAN_RED,
            'outer_border': True,
            'outer_radius': 0.95,
            'outer_dots': True,
            'outer_dot_count': 36,
            'zigzag_border': False,
            'star_border': True,
            'star_points': 16,
            'lotus_petals': True,
            'petal_symmetry': 8,
            'petal_inner_radius': 0.30,
            'petal_outer_radius': 0.48,
            'star_pattern': True,
            'inner_star_points': 8,
            'spirals': False,
            'central_symbol': 'swastik',
            'symbol_size': 0.15,
            'footprints': False,
            'petal_burst': True
        }
    }
    return jsonify(presets)


# =============================================================================
# GENERATOR 5: ALPONA KOLAM (Bengali Traditional Floor Art)
# Source: Alpona-main/alponagen.py (pattern functions ported to this file)
# Traditional Bengali floor art with layered circular patterns
# Features: Spirals, triangles, circles, sunburst, lotus petals, checkerboard
# Routes: /api/alpona/health, /api/alpona/patterns, /api/alpona/generate,
#         /api/alpona/generate-step, /api/alpona/download
# =============================================================================

def alpona_lerp(a, b, t):
    """Linear interpolation between a and b by factor t."""
    return a + (b - a) * t

def alpona_get_line_width(is_filled):
    """Determines line width: thicker for outlined, thinner for filled."""
    return alpona_random.randint(1, 2) if is_filled else alpona_random.randint(2, 4)

# Alpona pattern drawing functions
def alpona_draw_spiral(draw, environment, inner_r, outer_r):
    """Draws a spiral pattern between two radii."""
    points = []
    turns = alpona_random.randint(4, 7)
    line_width = alpona_random.randint(1, 2)
    center = environment["center"]
    white = environment["white"]
    for t_val in np.linspace(0, 2 * math.pi * turns, 300):
        r = alpona_lerp(inner_r, outer_r, t_val / (2 * math.pi * turns))
        points.append((center[0] + r * math.cos(t_val), center[1] + r * math.sin(t_val)))
    draw.line(points, fill=white + (180,), width=line_width)

def alpona_draw_triangles_base(draw, environment, inner_r, outer_r, is_filled):
    """Draws a series of triangles arranged in a circular pattern."""
    n_triangles = alpona_random.randint(16, 30)
    line_width = alpona_get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    for i in range(n_triangles):
        angle1 = 2 * math.pi * i / n_triangles
        angle2 = 2 * math.pi * (i + 1) / n_triangles
        mid_angle = (angle1 + angle2) / 2
        p1 = (center[0] + inner_r * math.cos(angle1), center[1] + inner_r * math.sin(angle1))
        p2 = (center[0] + inner_r * math.cos(angle2), center[1] + inner_r * math.sin(angle2))
        p3 = (center[0] + outer_r * math.cos(mid_angle), center[1] + outer_r * math.sin(mid_angle))
        if is_filled:
            arc_points = []
            num_arc_segments = 10
            for step in range(num_arc_segments + 1):
                t = step / num_arc_segments
                current_angle = alpona_lerp(angle2, angle1, t)
                arc_x = center[0] + inner_r * math.cos(current_angle)
                arc_y = center[1] + inner_r * math.sin(current_angle)
                arc_points.append((arc_x, arc_y))
            polygon_points = [p3] + arc_points
            draw.polygon(polygon_points, fill=white + (200,), outline=white + (220,) if line_width > 1 else None, width=line_width)
        else:
            draw.line([p1, p3], fill=white + (200,), width=line_width)
            draw.line([p2, p3], fill=white + (200,), width=line_width)

def alpona_draw_triangles_filled(draw, environment, inner_r, outer_r):
    alpona_draw_triangles_base(draw, environment, inner_r, outer_r, True)

def alpona_draw_triangles_outlined(draw, environment, inner_r, outer_r):
    alpona_draw_triangles_base(draw, environment, inner_r, outer_r, False)

def alpona_draw_circles_base(draw, environment, inner_r, outer_r, is_filled):
    """Draws circles arranged in a circular pattern."""
    n_circles = alpona_random.randint(10, 20)
    line_width = alpona_random.randint(1, 2) if is_filled else alpona_random.randint(2, 4)
    r_placement = alpona_lerp(inner_r, outer_r, alpona_random.uniform(0.3, 0.7))
    radius = min((outer_r - inner_r) / alpona_random.uniform(2.5, 4.0), 
                 (2 * math.pi * r_placement / n_circles) / alpona_random.uniform(2.5, 4.0))
    center = environment["center"]
    white = environment["white"]
    for i in range(n_circles):
        theta = 2 * math.pi * i / n_circles
        x = center[0] + r_placement * math.cos(theta)
        y = center[1] + r_placement * math.sin(theta)
        if is_filled:
            draw.ellipse([x - radius, y - radius, x + radius, y + radius], 
                        fill=white + (180,), outline=white + (200,) if line_width > 1 else None, width=line_width)
        else:
            draw.ellipse([x - radius, y - radius, x + radius, y + radius], 
                        outline=white + (180,), width=line_width)

def alpona_draw_circles_filled(draw, environment, inner_r, outer_r):
    alpona_draw_circles_base(draw, environment, inner_r, outer_r, True)

def alpona_draw_circles_outlined(draw, environment, inner_r, outer_r):
    alpona_draw_circles_base(draw, environment, inner_r, outer_r, False)

def alpona_draw_petals_base(draw, environment, inner_r, outer_r, is_filled):
    """Draws petal-like shapes arranged in a circular pattern."""
    n_petals = alpona_random.randint(10, 20)
    line_width = alpona_random.randint(1, 2) if is_filled else alpona_random.randint(2, 4)
    center = environment["center"]
    white = environment["white"]
    for i in range(n_petals):
        angle = 2 * math.pi * i / n_petals
        p1 = (center[0] + inner_r * math.cos(angle), center[1] + inner_r * math.sin(angle))
        p2 = (center[0] + outer_r * math.cos(angle + math.pi / n_petals),
              center[1] + outer_r * math.sin(angle + math.pi / n_petals))
        p3 = (center[0] + outer_r * math.cos(angle - math.pi / n_petals),
              center[1] + outer_r * math.sin(angle - math.pi / n_petals))
        if is_filled:
            draw.polygon([p1, p2, p3], fill=white + (180,), outline=white + (200,) if line_width > 1 else None, width=line_width)
        else:
            draw.polygon([p1, p2, p3], outline=white + (180,), width=line_width)

def alpona_draw_petals_filled(draw, environment, inner_r, outer_r):
    alpona_draw_petals_base(draw, environment, inner_r, outer_r, True)

def alpona_draw_petals_outlined(draw, environment, inner_r, outer_r):
    alpona_draw_petals_base(draw, environment, inner_r, outer_r, False)

def alpona_draw_sunburst_base(draw, environment, inner_r, outer_r, is_filled):
    """Draws sunburst rays."""
    n_rays = alpona_random.randint(24, 48)
    line_width = alpona_get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    for i in range(n_rays):
        angle = 2 * math.pi * i / n_rays
        angle_offset = (math.pi / n_rays) * 0.2
        p1 = (center[0] + inner_r * math.cos(angle), center[1] + inner_r * math.sin(angle))
        p2 = (center[0] + outer_r * math.cos(angle - angle_offset), center[1] + outer_r * math.sin(angle - angle_offset))
        p3 = (center[0] + outer_r * math.cos(angle + angle_offset), center[1] + outer_r * math.sin(angle + angle_offset))
        if is_filled:
            draw.polygon([p1, p2, p3], fill=white + (200,))
        else:
            draw.polygon([p1, p2, p3], outline=white + (200,), width=line_width)

def alpona_draw_sunburst_filled(draw, environment, inner_r, outer_r):
    alpona_draw_sunburst_base(draw, environment, inner_r, outer_r, True)

def alpona_draw_sunburst_outlined(draw, environment, inner_r, outer_r):
    alpona_draw_sunburst_base(draw, environment, inner_r, outer_r, False)

def alpona_draw_lotus_petals_base(draw, environment, inner_r, outer_r, is_filled):
    """Draws lotus petals."""
    n_petals = alpona_random.randint(8, 16)
    line_width = alpona_get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    petal_width_factor = (math.pi / n_petals) * 0.8
    for i in range(n_petals):
        base_angle = 2 * math.pi * i / n_petals
        points_half = []
        for t in np.linspace(0, 1, 15):
            r = alpona_lerp(inner_r, outer_r, t)
            angle_offset = petal_width_factor * math.sin(t * math.pi)
            points_half.append((
                center[0] + r * math.cos(base_angle + angle_offset),
                center[1] + r * math.sin(base_angle + angle_offset)
            ))
        points_full = points_half + points_half[-2::-1]
        if is_filled:
            draw.polygon(points_full, fill=white + (180,))
        else:
            draw.line(points_full, fill=white + (180,), width=line_width, joint="curve")

def alpona_draw_lotus_petals_filled(draw, environment, inner_r, outer_r):
    alpona_draw_lotus_petals_base(draw, environment, inner_r, outer_r, True)

def alpona_draw_lotus_petals_outlined(draw, environment, inner_r, outer_r):
    alpona_draw_lotus_petals_base(draw, environment, inner_r, outer_r, False)

def alpona_draw_checkerboard(draw, environment, inner_r, outer_r):
    """Draws checkerboard pattern."""
    n_angular = alpona_random.randint(32, 64)
    n_radial = alpona_random.randint(3, 6)
    center = environment["center"]
    white = environment["white"]
    for j in range(n_radial):
        r1 = alpona_lerp(inner_r, outer_r, j / n_radial)
        r2 = alpona_lerp(inner_r, outer_r, (j + 1) / n_radial)
        for i in range(n_angular):
            if (i + j) % 2 == 0:
                continue
            angle1 = 2 * math.pi * i / n_angular
            angle2 = 2 * math.pi * (i + 1) / n_angular
            p1 = (center[0] + r1 * math.cos(angle1), center[1] + r1 * math.sin(angle1))
            p2 = (center[0] + r1 * math.cos(angle2), center[1] + r1 * math.sin(angle2))
            p3 = (center[0] + r2 * math.cos(angle2), center[1] + r2 * math.sin(angle2))
            p4 = (center[0] + r2 * math.cos(angle1), center[1] + r2 * math.sin(angle1))
            draw.polygon([p1, p2, p3, p4], fill=white + (180,))

def alpona_draw_braid(draw, environment, inner_r, outer_r):
    """Draws braid pattern."""
    segments = 150
    freq = alpona_random.randint(16, 24)
    line_width = alpona_get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    mid_r = (inner_r + outer_r) / 2
    amplitude = (outer_r - inner_r) / 2
    for phase in [0, math.pi]:
        points = []
        for i in range(segments + 1):
            theta = 2 * math.pi * i / segments
            r = mid_r + amplitude * math.sin(theta * freq + phase)
            points.append((center[0] + r * math.cos(theta), center[1] + r * math.sin(theta)))
        draw.line(points, fill=white + (180,), width=line_width, joint="curve")

def alpona_draw_sprouts(draw, environment, inner_r, outer_r):
    """Draws sprout pattern."""
    n_sprouts = alpona_random.randint(10, 20)
    line_width = alpona_get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    branch_angle = math.pi / 4
    for i in range(n_sprouts):
        angle = 2 * math.pi * i / n_sprouts
        p_start = (center[0] + inner_r * math.cos(angle), center[1] + inner_r * math.sin(angle))
        p_end = (center[0] + outer_r * math.cos(angle), center[1] + outer_r * math.sin(angle))
        draw.line([p_start, p_end], fill=white+(180,), width=line_width)
        mid_r = (inner_r + outer_r) / 2
        branch_length = (outer_r - inner_r) * 0.3
        p_mid = (center[0] + mid_r * math.cos(angle), center[1] + mid_r * math.sin(angle))
        p_branch1 = (p_mid[0] + branch_length * math.cos(angle + branch_angle),
                     p_mid[1] + branch_length * math.sin(angle + branch_angle))
        draw.line([p_mid, p_branch1], fill=white+(180,), width=line_width)
        p_branch2 = (p_mid[0] + branch_length * math.cos(angle - branch_angle),
                     p_mid[1] + branch_length * math.sin(angle - branch_angle))
        draw.line([p_mid, p_branch2], fill=white+(180,), width=line_width)

def alpona_draw_radial_lines(draw, environment, inner_r, outer_r):
    """Draws radial lines."""
    n_lines = alpona_random.randint(20, 40)
    line_width = alpona_get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    for i in range(n_lines):
        angle = 2 * math.pi * i / n_lines + alpona_random.uniform(-0.05, 0.05)
        p1 = (center[0] + inner_r * math.cos(angle), center[1] + inner_r * math.sin(angle))
        p2 = (center[0] + outer_r * math.cos(angle), center[1] + outer_r * math.sin(angle))
        draw.line((p1, p2), fill=white + (180,), width=line_width)

def alpona_draw_tesselation(draw, environment, inner_r, outer_r):
    """Draws tessellation pattern."""
    n = alpona_random.randint(20, 40)
    line_width = alpona_get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    for i in range(n):
        angle1 = 2 * math.pi * i / n
        angle2 = 2 * math.pi * (i + 1) / n
        p = [(center[0] + inner_r * math.cos(angle1), center[1] + inner_r * math.sin(angle1)),
             (center[0] + inner_r * math.cos(angle2), center[1] + inner_r * math.sin(angle2)),
             (center[0] + outer_r * math.cos((angle1+angle2)/2), center[1] + outer_r * math.sin((angle1+angle2)/2))]
        draw.polygon(p, outline=white + (180,), fill=None, width=line_width)

def alpona_draw_concentric_rings(draw, environment, inner_r, outer_r):
    """Draws concentric rings."""
    num_rings = alpona_random.randint(4, 8)
    line_width = alpona_get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    for i in range(num_rings):
        current_r = alpona_lerp(inner_r, outer_r, (i + 0.5) / num_rings)
        bbox = [center[0] - current_r, center[1] - current_r, center[0] + current_r, center[1] + current_r]
        draw.ellipse(bbox, outline=white+(180,), width=line_width)

# Alpona pattern registry
ALPONA_FILLED_PATTERNS = {
    'spiral': {'name': 'Spiral', 'func': alpona_draw_spiral},
    'triangles_filled': {'name': 'Filled Triangles', 'func': alpona_draw_triangles_filled},
    'circles_filled': {'name': 'Filled Circles', 'func': alpona_draw_circles_filled},
    'sunburst_filled': {'name': 'Sunburst (Filled)', 'func': alpona_draw_sunburst_filled},
    'lotus_petals_filled': {'name': 'Lotus Petals (Filled)', 'func': alpona_draw_lotus_petals_filled},
    'petals_filled': {'name': 'Petals (Filled)', 'func': alpona_draw_petals_filled},
    'checkerboard': {'name': 'Checkerboard', 'func': alpona_draw_checkerboard},
    'braid': {'name': 'Braid', 'func': alpona_draw_braid},
    'sprouts': {'name': 'Sprouts', 'func': alpona_draw_sprouts},
}

ALPONA_OUTLINED_PATTERNS = {
    'triangles_outlined': {'name': 'Outlined Triangles', 'func': alpona_draw_triangles_outlined},
    'circles_outlined': {'name': 'Outlined Circles', 'func': alpona_draw_circles_outlined},
    'sunburst_outlined': {'name': 'Sunburst (Outlined)', 'func': alpona_draw_sunburst_outlined},
    'lotus_petals_outlined': {'name': 'Lotus Petals (Outlined)', 'func': alpona_draw_lotus_petals_outlined},
    'petals_outlined': {'name': 'Petals (Outlined)', 'func': alpona_draw_petals_outlined},
    'radial_lines': {'name': 'Radial Lines', 'func': alpona_draw_radial_lines},
    'tesselation': {'name': 'Tessellation', 'func': alpona_draw_tesselation},
    'concentric_rings': {'name': 'Concentric Rings', 'func': alpona_draw_concentric_rings},
}

@app.route('/api/alpona/health')
def alpona_health():
    """Health check endpoint for Alpona API"""
    return jsonify({'status': 'ok', 'service': 'alpona-kolam'})

@app.route('/api/alpona/patterns')
def alpona_patterns():
    """Return available patterns for Alpona generator"""
    filled = [{'key': k, 'name': v['name']} for k, v in ALPONA_FILLED_PATTERNS.items()]
    outlined = [{'key': k, 'name': v['name']} for k, v in ALPONA_OUTLINED_PATTERNS.items()]
    return jsonify({'filled_patterns': filled, 'outlined_patterns': outlined})

@app.route('/api/alpona/generate', methods=['POST'])
def alpona_generate():
    """Generate Alpona pattern with layers configuration"""
    try:
        data = request.json
        canvas_size = data.get('canvas_size', 512)
        num_layers = data.get('num_layers', 12)
        seed = data.get('seed', alpona_random.randint(0, 10000))
        filled_patterns = data.get('filled_patterns', list(ALPONA_FILLED_PATTERNS.keys()))
        outlined_patterns = data.get('outlined_patterns', list(ALPONA_OUTLINED_PATTERNS.keys()))
        
        alpona_random.seed(seed)
        base_radius = canvas_size / 2.2
        
        # Build pattern pools
        filled_pool = [(k, ALPONA_FILLED_PATTERNS[k]) for k in filled_patterns if k in ALPONA_FILLED_PATTERNS]
        outlined_pool = [(k, ALPONA_OUTLINED_PATTERNS[k]) for k in outlined_patterns if k in ALPONA_OUTLINED_PATTERNS]
        
        if not filled_pool:
            filled_pool = list(ALPONA_FILLED_PATTERNS.items())
        if not outlined_pool:
            outlined_pool = list(ALPONA_OUTLINED_PATTERNS.items())
        
        layers = []
        last_filled = False
        
        for i in range(num_layers):
            inner_r = base_radius * (i / num_layers)
            outer_r = base_radius * ((i + 1) / num_layers)
            
            if i == 0:
                key, pattern = alpona_random.choice(filled_pool)
                last_filled = True
            else:
                if last_filled:
                    pool = outlined_pool if alpona_random.random() < 0.45 else filled_pool
                else:
                    pool = filled_pool if alpona_random.random() < 0.7 else outlined_pool
                key, pattern = alpona_random.choice(pool)
                last_filled = key in ALPONA_FILLED_PATTERNS
            
            layers.append({
                'layer': i + 1,
                'key': key,
                'name': pattern['name'],
                'inner_r': inner_r,
                'outer_r': outer_r
            })
        
        return jsonify({
            'seed': seed,
            'layers': layers,
            'canvas_size': canvas_size
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/alpona/generate-step', methods=['POST'])
def alpona_generate_step():
    """Generate Alpona pattern up to a specific step"""
    try:
        data = request.json
        canvas_size = data.get('canvas_size', 512)
        current_step = data.get('current_step', 0)
        seed = data.get('seed', 0)
        layers = data.get('layers', [])
        
        # Create image
        img = Image.new("RGBA", (canvas_size, canvas_size), (141, 91, 67, 255))
        draw = ImageDraw.Draw(img, "RGBA")
        
        environment = {
            "center": (canvas_size // 2, canvas_size // 2),
            "white": (245, 245, 240),
            "clay": (141, 91, 67)
        }
        
        # Draw layers up to current step
        for i in range(current_step + 1):
            if i >= len(layers):
                break
            
            layer = layers[i]
            key = layer['key']
            inner_r = layer['inner_r']
            outer_r = layer['outer_r']
            
            alpona_random.seed(seed + i)
            
            # Find and execute pattern function
            if key in ALPONA_FILLED_PATTERNS:
                ALPONA_FILLED_PATTERNS[key]['func'](draw, environment, inner_r, outer_r)
            elif key in ALPONA_OUTLINED_PATTERNS:
                ALPONA_OUTLINED_PATTERNS[key]['func'](draw, environment, inner_r, outer_r)
            
            # Draw boundary circle
            center = environment["center"]
            draw.ellipse(
                (center[0] - outer_r, center[1] - outer_r, center[0] + outer_r, center[1] + outer_r),
                outline=environment["white"] + (180,), width=2
            )
        
        # Convert to base64
        buf = io.BytesIO()
        img.save(buf, format='PNG')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        buf.close()
        
        return jsonify({
            'image': img_base64,
            'current_step': current_step
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/alpona/download', methods=['POST'])
def alpona_download():
    """Generate and download high-res Alpona pattern"""
    try:
        data = request.json
        canvas_size = data.get('canvas_size', 1024)
        num_layers = data.get('num_layers', 12)
        seed = data.get('seed', alpona_random.randint(0, 10000))
        filled_patterns = data.get('filled_patterns', list(ALPONA_FILLED_PATTERNS.keys()))
        outlined_patterns = data.get('outlined_patterns', list(ALPONA_OUTLINED_PATTERNS.keys()))
        
        alpona_random.seed(seed)
        base_radius = canvas_size / 2.2
        
        # Build pattern pools
        filled_pool = [(k, ALPONA_FILLED_PATTERNS[k]) for k in filled_patterns if k in ALPONA_FILLED_PATTERNS]
        outlined_pool = [(k, ALPONA_OUTLINED_PATTERNS[k]) for k in outlined_patterns if k in ALPONA_OUTLINED_PATTERNS]
        
        if not filled_pool:
            filled_pool = list(ALPONA_FILLED_PATTERNS.items())
        if not outlined_pool:
            outlined_pool = list(ALPONA_OUTLINED_PATTERNS.items())
        
        # Create image
        img = Image.new("RGBA", (canvas_size, canvas_size), (141, 91, 67, 255))
        draw = ImageDraw.Draw(img, "RGBA")
        
        environment = {
            "center": (canvas_size // 2, canvas_size // 2),
            "white": (245, 245, 240),
            "clay": (141, 91, 67)
        }
        
        last_filled = False
        for i in range(num_layers):
            inner_r = base_radius * (i / num_layers)
            outer_r = base_radius * ((i + 1) / num_layers)
            
            alpona_random.seed(seed + i)
            
            if i == 0:
                key, pattern = alpona_random.choice(filled_pool)
                last_filled = True
            else:
                if last_filled:
                    pool = outlined_pool if alpona_random.random() < 0.45 else filled_pool
                else:
                    pool = filled_pool if alpona_random.random() < 0.7 else outlined_pool
                key, pattern = alpona_random.choice(pool)
                last_filled = key in ALPONA_FILLED_PATTERNS
            
            pattern['func'](draw, environment, inner_r, outer_r)
            
            center = environment["center"]
            draw.ellipse(
                (center[0] - outer_r, center[1] - outer_r, center[0] + outer_r, center[1] + outer_r),
                outline=environment["white"] + (180,), width=2
            )
        
        # Return as file download
        buf = io.BytesIO()
        img.save(buf, format='PNG')
        buf.seek(0)
        
        return send_file(buf, mimetype='image/png', as_attachment=True, 
                        download_name=f'alpona_kolam_{seed}.png')
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# =============================================================================
# GENERATOR 6: ARIPAN-GEN KOLAM (Animated Mithila Art)
# Source: backend/aripan_gen/kolam_animator.py
# Animated kolam patterns inspired by Mithila art tradition
# Features: Petal-based designs, multiple styles (classic, lotus, star, simple)
# Routes: /api/aripan/generate_frame, /api/aripan/presets, /api/aripan/health
# =============================================================================

@app.route('/api/aripan/generate_frame', methods=['POST'])
def aripan_generate_frame():
    """API endpoint to generate a single animation frame for Aripan-Gen kolam."""
    try:
        data = request.json
        n_petals = int(data.get('n_petals', 8))
        style = data.get('style', 'classic')
        step = int(data.get('step', 0))
        total_steps = int(data.get('total_steps', 100))
        
        kolam = AnimatedAripanKolam(n_petals=n_petals, style=style)
        img_data = kolam.generate_frame(step=step, total_steps=total_steps)
        
        return jsonify({
            'image': img_data,
            'step': step,
            'total_steps': total_steps
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/aripan/presets')
def aripan_get_presets():
    """Return available presets for Aripan-Gen kolam."""
    return jsonify({
        'presets': {
            'aripan_4': {'n_petals': 4, 'style': 'simple', 'name': 'Four-Petal (Square)'},
            'aripan_6': {'n_petals': 6, 'style': 'classic', 'name': 'Six-Petal (Hexagonal)'},
            'aripan_8': {'n_petals': 8, 'style': 'lotus', 'name': 'Eight-Petal Lotus'},
            'aripan_12': {'n_petals': 12, 'style': 'classic', 'name': 'Twelve-Petal (Elaborate)'},
            'lotus_8': {'n_petals': 8, 'style': 'lotus', 'name': 'Classic Lotus'},
            'star_6': {'n_petals': 6, 'style': 'star', 'name': 'Star of David'},
        }
    })


@app.route('/api/aripan/health')
def aripan_health():
    """Health check endpoint for Aripan-Gen API."""
    return jsonify({'status': 'healthy', 'generator': 'Aripan-Gen Kolam Animator'})


# =============================================================================
# GENERATOR 7: JOTHI KOLAM (Sacred Tamil Lamp Kolam)
# Source: Jothi-Kolam/backend/kolam_generator.py
# Traditional Tamil kolam patterns featuring sacred lamp (jothi) designs
# Features: Multiple styles, symmetric patterns, traditional lamp motifs
# Routes: /jothi/, /jothi/api/generate, /jothi/api/styles, /jothi/api/health
# =============================================================================

# Path to Jothi Kolam frontend files
JOTHI_FRONTEND_PATH = os.path.join(WORKSPACE_ROOT, 'Jothi-Kolam', 'frontend')


@app.route('/jothi/')
def jothi_serve_index():
    """Serve the Jothi Kolam frontend."""
    from flask import send_from_directory
    return send_from_directory(JOTHI_FRONTEND_PATH, 'index.html')


@app.route('/jothi/<path:filename>')
def jothi_serve_static(filename):
    """Serve static files for Jothi Kolam frontend."""
    from flask import send_from_directory
    return send_from_directory(JOTHI_FRONTEND_PATH, filename)


@app.route('/jothi/api/generate', methods=['POST'])
def jothi_generate():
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
        
        result = generate_jothi_kolam(style, params, size)
        
        return jsonify({
            'success': True,
            'elements': result['elements'],
            'metrics': result['metrics'],
            'background': result['background']
        })
        
    except Exception as e:
        print(f"Error generating Jothi kolam: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/jothi/api/styles', methods=['GET'])
def jothi_get_styles():
    """Return available Jothi Kolam styles with descriptions."""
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


@app.route('/jothi/api/health', methods=['GET'])
def jothi_health_check():
    """Health check endpoint for Jothi Kolam."""
    return jsonify({'status': 'healthy', 'generator': 'Jothi Kolam', 'version': '2.0.0'})


# =============================================================================
# GENERATOR 8: MUGGU KOLAM (Telugu Traditional Kolam)
# Source: muggu-kolam/advanced_kolam_patterns.py, muggu-kolam/exact_heart_kolam.py
# Telugu traditional kolam with advanced mathematical curves
# Features: Maurer rose, butterfly curves, lotus mandala, rangoli star, heart muggu
# Routes: /muggu/, /muggu/api/patterns, /muggu/api/palettes, /muggu/api/generate,
#         /muggu/api/generate_realtime, /muggu/api/preset/<name>, /muggu/api/health
# =============================================================================

# Muggu Color palettes
MUGGU_PALETTES = {
    'traditional': ['#FFFFFF', '#FFD700', '#FF6B6B', '#4ECDC4'],
    'sunset': ['#FF6B6B', '#FFA07A', '#FFD93D', '#6BCB77'],
    'ocean': ['#48CAE4', '#00B4D8', '#0077B6', '#90E0EF'],
    'earth': ['#D4A373', '#CCD5AE', '#E9EDC9', '#FEFAE0'],
    'neon': ['#FF00FF', '#00FFFF', '#FFFF00', '#FF0080'],
    'rangoli': ['#FF1744', '#FFEB3B', '#76FF03', '#00E5FF', '#D500F9']
}

def muggu_generate_pattern_image(curves, title="Kolam Pattern", palette='traditional', 
                                  bg_color='#0a0a1a', gradient=False):
    """Generate Muggu pattern and return as base64 encoded image."""
    fig, ax = plt.subplots(1, 1, figsize=(8, 8))
    ax.set_facecolor(bg_color)
    fig.patch.set_facecolor(bg_color)
    
    colors = MUGGU_PALETTES.get(palette, MUGGU_PALETTES['traditional'])
    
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


def muggu_generate_heart_kolam_image(params):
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


@app.route('/muggu/')
def muggu_index():
    """Serve the Muggu Kolam main page."""
    muggu_template_path = os.path.join(WORKSPACE_ROOT, 'muggu-kolam', 'templates')
    return send_file(os.path.join(muggu_template_path, 'index.html'))


@app.route('/muggu/api/patterns', methods=['GET'])
def muggu_get_available_patterns():
    """Return list of available Muggu pattern types."""
    patterns = {
        'advanced_curves': ['maurer_rose', 'butterfly'],
        'geometric': ['lotus_mandala', 'rangoli_star'],
        'traditional': ['heart_muggu']
    }
    return jsonify(patterns)


@app.route('/muggu/api/palettes', methods=['GET'])
def muggu_get_palettes():
    """Return available Muggu color palettes."""
    return jsonify(list(MUGGU_PALETTES.keys()))


@app.route('/muggu/api/generate', methods=['POST'])
def muggu_generate_pattern():
    """Generate Muggu pattern based on user parameters."""
    try:
        data = request.json
        pattern_type = data.get('pattern_type')
        params = data.get('parameters', {})
        palette = data.get('palette', 'traditional')
        bg_color = data.get('bg_color', '#0a0a1a')
        
        # Handle heart_muggu separately
        if pattern_type == 'heart_muggu':
            return muggu_generate_heart_kolam_image(params)
        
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
        img_data = muggu_generate_pattern_image(curves, title, palette, bg_color)
        
        return jsonify({
            'image': img_data,
            'title': title,
            'pattern_type': pattern_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/muggu/api/generate_realtime', methods=['POST'])
def muggu_generate_realtime():
    """Generate Muggu pattern and return curve data for real-time drawing."""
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
        colors = MUGGU_PALETTES.get(palette, MUGGU_PALETTES['traditional'])
        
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
                'color': colors[i % len(colors)],
                'linewidth': 2,
                'fill': False,
                'name': f'Curve {i+1}'
            })
        
        return jsonify({
            'curves': curve_data,
            'title': title,
            'pattern_type': pattern_type,
            'palette': palette
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/muggu/api/preset/<preset_name>', methods=['GET'])
def muggu_get_preset(preset_name):
    """Get preset pattern configurations for Muggu."""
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
        }
    }
    
    preset = presets.get(preset_name)
    if preset:
        return jsonify(preset)
    else:
        return jsonify({'error': 'Preset not found'}), 404


@app.route('/muggu/api/health', methods=['GET'])
def muggu_health_check():
    """Health check endpoint for Muggu Kolam."""
    return jsonify({'status': 'healthy', 'generator': 'Muggu Kolam', 'version': '1.0.0'})


# =============================================================================
# GENERATOR 9: KOLAM CHATBOT (AI-Powered Classification & Chat)
# Source: KOLAM-CHATBOT/BACKEND/ (TensorFlow EfficientNetB0 model)
# AI-powered kolam image classification and conversational interface
# Features: Image classification (6 classes), Gemini/Mistral chat integration
# Routes: /api/chatbot/health, /api/chatbot/predict, /api/chatbot/chat,
#         /api/chatbot/classes, /chatbot_uploads/<path>
# =============================================================================

def chatbot_allowed_file(filename):
    """Check if file extension is allowed for chatbot uploads."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in CHATBOT_ALLOWED_EXTENSIONS


def chatbot_preprocess_image(image_path):
    """Preprocess uploaded image for ML model prediction."""
    try:
        # Validate file exists and is readable
        if not os.path.exists(image_path):
            raise ValueError(f"Image file not found: {image_path}")
        
        # Open and validate image
        img = Image.open(image_path)
        
        # Check if image is valid
        if img.size[0] == 0 or img.size[1] == 0:
            raise ValueError("Image has zero dimensions")
        
        # Convert to RGB if needed
        if img.mode != 'RGB':
            logger.info(f"Converting image from {img.mode} to RGB")
            img = img.convert('RGB')
        
        # Resize with fallback for older PIL versions
        try:
            # Try LANCZOS (newer name)
            img = img.resize((224, 224), Image.LANCZOS)
        except AttributeError:
            # Fallback to ANTIALIAS (older name)
            try:
                img = img.resize((224, 224), Image.ANTIALIAS)
            except AttributeError:
                # Final fallback to BILINEAR
                img = img.resize((224, 224), Image.BILINEAR)
                logger.warning("Using BILINEAR resize (LANCZOS not available)")
        
        # Convert to numpy array
        arr = np.array(img, dtype=np.float32)
        
        # Validate array shape
        if arr.shape != (224, 224, 3):
            raise ValueError(f"Image preprocessing resulted in wrong shape: {arr.shape}")
        
        # Normalize pixel values to [0, 255] range if needed
        if arr.max() > 255.0:
            arr = arr / arr.max() * 255.0
        
        # Add batch dimension
        arr = np.expand_dims(arr, axis=0)
        
        logger.info(f"Image preprocessed successfully: shape={arr.shape}, dtype={arr.dtype}")
        return arr
        
    except Exception as e:
        logger.error(f"Image preprocessing error: {e}")
        import traceback
        logger.error(traceback.format_exc())
        raise ValueError(f"Failed to process image: {str(e)}")


def chatbot_predict_kolam(image_array):
    """Run ML model prediction on preprocessed image."""
    global chatbot_model, chatbot_class_names
    
    if chatbot_model is None or chatbot_class_names is None:
        raise RuntimeError("ML model not loaded. Please check server logs for model loading errors.")
    
    try:
        # Validate input array
        if image_array.shape[0] != 1:
            raise ValueError(f"Expected batch size of 1, got {image_array.shape[0]}")
        
        if len(image_array.shape) != 4 or image_array.shape[1:] != (224, 224, 3):
            raise ValueError(f"Invalid input shape: {image_array.shape}. Expected (1, 224, 224, 3)")
        
        # Run prediction with error handling
        logger.info(f"Running prediction on image array of shape {image_array.shape}")
        
        try:
            preds = chatbot_model.predict(image_array, verbose=0)
        except Exception as pred_error:
            logger.error(f"Prediction failed: {pred_error}")
            # Try without batch dimension if model expects different format
            try:
                preds = chatbot_model.predict(image_array[0], verbose=0)
                preds = np.expand_dims(preds, axis=0)
            except Exception as retry_error:
                logger.error(f"Retry prediction also failed: {retry_error}")
                raise RuntimeError(f"Model prediction failed: {pred_error}")
        
        # Handle different prediction output formats
        if isinstance(preds, list):
            preds = preds[0]
        
        if preds.ndim > 1:
            preds = preds[0]
        
        # Validate prediction output
        if len(preds) != len(chatbot_class_names):
            logger.warning(f"Prediction length ({len(preds)}) != class count ({len(chatbot_class_names)})")
            # Pad or truncate if needed
            if len(preds) < len(chatbot_class_names):
                preds = np.pad(preds, (0, len(chatbot_class_names) - len(preds)))
            else:
                preds = preds[:len(chatbot_class_names)]
        
        # Get predicted class
        idx = int(np.argmax(preds))
        predicted_class = chatbot_class_names[idx]
        confidence = float(preds[idx])
        
        logger.info(f"Prediction: {predicted_class} (confidence: {confidence:.2%})")
        
        # Build probability dict
        probabilities = {chatbot_class_names[i]: float(preds[i]) for i in range(len(chatbot_class_names))}
        sorted_probs = dict(sorted(probabilities.items(), key=lambda x: x[1], reverse=True))
        
        return {
            'predicted_class': predicted_class,
            'confidence': confidence,
            'probabilities': sorted_probs,
            'top_3': dict(list(sorted_probs.items())[:3]),
            'prediction_array': preds.tolist()
        }
        
    except Exception as e:
        logger.error(f"Error in chatbot_predict_kolam: {e}")
        import traceback
        logger.error(traceback.format_exc())
        raise RuntimeError(f"Prediction failed: {str(e)}")


def chatbot_verify_is_kolam(image_path):
    """Verify if an image is a Kolam using Mistral Pixtral Vision API."""
    try:
        if not MISTRAL_API_KEY:
            return {
                'isKolam': True,
                'confidence': 'unknown',
                'reason': 'Verification API not configured, proceeding with classification',
                'apiUsed': 'Fallback (no API key)'
            }
        
        with open(image_path, 'rb') as f:
            image_bytes = f.read()
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        
        ext = image_path.split('.')[-1].lower()
        mime_type = f'image/{ext}' if ext != 'jpg' else 'image/jpeg'
        
        prompt = """Analyze this image carefully and determine if it shows a Kolam (also known as Rangoli, Muggu, or traditional Indian floor art pattern).

A Kolam typically features:
- Geometric patterns with dots, lines, and curves
- Symmetrical designs
- Traditional Indian motifs
- Floor art patterns drawn with rice flour, colored powder, or chalk
- May include flowers, paisleys, or religious symbols

Respond ONLY with a JSON object in this exact format:
{
  "isKolam": true,
  "confidence": "high",
  "reason": "brief explanation"
}

or

{
  "isKolam": false,
  "confidence": "high",
  "reason": "brief explanation why it's not a kolam"
}"""
        
        response = requests.post(
            'https://api.mistral.ai/v1/chat/completions',
            headers={
                'Content-Type': 'application/json',
                'Authorization': f'Bearer {MISTRAL_API_KEY}'
            },
            json={
                'model': 'pixtral-12b-2409',
                'messages': [{
                    'role': 'user',
                    'content': [
                        {'type': 'text', 'text': prompt},
                        {'type': 'image_url', 'image_url': {'url': f'data:{mime_type};base64,{base64_image}'}}
                    ]
                }],
                'temperature': 0.3,
                'max_tokens': 300
            },
            timeout=30
        )
        
        if response.status_code == 200:
            text = response.json()['choices'][0]['message']['content']
            logger.info(f'Mistral Vision response: {text}')
            
            import re
            json_match = re.search(r'\{[\s\S]*\}', text)
            if json_match:
                verification = json.loads(json_match.group())
                return {
                    'isKolam': verification.get('isKolam', True),
                    'confidence': verification.get('confidence', 'medium'),
                    'reason': verification.get('reason', 'Image analysis completed'),
                    'apiUsed': 'Mistral Pixtral Vision'
                }
        
        return {
            'isKolam': True,
            'confidence': 'low',
            'reason': 'Unable to verify, proceeding with classification',
            'apiUsed': 'Mistral Pixtral Vision (fallback)'
        }
        
    except Exception as e:
        logger.error(f'Mistral verification error: {e}')
        return {
            'isKolam': True,
            'confidence': 'unknown',
            'reason': 'Verification service unavailable, proceeding with classification',
            'apiUsed': 'Mistral Pixtral Vision (error fallback)'
        }


def chatbot_get_gemini_response(prompt):
    """Get response from Gemini AI."""
    if not GEMINI_API_KEY:
        raise RuntimeError("Gemini API key not configured")
    
    try:
        response = requests.post(
            f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={GEMINI_API_KEY}',
            headers={'Content-Type': 'application/json'},
            json={
                'contents': [{'parts': [{'text': prompt}]}],
                'generationConfig': {
                    'temperature': 0.7,
                    'topK': 40,
                    'topP': 0.95,
                    'maxOutputTokens': 2048
                }
            },
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            text = data['candidates'][0]['content']['parts'][0]['text']
            return {'text': text, 'apiUsed': 'Gemini'}
        else:
            raise RuntimeError(f"Gemini API error: {response.status_code}")
            
    except Exception as e:
        logger.error(f'Gemini API error: {e}')
        raise


def chatbot_get_mistral_response(prompt):
    """Get response from Mistral AI (fallback)."""
    if not MISTRAL_API_KEY:
        raise RuntimeError("Mistral API key not configured")
    
    try:
        response = requests.post(
            'https://api.mistral.ai/v1/chat/completions',
            headers={
                'Content-Type': 'application/json',
                'Authorization': f'Bearer {MISTRAL_API_KEY}'
            },
            json={
                'model': 'mistral-small-latest',
                'messages': [{'role': 'user', 'content': prompt}],
                'temperature': 0.7,
                'max_tokens': 1500
            },
            timeout=30
        )
        
        if response.status_code == 200:
            text = response.json()['choices'][0]['message']['content']
            return {'text': text, 'apiUsed': 'Mistral'}
        else:
            raise RuntimeError(f"Mistral API error: {response.status_code}")
            
    except Exception as e:
        logger.error(f'Mistral API error: {e}')
        raise


def chatbot_get_kolam_info(kolam_type, user_message=None):
    """Get information about a Kolam type from AI."""
    if kolam_type and not user_message:
        prompt = f"""{CHATBOT_SYSTEM_PROMPT}

A user has uploaded a Kolam image and our ML model identified it as: "{kolam_type}"

Provide detailed information about this Kolam type using the exact HTML format specified in the system context. Use colored headings with emojis, clear sections, and bullet points for the time estimates. Make it easy to read and visually appealing."""
    elif user_message:
        prompt = f"""{CHATBOT_SYSTEM_PROMPT}

{f'Context: We are discussing the "{kolam_type}" type of Kolam.' if kolam_type else ''}

User question: {user_message}

Please provide a helpful response. If the question is not related to Kolam, politely remind the user that you can only discuss Kolam-related topics."""
    else:
        raise ValueError('Either kolam_type or user_message must be provided')
    
    # Try Gemini first, fallback to Mistral
    try:
        if GEMINI_API_KEY:
            return chatbot_get_gemini_response(prompt)
    except Exception as e:
        logger.warning(f'Gemini failed, trying Mistral: {e}')
    
    try:
        if MISTRAL_API_KEY:
            result = chatbot_get_mistral_response(prompt)
            result['apiUsed'] = 'Mistral (Fallback)'
            return result
    except Exception as e:
        logger.error(f'Both Gemini and Mistral failed: {e}')
    
    raise RuntimeError('All AI services are unavailable')


@app.route('/api/chatbot/health')
def chatbot_health():
    """Health check endpoint for Kolam Chatbot."""
    model_loaded = load_chatbot_ml_model()
    return jsonify({
        'status': 'healthy' if model_loaded else 'degraded',
        'service': 'kolam-chatbot',
        'ml_model_loaded': model_loaded,
        'gemini_configured': bool(GEMINI_API_KEY),
        'mistral_configured': bool(MISTRAL_API_KEY),
        'timestamp': datetime.now().isoformat()
    })


@app.route('/api/chatbot/predict', methods=['POST'])
def chatbot_predict():
    """
    Upload image and get kolam type prediction.
    SIMPLIFIED VERSION - Direct prediction without verification step.
    Matches working KOLAM-CHATBOT-NARESH pattern.
    
    Request: multipart/form-data with 'image' file
    
    Response:
    {
        "success": true,
        "class": "Kolam_Tamil_Nadu",
        "confidence": 0.95,
        "probabilities": {...},
        "top_3": {...},
        "imagePath": "/chatbot_uploads/..."
    }
    """
    # Ensure ML model is loaded
    if not load_chatbot_ml_model():
        return jsonify({
            'error': 'ML model not loaded',
            'message': 'The Kolam classification model could not be loaded'
        }), 503
    
    if 'image' not in request.files:
        return jsonify({'error': 'No image file uploaded'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not chatbot_allowed_file(file.filename):
        return jsonify({
            'error': f"Invalid file type. Allowed: {', '.join(CHATBOT_ALLOWED_EXTENSIONS)}"
        }), 400
    
    try:
        # Save uploaded file
        filename = secure_filename(f"kolam-{datetime.now().strftime('%Y%m%d%H%M%S')}-{file.filename}")
        filepath = os.path.join(CHATBOT_UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        logger.info(f'Received file for prediction: {filename}')
        
        # STEP 1: Verify if image is a Kolam using Mistral Vision API
        verification = chatbot_verify_is_kolam(filepath)
        logger.info(f'Mistral verification result: {verification}')
        
        # If Mistral says NOT a Kolam, reject immediately
        if not verification.get('isKolam', True):
            # Check confidence level
            confidence_level = verification.get('confidence', 'medium')
            
            # If high or medium confidence that it's NOT a Kolam, reject
            if confidence_level in ['high', 'medium']:
                logger.info(f'Pre-check REJECTED: Not a Kolam (confidence: {confidence_level})')
                return jsonify({
                    'success': False,
                    'error': 'not_kolam',
                    'message': 'This image does not appear to be a traditional Kolam pattern. Please upload a clear photo of a Kolam, Rangoli, Alpana, Aripan, Muggu, or similar traditional floor art pattern.',
                    'reason': verification.get('reason', 'Image does not match Kolam characteristics'),
                    'verification': verification
                }), 200
        
        logger.info('Pre-check PASSED: Image appears to be a Kolam, proceeding with ML classification')
        
        # STEP 2: ML Model prediction - image passed verification
        image_array = chatbot_preprocess_image(filepath)
        prediction = chatbot_predict_kolam(image_array)
        
        # Format response to match working implementation
        return jsonify({
            'success': True,
            'class': prediction['predicted_class'],
            'confidence': prediction['confidence'],
            'probabilities': prediction.get('probabilities', {}),
            'top_3': prediction.get('top_3', {}),
            'imagePath': f'/chatbot_uploads/{filename}',
            'metadata': {
                'filename': filename,
                'timestamp': datetime.now().isoformat(),
                'model': 'EfficientNetB0'
            }
        })
        
    except ValueError as e:
        logger.warning(f'Invalid image: {e}')
        return jsonify({'error': str(e)}), 400
    except RuntimeError as e:
        logger.error(f'Prediction failed: {e}')
        return jsonify({'error': str(e)}), 500
    except Exception as e:
        logger.error(f'Unexpected error: {e}')
        return jsonify({'error': 'An unexpected error occurred while processing the image.'}), 500


@app.route('/api/chatbot/chat', methods=['POST'])
def chatbot_chat():
    """
    Get kolam information from AI.
    
    Request body:
    {
        "kolamType": "optional kolam type",
        "userMessage": "optional user question"
    }
    
    Response:
    {
        "success": true,
        "response": "AI response text",
        "apiUsed": "Gemini"
    }
    """
    try:
        data = request.get_json()
        kolam_type = data.get('kolamType')
        user_message = data.get('userMessage')
        
        if not kolam_type and not user_message:
            return jsonify({
                'error': 'Please provide kolamType or userMessage'
            }), 400
        
        response = chatbot_get_kolam_info(kolam_type, user_message)
        
        logger.info(f'API Used: {response.get("apiUsed")}')
        
        return jsonify({
            'success': True,
            'response': response['text'],
            'apiUsed': response['apiUsed']
        })
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except RuntimeError as e:
        return jsonify({'error': str(e), 'message': 'AI services unavailable'}), 503
    except Exception as e:
        logger.error(f'Chat error: {e}')
        return jsonify({
            'error': 'Failed to get kolam information',
            'message': str(e)
        }), 500


@app.route('/api/chatbot/classes')
def chatbot_classes():
    """Return available Kolam classes from ML model."""
    if not load_chatbot_ml_model():
        return jsonify({'error': 'ML model not loaded'}), 503
    
    formatted = []
    for cname in chatbot_class_names:
        parts = cname.split('_')
        if len(parts) >= 2:
            pattern = parts[0]
            region = ' '.join(parts[1:])
        else:
            pattern = cname
            region = 'Unknown'
        
        formatted.append({
            'class_name': cname,
            'pattern': pattern,
            'region': region
        })
    
    return jsonify({
        'classes': formatted,
        'total': len(chatbot_class_names)
    })


@app.route('/chatbot_uploads/<path:filename>')
def serve_chatbot_uploads(filename):
    """Serve uploaded chatbot images."""
    from flask import send_from_directory
    return send_from_directory(CHATBOT_UPLOAD_FOLDER, filename)


# =============================================================================
# GENERATOR 10: SCAN & INFER (ML-Based Kolam Type Detection)
# Source: Scan_and_Infer/backend/ (TensorFlow EfficientNetB0 model)
# Regional kolam classifier with detailed cultural information
# Features: 6 kolam classes, Gemini/Mistral integration, detailed metadata
# Routes: /api/health, /api/predict, /api/model-info, /api/combined,
#         /api/check-kolam, /api/kolam-details
# =============================================================================

# Lazy-loaded scan-and-infer model state
_SCAN_INFER_MODEL = None
_SCAN_INFER_CLASS_NAMES = None
_SCAN_INFER_TRAINING_SUMMARY = None

# Model path - note the nested saved_model/saved_model structure
SCAN_INFER_MODEL_PATH = os.path.join(WORKSPACE_ROOT, 
                                      'Scan_and_Infer', 'backend', 'saved_model', 'saved_model')
SCAN_INFER_CLASS_NAMES_FILE = os.path.join(WORKSPACE_ROOT, 
                                            'Scan_and_Infer', 'backend', 'saved_model', 'saved_model', 'class_names.json')

# Gemini and Mistral API keys from environment
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', os.getenv('REACT_APP_GEMINI_API_KEY'))
MISTRAL_API_KEY = os.getenv('MISTRAL_API_KEY', os.getenv('REACT_APP_MISTRAL_API_KEY'))


def _find_scan_infer_model_file(base_path):
    """Find the scan-and-infer model file/directory."""
    for filename in ('model.keras', 'model.h5'):
        candidate = os.path.join(base_path, filename)
        if os.path.isfile(candidate):
            return candidate
    
    nested = os.path.join(base_path, 'saved_model')
    if os.path.isdir(nested):
        for filename in ('model.keras', 'model.h5'):
            cand = os.path.join(nested, filename)
            if os.path.isfile(cand):
                return cand
        if os.path.exists(os.path.join(nested, 'saved_model.pb')) or os.path.exists(os.path.join(nested, 'variables')):
            return nested
    
    if os.path.exists(os.path.join(base_path, 'saved_model.pb')) or os.path.exists(os.path.join(base_path, 'variables')):
        return base_path
    
    return None


def load_scan_infer_model():
    """Load the Scan & Infer TensorFlow model and class names."""
    global _SCAN_INFER_MODEL, _SCAN_INFER_CLASS_NAMES, _SCAN_INFER_TRAINING_SUMMARY
    
    if _SCAN_INFER_MODEL is not None and _SCAN_INFER_CLASS_NAMES is not None:
        return _SCAN_INFER_MODEL, _SCAN_INFER_CLASS_NAMES
    
    try:
        import tensorflow as tf
    except ImportError:
        logger.error("TensorFlow not available for Scan & Infer")
        return None, None
    
    model_path = SCAN_INFER_MODEL_PATH
    chosen = None
    
    if os.path.isfile(model_path):
        chosen = model_path
    elif os.path.isdir(model_path):
        chosen = _find_scan_infer_model_file(model_path)
    
    if chosen:
        try:
            _SCAN_INFER_MODEL = tf.keras.models.load_model(chosen)
            logger.info(f"Loaded Scan & Infer model from {chosen}")
        except Exception as e:
            logger.warning(f"Failed to load model from {chosen}: {e}")
            _SCAN_INFER_MODEL = None
    
    # Try checkpoint fallback if direct load failed
    if _SCAN_INFER_MODEL is None:
        ckpt_path = os.path.join(os.path.dirname(model_path), 'checkpoints', 'best_model.weights.h5')
        if os.path.exists(ckpt_path):
            try:
                num_classes = 6
                base = tf.keras.applications.EfficientNetB0(include_top=False, input_shape=(224, 224, 3), 
                                                             weights=None, pooling='avg')
                x = base.output
                x = tf.keras.layers.Dense(num_classes, activation='softmax', name='predictions')(x)
                model = tf.keras.Model(inputs=base.input, outputs=x)
                model.load_weights(ckpt_path)
                _SCAN_INFER_MODEL = model
                logger.info(f"Loaded Scan & Infer model from checkpoint: {ckpt_path}")
            except Exception as e:
                logger.error(f"Failed to load checkpoint: {e}")
    
    # Load class names
    if os.path.exists(SCAN_INFER_CLASS_NAMES_FILE):
        try:
            with open(SCAN_INFER_CLASS_NAMES_FILE, 'r', encoding='utf-8') as fh:
                _SCAN_INFER_CLASS_NAMES = json.load(fh)
        except Exception as e:
            logger.warning(f"Failed to load class names: {e}")
    
    if _SCAN_INFER_CLASS_NAMES is None:
        _SCAN_INFER_CLASS_NAMES = [
            'Aipan_Uttarakhand',
            'Alpana_West_Bengal',
            'Aripan_Bihar',
            'Jhoti_Chita_Orissa',
            'Kolam_Tamil_Nadu',
            'Muggu_Andhra_Pradesh',
        ]
    
    return _SCAN_INFER_MODEL, _SCAN_INFER_CLASS_NAMES


def preprocess_scan_infer_image(img, target_size=(224, 224)):
    """Preprocess image for Scan & Infer model."""
    img = img.convert('RGB')
    img = img.resize(target_size, Image.BILINEAR)
    arr = np.asarray(img, dtype=np.float32)
    arr = np.expand_dims(arr, axis=0)
    return arr


def is_kolam_heuristic_scan_infer(img):
    """Light-weight heuristic for kolam detection."""
    try:
        from PIL import ImageFilter
        sz = (224, 224)
        g = img.convert('L').resize(sz, Image.BILINEAR)
        a = np.asarray(g).astype(np.float32)
        
        edges = np.asarray(g.filter(ImageFilter.FIND_EDGES)).astype(np.float32)
        edge_thresh = 24.0
        edge_map = (edges > edge_thresh).astype(np.float32)
        edge_density = float(np.mean(edge_map))
        
        h, w = a.shape
        mid = w // 2
        left = a[:, :mid]
        right = a[:, w - mid:]
        minw = min(left.shape[1], right.shape[1])
        left = left[:, :minw]
        right = right[:, :minw]
        right_flipped = np.fliplr(right)
        diff = np.abs(left - right_flipped)
        diff_mean = float(np.mean(diff)) / 255.0
        symmetry = max(0.0, 1.0 - diff_mean)
        
        ed_low, ed_high = 0.02, 0.18
        edge_score = (edge_density - ed_low) / max(1e-6, ed_high - ed_low)
        edge_score = max(0.0, min(edge_score, 1.0))
        
        score = 0.6 * edge_score + 0.4 * symmetry
        
        evidence = []
        if edge_density > ed_low:
            evidence.append(f'edges={edge_density:.3f}')
        if symmetry > 0.7:
            evidence.append(f'symmetry={symmetry:.2f}')
        
        return {
            'score': float(max(0.0, min(score, 1.0))),
            'edge_density': float(edge_density),
            'symmetry': float(symmetry),
            'evidence': ', '.join(evidence) or 'low-features'
        }
    except Exception as e:
        return {'score': 0.0, 'edge_density': 0.0, 'symmetry': 0.0, 'evidence': f'error:{e}'}


def extract_kolam_features(img):
    """
    Extract 4 key mathematical features from Kolam image:
    1. Grid of dots (dot matrix detection)
    2. Symmetry (bilateral, radial, rotational)
    3. Repetition (repeating patterns/motifs)
    4. Spatial reasoning (geometric relationships)
    """
    try:
        from scipy import ndimage
        from skimage import feature
        import cv2
        
        # Convert to grayscale and resize for consistent analysis
        gray = img.convert('L').resize((512, 512), Image.BILINEAR)
        img_array = np.array(gray)
        
        # Apply adaptive preprocessing for better feature detection
        # CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
        enhanced = clahe.apply(img_array)
        
        # Denoise for cleaner blob detection
        denoised = cv2.fastNlMeansDenoising(enhanced, None, h=10, templateWindowSize=7, searchWindowSize=21)
        
        features = {}
        
        # ========== 1. GRID OF DOTS DETECTION ==========
        # Multi-scale blob detection with better parameters
        blobs_log = feature.blob_log(denoised, min_sigma=1, max_sigma=10, num_sigma=15, threshold=0.05)
        blobs_dog = feature.blob_dog(denoised, min_sigma=1, max_sigma=10, threshold=0.05)
        
        # Combine and deduplicate blobs from both methods
        all_blobs = np.vstack([blobs_log, blobs_dog]) if len(blobs_dog) > 0 else blobs_log
        
        # Remove duplicate detections (within 5 pixels)
        if len(all_blobs) > 0:
            from scipy.spatial.distance import pdist, squareform
            if len(all_blobs) > 1:
                distances = squareform(pdist(all_blobs[:, :2]))
                unique_mask = np.ones(len(all_blobs), dtype=bool)
                for i in range(len(all_blobs)):
                    if unique_mask[i]:
                        duplicates = np.where((distances[i] < 5) & (distances[i] > 0))[0]
                        unique_mask[duplicates] = False
                blobs = all_blobs[unique_mask]
            else:
                blobs = all_blobs
        else:
            blobs = all_blobs
        
        dot_count = len(blobs)
        
        # Check if dots form a grid pattern
        has_grid = False
        grid_confidence = 0.0
        grid_details = ""
        
        if dot_count > 9:  # Minimum dots for a grid
            # Analyze dot spacing to detect grid
            if len(blobs) > 0:
                y_coords = blobs[:, 0]
                x_coords = blobs[:, 1]
                
                # Use DBSCAN clustering to identify grid-like groupings
                from sklearn.cluster import DBSCAN
                coords = np.column_stack([y_coords, x_coords])
                clustering = DBSCAN(eps=30, min_samples=3).fit(coords)
                n_clusters = len(set(clustering.labels_)) - (1 if -1 in clustering.labels_ else 0)
                
                # Check for regular spacing
                y_diffs = np.diff(sorted(y_coords))
                x_diffs = np.diff(sorted(x_coords))
                
                if len(y_diffs) > 2 and len(x_diffs) > 2:
                    # Remove outliers (likely decorative dots, not grid dots)
                    y_diffs_filtered = y_diffs[(y_diffs > np.percentile(y_diffs, 10)) & 
                                               (y_diffs < np.percentile(y_diffs, 90))]
                    x_diffs_filtered = x_diffs[(x_diffs > np.percentile(x_diffs, 10)) & 
                                               (x_diffs < np.percentile(x_diffs, 90))]
                    
                    if len(y_diffs_filtered) > 2 and len(x_diffs_filtered) > 2:
                        y_std = np.std(y_diffs_filtered)
                        x_std = np.std(x_diffs_filtered)
                        y_mean = np.mean(y_diffs_filtered)
                        x_mean = np.mean(x_diffs_filtered)
                        
                        # Calculate regularity with coefficient of variation
                        y_cv = y_std / (y_mean + 0.001)  # Coefficient of variation
                        x_cv = x_std / (x_mean + 0.001)
                        
                        # Better regularity score (lower CV = more regular)
                        y_regularity = max(0, 1.0 - min(y_cv, 1.0))
                        x_regularity = max(0, 1.0 - min(x_cv, 1.0))
                        spacing_regularity = (y_regularity + x_regularity) / 2.0
                        
                        # Calculate alignment score (dots aligned in rows/columns)
                        y_rounded = np.round(y_coords / (y_mean + 1))
                        x_rounded = np.round(x_coords / (x_mean + 1))
                        y_alignment = len(np.unique(y_rounded)) / max(len(y_rounded), 1)
                        x_alignment = len(np.unique(x_rounded)) / max(len(x_rounded), 1)
                        alignment_score = 1.0 - ((y_alignment + x_alignment) / 2.0)
                        
                        # Calculate dot density score
                        dot_density_score = min(1.0, dot_count / 25.0)
                        
                        # Cluster quality score
                        cluster_score = min(1.0, n_clusters / max(dot_count / 5, 1)) if n_clusters > 0 else 0.3
                        
                        # Combined confidence: weighted by multiple factors
                        grid_confidence = (
                            spacing_regularity * 0.4 + 
                            alignment_score * 0.3 + 
                            dot_density_score * 0.2 + 
                            cluster_score * 0.1
                        ) * 100
                        
                        # More nuanced grid detection
                        if spacing_regularity > 0.75 and alignment_score > 0.6:
                            has_grid = True
                            grid_details = "Regular dot grid pattern detected"
                        elif spacing_regularity > 0.5 and alignment_score > 0.4:
                            has_grid = True
                            grid_details = "Semi-regular dot grid with moderate alignment"
                        elif spacing_regularity > 0.3:
                            grid_details = "Dots present with some regularity pattern"
                        else:
                            grid_details = "Dots present but spacing is irregular"
                    else:
                        grid_confidence = min(25, (dot_count / 50) * 25)
                        grid_details = "Dots present, insufficient spacing data"
                else:
                    grid_confidence = min(25, (dot_count / 50) * 25)
                    grid_details = "Dots present, insufficient spacing data"
            else:
                # Still give some confidence if dots exist
                grid_confidence = min(20, (dot_count / 50) * 20)
                grid_details = "Dots detected, insufficient for grid analysis"
        else:
            grid_confidence = 0.0
            grid_details = "Minimal dots detected - no grid pattern"
        
        features['gridOfDots'] = {
            'detected': bool(has_grid),
            'confidence': float(round(grid_confidence, 1)),
            'dotCount': int(dot_count),
            'description': str(grid_details)
        }
        
        # ========== 2. SYMMETRY DETECTION ==========
        h, w = img_array.shape
        
        # Use edge-detected image for better symmetry detection
        edges = cv2.Canny(enhanced, 50, 150)
        
        # A) Bilateral (vertical) symmetry with edge weighting
        mid = w // 2
        left = enhanced[:, :mid]
        right = enhanced[:, w-mid:]
        minw = min(left.shape[1], right.shape[1])
        left = left[:, :minw]
        right = np.fliplr(right[:, :minw])
        
        left_edges = edges[:, :minw]
        right_edges = np.fliplr(edges[:, w-mid:w-mid+minw])
        
        # Weighted difference (edges matter more)
        edge_mask = (left_edges > 0) | (right_edges > 0)
        if np.sum(edge_mask) > 0:
            bilateral_diff = np.sum(np.abs(left - right) * (1 + edge_mask * 2)) / (np.sum(1 + edge_mask * 2) * 255.0)
        else:
            bilateral_diff = np.mean(np.abs(left - right)) / 255.0
        bilateral_symmetry = max(0, 1.0 - bilateral_diff)
        
        # B) Horizontal symmetry with edge weighting
        mid_h = h // 2
        top = enhanced[:mid_h, :]
        bottom = enhanced[h-mid_h:, :]
        minh = min(top.shape[0], bottom.shape[0])
        top = top[:minh, :]
        bottom = np.flipud(bottom[:minh, :])
        
        top_edges = edges[:minh, :]
        bottom_edges = np.flipud(edges[h-mid_h:h-mid_h+minh, :])
        
        edge_mask_h = (top_edges > 0) | (bottom_edges > 0)
        if np.sum(edge_mask_h) > 0:
            horizontal_diff = np.sum(np.abs(top - bottom) * (1 + edge_mask_h * 2)) / (np.sum(1 + edge_mask_h * 2) * 255.0)
        else:
            horizontal_diff = np.mean(np.abs(top - bottom)) / 255.0
        horizontal_symmetry = max(0, 1.0 - horizontal_diff)
        
        # C) Radial symmetry with multiple angles
        radial_scores = []
        for angle in [90, 180, 270]:
            rotated = ndimage.rotate(enhanced, angle, reshape=False)
            diff = np.mean(np.abs(enhanced - rotated)) / 255.0
            radial_scores.append(max(0, 1.0 - diff))
        radial_symmetry = np.mean(radial_scores)
        
        # Determine dominant symmetry type
        symmetries = {
            'bilateral': bilateral_symmetry,
            'horizontal': horizontal_symmetry,
            'radial': radial_symmetry
        }
        dominant_type = max(symmetries, key=symmetries.get)
        dominant_value = symmetries[dominant_type]
        
        symmetry_description = []
        if bilateral_symmetry > 0.7:
            symmetry_description.append("Bilateral (vertical) symmetry")
        if horizontal_symmetry > 0.7:
            symmetry_description.append("Horizontal symmetry")
        if radial_symmetry > 0.6:
            symmetry_description.append("Radial (rotational) symmetry")
        
        if not symmetry_description:
            symmetry_description.append("Asymmetric or complex pattern")
        
        features['symmetry'] = {
            'detected': bool(dominant_value > 0.6),
            'type': str(dominant_type if dominant_value > 0.6 else 'asymmetric'),
            'confidence': float(round(dominant_value * 100, 1)),
            'bilateral': float(round(bilateral_symmetry * 100, 1)),
            'horizontal': float(round(horizontal_symmetry * 100, 1)),
            'radial': float(round(radial_symmetry * 100, 1)),
            'description': str(' | '.join(symmetry_description))
        }
        
        # ========== 3. REPETITION DETECTION ==========
        # Use autocorrelation to detect repeating patterns
        from scipy.signal import correlate2d
        
        # Downsample for faster computation
        small = cv2.resize(img_array, (128, 128))
        
        # Compute autocorrelation
        autocorr = correlate2d(small, small, mode='same')
        autocorr = autocorr / autocorr.max()
        
        # Find peaks in autocorrelation (excluding center)
        center_y, center_x = 64, 64
        mask = np.ones(autocorr.shape, dtype=bool)
        mask[center_y-5:center_y+5, center_x-5:center_x+5] = False
        
        peaks = autocorr * mask
        threshold = 0.6
        peak_count = np.sum(peaks > threshold)
        
        repetition_detected = peak_count > 5
        repetition_confidence = min(100, (peak_count / 20) * 100)
        
        if repetition_detected:
            repetition_desc = "Repeating motif detected with regular patterns"
        else:
            repetition_desc = "Minimal repetition - unique or complex pattern"
        
        features['repetition'] = {
            'detected': bool(repetition_detected),
            'confidence': float(round(repetition_confidence, 1)),
            'repeatCount': int(peak_count),
            'description': str(repetition_desc)
        }
        
        # ========== 4. SPATIAL REASONING ==========
        # Analyze geometric relationships: angles, shapes, spacing
        
        # Edge detection for shape analysis
        edges = cv2.Canny(img_array, 50, 150)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Analyze shapes
        shape_count = len(contours)
        circular_shapes = 0
        angular_shapes = 0
        
        for contour in contours:
            if len(contour) > 5:
                # Fit ellipse to check circularity
                area = cv2.contourArea(contour)
                if area > 100:  # Ignore tiny shapes
                    perimeter = cv2.arcLength(contour, True)
                    circularity = 4 * np.pi * area / (perimeter * perimeter) if perimeter > 0 else 0
                    
                    if circularity > 0.7:
                        circular_shapes += 1
                    elif circularity < 0.4:
                        angular_shapes += 1
        
        # Analyze geometric complexity
        edge_density = np.sum(edges > 0) / edges.size
        
        spatial_features = []
        if circular_shapes > 5:
            spatial_features.append("Circular elements present")
        if angular_shapes > 5:
            spatial_features.append("Angular shapes present")
        if edge_density > 0.15:
            spatial_features.append("High geometric complexity")
        elif edge_density > 0.08:
            spatial_features.append("Moderate geometric complexity")
        else:
            spatial_features.append("Simple geometric structure")
        
        # Add spacing analysis
        if has_grid:
            spatial_features.append("Regular spatial arrangement (grid-based)")
        elif repetition_detected:
            spatial_features.append("Structured spatial layout")
        else:
            spatial_features.append("Organic spatial arrangement")
        
        spatial_confidence = min(100, (len(spatial_features) / 4) * 100)
        
        features['spatialReasoning'] = {
            'detected': True,
            'confidence': float(round(spatial_confidence, 1)),
            'shapeCount': int(shape_count),
            'circularShapes': int(circular_shapes),
            'angularShapes': int(angular_shapes),
            'edgeDensity': float(round(edge_density, 3)),
            'description': str(', '.join(spatial_features))
        }
        
        return features
        
    except Exception as e:
        logger.error(f'Feature extraction error: {e}')
        return {
            'gridOfDots': {'detected': False, 'confidence': 0, 'description': f'Error: {str(e)}'},
            'symmetry': {'detected': False, 'confidence': 0, 'description': f'Error: {str(e)}'},
            'repetition': {'detected': False, 'confidence': 0, 'description': f'Error: {str(e)}'},
            'spatialReasoning': {'detected': False, 'confidence': 0, 'description': f'Error: {str(e)}'}
        }


def call_gemini_api_scan_infer(base64_image):
    """Call Gemini API for Scan & Infer classification."""
    if not GEMINI_API_KEY:
        return {'error': 'Gemini API key not configured'}, 400
    
    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    headers = {'Content-Type': 'application/json'}
    
    prompt = (
        'First, determine if this image shows a traditional Kolam/Rangoli pattern (not random photos). '
        'If it IS a Kolam, classify it into one of: Aipan_Uttarakhand, Alpana_West_Bengal, Aripan_Bihar, '
        'Jhoti_Chita_Orissa, Kolam_Tamil_Nadu, Muggu_Andhra_Pradesh. '
        'Respond with a compact JSON object with keys "isKolam" (true/false), "regionalType" (label or null if not kolam), and "confidence" (0-1). Do NOT include any extra text.'
    )
    
    payload = {
        'contents': [{
            'parts': [
                {'text': prompt},
                {'inline_data': {'mime_type': 'image/jpeg', 'data': base64_image}}
            ]
        }],
        'generationConfig': {
            'temperature': 0.0,
            'maxOutputTokens': 64,  # Reduced from 128 for faster response
            'topP': 0.95,
            'topK': 40,
        }
    }
    
    try:
        r = requests.post(f"{url}?key={GEMINI_API_KEY}", json=payload, headers=headers, timeout=15)
        if r.status_code != 200:
            return {'error': f'Gemini request failed: {r.status_code}', 'details': r.text}, r.status_code
        
        data = r.json()
        candidate = data['candidates'][0]
        text = (candidate.get('content') or {}).get('parts', [{}])[0].get('text', '')
        text = text.strip()
        logger.info(f'Gemini raw response: {text}')
        parsed = json.loads(text)
        logger.info(f'Gemini parsed: {parsed}')
        return parsed
    except Exception as e:
        return {'error': f'failed to parse gemini response: {str(e)}', 'raw': str(e)}


def call_mistral_api_scan_infer(base64_image):
    """Call Mistral API for Scan & Infer classification."""
    if not MISTRAL_API_KEY:
        return {'error': 'Mistral API key not configured'}, 400
    
    url = 'https://api.mistral.ai/v1/chat/completions'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {MISTRAL_API_KEY}'
    }
    
    prompt = (
        'First, determine if this image shows a traditional Kolam/Rangoli pattern (not random photos). '
        'If it IS a Kolam, classify it into one of: Aipan_Uttarakhand, Alpana_West_Bengal, Aripan_Bihar, '
        'Jhoti_Chita_Orissa, Kolam_Tamil_Nadu, Muggu_Andhra_Pradesh. '
        'Return only a compact JSON object with keys "isKolam" (true/false), "regionalType" (label or null if not kolam), and "confidence" (0-1). No extra text.'
    )
    
    payload = {
        'model': 'pixtral-12b-2409',
        'messages': [{
            'role': 'user',
            'content': [
                {'type': 'text', 'text': prompt},
                {'type': 'image_url', 'image_url': f'data:image/jpeg;base64,{base64_image}'}
            ]
        }],
        'temperature': 0.0,
        'max_tokens': 64  # Reduced from 128 for faster response
    }
    
    try:
        r = requests.post(url, json=payload, headers=headers, timeout=15)
        if r.status_code != 200:
            return {'error': f'Mistral request failed: {r.status_code}', 'details': r.text}, r.status_code
        
        data = r.json()
        message = data['choices'][0]['message']['content']
        text = message if isinstance(message, str) else message.get('text', '')
        logger.info(f'Mistral raw response: {text}')
        parsed = json.loads(text.strip())
        logger.info(f'Mistral parsed: {parsed}')
        return parsed
    except Exception as e:
        return {'error': f'failed to parse mistral response: {str(e)}', 'raw': str(e)}


def call_mistral_is_kolam_scan_infer(base64_image):
    """Ask Mistral if image contains a Kolam."""
    if not MISTRAL_API_KEY:
        return {'error': 'Mistral API key not configured'}, 400
    
    url = 'https://api.mistral.ai/v1/chat/completions'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {MISTRAL_API_KEY}'
    }
    
    prompt = (
        'Question: Does this image show a Kolam or Rangoli pattern? '
        'ACCEPT: Traditional floor-drawn kolams, digital/AI-generated images depicting kolam patterns, photos of kolams, illustrations with kolam structure (dot grids, symmetric loops, traditional motifs). '
        'REJECT: Random photos with no kolam structure (people, animals, buildings, food, etc). '
        'Focus on STRUCTURAL features (dots, loops, symmetry, regional motifs) NOT the medium. A digital kolam is still a kolam! '
        'Respond ONLY with a compact JSON object with keys: "isKolam" (true/false), "confidence" (0-1) and "reason" (short phrase). '
        'Do NOT include any extra text or explanation.'
    )
    
    payload = {
        'model': 'pixtral-12b-2409',
        'messages': [{
            'role': 'user',
            'content': [
                {'type': 'text', 'text': prompt},
                {'type': 'image_url', 'image_url': f'data:image/jpeg;base64,{base64_image}'}
            ]
        }],
        'temperature': 0.0,
        'max_tokens': 64  # Reduced from 128 for faster response
    }
    
    try:
        r = requests.post(url, json=payload, headers=headers, timeout=12)
        if r.status_code != 200:
            return {'error': f'Mistral request failed: {r.status_code}', 'details': r.text}, r.status_code
        
        data = r.json()
        message = data['choices'][0]['message']['content']
        text = message if isinstance(message, str) else message.get('text', '')
        parsed = json.loads(text.strip())
        
        if 'isKolam' in parsed:
            parsed['isKolam'] = bool(parsed['isKolam'])
        try:
            parsed['confidence'] = float(parsed.get('confidence', 0.0))
        except Exception:
            parsed['confidence'] = 0.0
        return parsed
    except Exception:
        return {'error': 'failed to parse mistral response for kolam-check'}


@app.route('/api/health', methods=['GET'])
def scan_infer_health():
    """Health check for Scan & Infer."""
    return jsonify({'status': 'ok'})


@app.route('/api/predict', methods=['POST'])
def scan_infer_predict():
    """Run the Keras model on an uploaded image and return prediction + confidence."""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'no image file provided'}), 400
        
        img_file = request.files['image']
        img = Image.open(img_file.stream)
        
        model, class_names = load_scan_infer_model()
        
        if model is None:
            return jsonify({'error': 'Scan & Infer model not loaded'}), 503
        
        x = preprocess_scan_infer_image(img)
        preds = model.predict(x)
        if preds.ndim == 1:
            probs = preds
        else:
            probs = preds[0]
        
        top_idx = int(np.argmax(probs))
        top_label = class_names[top_idx]
        top_conf = float(probs[top_idx])
        
        return jsonify({
            'model_prediction': top_label,
            'model_confidence': top_conf,
            'class_probabilities': {class_names[i]: float(probs[i]) for i in range(len(class_names))}
        })
    except Exception as e:
        logger.error(f'Scan & Infer predict error: {e}')
        return jsonify({'error': str(e)}), 500


@app.route('/api/model-info', methods=['GET'])
def scan_infer_model_info():
    """Return information about the Scan & Infer model."""
    try:
        model, class_names = load_scan_infer_model()
        
        if model is None:
            return jsonify({'loaded': False, 'error': 'Model not available'}), 503
        
        info = {
            'loaded': True,
            'num_classes': len(class_names),
            'class_names': class_names,
            'training_summary': _SCAN_INFER_TRAINING_SUMMARY or None
        }
        
        try:
            info['num_layers'] = len(model.layers)
            info['built'] = True
        except Exception:
            info['built'] = False
        
        return jsonify(info)
    except Exception as e:
        logger.error(f'Scan & Infer model-info error: {e}')
        return jsonify({'loaded': False, 'error': str(e)}), 500


@app.route('/api/combined', methods=['POST'])
def scan_infer_combined():
    """Full pipeline: Pre-check if Kolam, then ML prediction + Gemini + Mistral classification."""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'no image file provided'}), 400
        
        img_file = request.files['image']
        
        # Prepare base64 for APIs
        img_file.stream.seek(0)
        img_bytes = img_file.read()
        b64 = base64.b64encode(img_bytes).decode('ascii')
        
        # STEP 1: PRE-CHECK - Verify if image is a Kolam before classification
        img_file.stream.seek(0)
        img = Image.open(img_file.stream)
        
        # Quick heuristic check
        heuristic = is_kolam_heuristic_scan_infer(img)
        logger.info(f'Heuristic check: score={heuristic.get("score", 0.0):.3f}, evidence={heuristic.get("evidence")}')
        
        # ALWAYS do Mistral pre-check to verify if this is a Kolam
        mistral_check = call_mistral_is_kolam_scan_infer(b64)
        logger.info(f'Mistral pre-check: {mistral_check}')
        
        # If Mistral says NOT a Kolam, reject immediately
        if isinstance(mistral_check, dict) and not mistral_check.get('isKolam', True):
            # Use confidence threshold: if Mistral is confident (>=50%) it's NOT a Kolam, reject
            confidence = float(mistral_check.get('confidence', 0.0))
            if confidence > 1.0:  # Convert from percentage if needed
                confidence = confidence / 100.0
            
            if confidence >= 0.5:  # 50% or higher confidence it's NOT a Kolam
                logger.info(f'Pre-check REJECTED: Not a Kolam (confidence: {confidence*100:.1f}%)')
                return jsonify({
                    'error': 'not_kolam',
                    'message': 'This image does not appear to be a traditional Kolam/Rangoli pattern. Please upload a clear photo of a Kolam, Rangoli, Alpana, Aripan, Muggu, or similar traditional floor art pattern.',
                    'reason': mistral_check.get('reason', 'Not a Kolam'),
                    'confidence': confidence * 100.0,
                    'heuristic': heuristic
                }), 200
        
        logger.info('Pre-check PASSED: Image appears to be a Kolam, proceeding with classification')
        
        # STEP 2: CLASSIFICATION - Image passed pre-check, proceed with full analysis
        # Model prediction
        img_file.stream.seek(0)
        img = Image.open(img_file.stream)
        
        model, class_names = load_scan_infer_model()
        
        ml_label = None
        ml_conf = 0.0
        
        if model is not None:
            x = preprocess_scan_infer_image(img)
            probs = model.predict(x)[0]
            top_idx = int(np.argmax(probs))
            ml_label = class_names[top_idx]
            ml_conf = float(probs[top_idx])
        
        # OPTIMIZATION: Call Gemini & Mistral in PARALLEL instead of sequentially
        # This reduces total API wait time from ~20s+15s=35s to max(20s, 15s)=20s
        with ThreadPoolExecutor(max_workers=2) as executor:
            future_gemini = executor.submit(call_gemini_api_scan_infer, b64)
            future_mistral = executor.submit(call_mistral_api_scan_infer, b64)
            
            gemini_res = future_gemini.result()
            mistral_res = future_mistral.result()
        
        # Normalize API outputs
        def normalize_api_res(r):
            if not r or isinstance(r, tuple):
                return {'label': None, 'confidence': 0.0, 'raw': r, 'isKolam': True}
            label = r.get('regionalType') or r.get('regional_type') or r.get('label')
            conf = r.get('confidence')
            is_kolam = r.get('isKolam', True)
            try:
                conf = float(conf) if conf is not None else 0.0
            except Exception:
                conf = 0.0
            return {'label': label, 'confidence': conf, 'raw': r, 'isKolam': is_kolam}
        
        g = normalize_api_res(gemini_res)
        m = normalize_api_res(mistral_res)
        
        # Check if both AIs say NOT_KOLAM
        if not g['isKolam'] and not m['isKolam']:
            avg_conf = (g['confidence'] + m['confidence']) / 2.0
            return jsonify({
                'ml': {'label': ml_label, 'confidence': ml_conf * 100.0} if ml_label else None,
                'gemini': {'regionalType': 'NOT_KOLAM', 'confidence': g['confidence'], 'isKolam': False},
                'mistral': {'regionalType': 'NOT_KOLAM', 'confidence': m['confidence'], 'isKolam': False},
                'final': {
                    'finalType': 'NOT_KOLAM',
                    'confidence': avg_conf,
                    'reasoning': 'Both AI systems detected that this is not a traditional Kolam/Rangoli pattern.',
                    'agreement': True,
                    'isKolam': False,
                    'uncertain': False
                }
            })
        
        # If one AI says NOT_KOLAM with high confidence (>=85%), trust it
        if not g['isKolam'] and g['confidence'] >= 85.0:
            return jsonify({
                'ml': {'label': ml_label, 'confidence': ml_conf * 100.0} if ml_label else None,
                'gemini': {'regionalType': 'NOT_KOLAM', 'confidence': g['confidence'], 'isKolam': False},
                'mistral': {'regionalType': m['label'], 'confidence': m['confidence'], 'isKolam': True},
                'final': {
                    'finalType': 'NOT_KOLAM',
                    'confidence': g['confidence'],
                    'reasoning': f'Gemini AI detected this is not a traditional Kolam pattern with {g["confidence"]:.1f}% confidence.',
                    'agreement': False,
                    'isKolam': False,
                    'uncertain': False
                }
            })
        
        if not m['isKolam'] and m['confidence'] >= 85.0:
            return jsonify({
                'ml': {'label': ml_label, 'confidence': ml_conf * 100.0} if ml_label else None,
                'gemini': {'regionalType': g['label'], 'confidence': g['confidence'], 'isKolam': True},
                'mistral': {'regionalType': 'NOT_KOLAM', 'confidence': m['confidence'], 'isKolam': False},
                'final': {
                    'finalType': 'NOT_KOLAM',
                    'confidence': m['confidence'],
                    'reasoning': f'Mistral AI detected this is not a traditional Kolam pattern with {m["confidence"]:.1f}% confidence.',
                    'agreement': False,
                    'isKolam': False,
                    'uncertain': False
                }
            })
        
        def to_frac(c):
            try:
                f = float(c)
            except Exception:
                return 0.0
            if f > 1.0:
                f = f / 100.0
            return max(0.0, min(f, 1.0))
        
        def enrich(o, source):
            label = o.get('label')
            conf_frac = to_frac(o.get('confidence', 0.0))
            return {
                'regionalType': label,
                'confidence': conf_frac * 100.0,
                'detectedFeatures': o.get('raw', {}).get('detectedFeatures', []) if isinstance(o.get('raw'), dict) else [],
                'characteristics': None,
                'reasoning': None,
                'alternativePossibilities': [],
                'apiSource': source,
                'isKolam': True,
                'timestamp': None
            }, conf_frac
        
        gemini_obj, gemini_frac = enrich(g, 'Gemini')
        mistral_obj, mistral_frac = enrich(m, 'Mistral')
        
        # Combine confidences with improved scoring
        scores = {}
        for i, name in enumerate(class_names):
            score = 0.0
            if model is not None:
                score += 0.5 * float(probs[i])
            if gemini_obj['regionalType'] == name:
                score += 0.25 * gemini_frac
            if mistral_obj['regionalType'] == name:
                score += 0.25 * mistral_frac
            scores[name] = score
        
        final_label = max(scores, key=scores.get)
        final_confidence = scores[final_label]
        
        # Check agreement and add bonus
        all_agree = (gemini_obj['regionalType'] == mistral_obj['regionalType'] == ml_label)
        ai_agree = (gemini_obj['regionalType'] == mistral_obj['regionalType'])
        
        # Calculate percentage and apply bonuses
        final_conf_percent = final_confidence * 100.0
        
        if all_agree and final_conf_percent < 100.0:
            # All three agree - add 5% bonus (capped at 100%)
            final_conf_percent = min(100.0, final_conf_percent + 5.0)
            reasoning = f'✓ ML model and both AI systems agree: {final_label}. Combined confidence with agreement bonus: {final_conf_percent:.1f}%'
        elif ai_agree:
            reasoning = f'✓ Both AI systems agree on {final_label}. Combined confidence: {final_conf_percent:.1f}%'
        else:
            reasoning = f'⚠ Systems disagree. Combined weighted score favors {final_label} with {final_conf_percent:.1f}% confidence.'
        
        # Determine uncertainty
        uncertain = final_conf_percent < 70.0
        
        # EXTRACT MATHEMATICAL FEATURES from the image
        logger.info('Extracting mathematical features (grid, symmetry, repetition, spatial reasoning)...')
        img_file.stream.seek(0)
        img_for_features = Image.open(img_file.stream)
        mathematical_features = extract_kolam_features(img_for_features)
        logger.info(f'Feature extraction complete: {mathematical_features}')
        
        final_obj = {
            'finalType': final_label,
            'confidence': final_conf_percent,
            'reasoning': reasoning,
            'agreement': all_agree,
            'detectedFeatures': list(set(gemini_obj['detectedFeatures'] + mistral_obj['detectedFeatures'])),
            'characteristics': None,
            'alternatives': [],
            'regionalInfo': None,
            'isKolam': True,
            'uncertain': uncertain,
            'mathematicalFeatures': mathematical_features  # Add extracted features
        }
        
        return jsonify({
            'ml': {'label': ml_label, 'confidence': ml_conf * 100.0} if ml_label else None,
            'gemini': gemini_obj,
            'mistral': mistral_obj,
            'final': final_obj,
            'scores': {k: v for k, v in scores.items()},
            'features': mathematical_features  # Also add at top level for easy access
        })
        
    except Exception as e:
        logger.error(f'Scan & Infer combined error: {e}')
        return jsonify({'error': str(e)}), 500


@app.route('/api/check-kolam', methods=['POST'])
def scan_infer_check_kolam():
    """Check if uploaded image is a Kolam using Mistral and heuristics."""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'no image file provided'}), 400
        
        img_file = request.files['image']
        img_file.stream.seek(0)
        img_bytes = img_file.read()
        b64 = base64.b64encode(img_bytes).decode('ascii')
        
        # Compute heuristic
        img_file.stream.seek(0)
        img = Image.open(img_file.stream)
        heuristic = is_kolam_heuristic_scan_infer(img)
        
        if heuristic.get('score', 0.0) >= 0.75:
            conf = heuristic['score'] * 100.0
            return jsonify({
                'isKolam': True, 
                'confidence': conf, 
                'reason': f"CV heuristic: {heuristic.get('evidence')}", 
                'heuristic': heuristic
            })
        
        # Call Mistral
        res = call_mistral_is_kolam_scan_infer(b64)
        
        if isinstance(res, tuple):
            return jsonify(res[0]), res[1]
        
        if not isinstance(res, dict) or 'isKolam' not in res:
            return jsonify({'error': 'unexpected mistral response', 'raw': res}), 500
        
        conf = res.get('confidence', 0.0)
        try:
            conf = float(conf)
        except Exception:
            conf = 0.0
        if conf > 1.0:
            conf = max(0.0, min(conf, 100.0))
        else:
            conf = max(0.0, min(conf, 1.0)) * 100.0
        
        h_score = heuristic.get('score', 0.0)
        m_score = (conf / 100.0)
        combined = 0.4 * h_score + 0.6 * m_score
        final_conf = max(conf, combined * 100.0)
        
        return jsonify({
            'isKolam': bool(res.get('isKolam', False)),
            'confidence': final_conf,
            'reason': res.get('reason', ''),
            'heuristic': heuristic,
            'raw_mistral': res.get('raw', None)
        })
    except Exception as e:
        logger.error(f'Scan & Infer check-kolam error: {e}')
        return jsonify({'error': str(e)}), 500


def get_kolam_cultural_info_gemini(regional_type, base64_image):
    """Get detailed cultural, historical, and educational information using Gemini."""
    if not GEMINI_API_KEY:
        return None
    
    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    headers = {'Content-Type': 'application/json'}
    
    prompt = f"""You are an expert on Indian traditional floor art. Analyze this {regional_type} pattern and provide comprehensive cultural and educational information.

Return a JSON object with these keys:
1. "historicalContext": Brief history and origin (2-3 sentences)
2. "geographicLocations": Array of specific places/regions where this pattern is found (e.g., ["Kolkata", "Rural West Bengal", "Durga Puja pandals"])
3. "festivals": Array of festivals/occasions when this pattern is used (e.g., ["Durga Puja", "Lakshmi Puja", "weddings"])
4. "drawingSteps": Array of 5-8 clear step-by-step instructions to draw this pattern (e.g., ["1. Mark a 5x5 dot grid", "2. Connect dots with curved lines", ...])
5. "mathematicalPattern": Description of mathematical concepts (symmetry, geometry, fractals) OR "Not possible to determine mathematical pattern" if unclear
6. "symbolism": Cultural or spiritual significance (2-3 sentences)
7. "materials": Traditional materials used (e.g., ["rice flour", "turmeric", "vermillion"])

Be specific and educational. Focus on this {regional_type} type specifically.

Return ONLY valid JSON, no markdown or extra text."""
    
    payload = {
        'contents': [{
            'parts': [
                {'text': prompt},
                {'inline_data': {'mime_type': 'image/jpeg', 'data': base64_image}}
            ]
        }],
        'generationConfig': {
            'temperature': 0.3,
            'maxOutputTokens': 2048,
            'topP': 0.95,
            'topK': 40,
        }
    }
    
    try:
        r = requests.post(f"{url}?key={GEMINI_API_KEY}", json=payload, headers=headers, timeout=20)
        if r.status_code != 200:
            logger.error(f'Gemini cultural info failed: {r.status_code}')
            return None
        
        data = r.json()
        candidate = data.get('candidates', [{}])[0]
        content = candidate.get('content', {})
        parts = content.get('parts', [{}])
        text = parts[0].get('text', '') if parts else ''
        
        # Clean JSON
        text = text.strip()
        if text.startswith('```json'):
            text = text.replace('```json', '').replace('```', '').strip()
        elif text.startswith('```'):
            text = text.replace('```', '').strip()
        
        parsed = json.loads(text)
        return parsed
    except Exception as e:
        logger.error(f'Gemini cultural info parsing error: {e}')
        return None


def get_kolam_cultural_info_mistral(regional_type, base64_image):
    """Get detailed cultural information using Mistral as backup."""
    if not MISTRAL_API_KEY:
        return None
    
    url = 'https://api.mistral.ai/v1/chat/completions'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {MISTRAL_API_KEY}'
    }
    
    prompt = f"""Provide comprehensive information about this {regional_type} pattern.

Return JSON with:
- historicalContext: Brief history (2-3 sentences)
- geographicLocations: Array of specific places where found
- festivals: Array of occasions/festivals
- drawingSteps: Array of 5-8 step-by-step instructions
- mathematicalPattern: Math concepts OR "Not possible to determine mathematical pattern"
- symbolism: Cultural significance (2-3 sentences)
- materials: Array of traditional materials

Return ONLY valid JSON."""
    
    payload = {
        'model': 'pixtral-12b-2409',
        'messages': [{
            'role': 'user',
            'content': [
                {'type': 'text', 'text': prompt},
                {'type': 'image_url', 'image_url': f'data:image/jpeg;base64,{base64_image}'}
            ]
        }],
        'temperature': 0.3,
        'max_tokens': 2048
    }
    
    try:
        r = requests.post(url, json=payload, headers=headers, timeout=45)
        if r.status_code != 200:
            logger.error(f'Mistral cultural info failed: {r.status_code}')
            return None
        
        data = r.json()
        message = data['choices'][0]['message']['content']
        text = message if isinstance(message, str) else message.get('text', '')
        
        # Clean JSON
        text = text.strip()
        if text.startswith('```json'):
            text = text.replace('```json', '').replace('```', '').strip()
        elif text.startswith('```'):
            text = text.replace('```', '').strip()
        
        parsed = json.loads(text)
        return parsed
    except Exception as e:
        logger.error(f'Mistral cultural info parsing error: {e}')
        return None


@app.route('/api/kolam-details', methods=['POST'])
def get_kolam_details():
    """Get comprehensive cultural and educational information about a Kolam pattern."""
    try:
        if 'image' not in request.files or 'regionalType' not in request.form:
            return jsonify({'error': 'image and regionalType required'}), 400
        
        regional_type = request.form['regionalType']
        img_file = request.files['image']
        
        # Convert image to base64
        img_file.stream.seek(0)
        img_bytes = img_file.read()
        b64 = base64.b64encode(img_bytes).decode('ascii')
        
        # OPTIMIZATION: Use only Gemini (faster) instead of calling both APIs
        # This reduces response time from ~60s to ~15s
        gemini_info = get_kolam_cultural_info_gemini(regional_type, b64)
        
        if gemini_info:
            cultural_info = gemini_info
            cultural_info['source'] = 'gemini'
        else:
            # Fallback to static information immediately if Gemini fails
            cultural_info = get_fallback_cultural_info(regional_type)
            cultural_info['source'] = 'fallback'
        
        return jsonify(cultural_info)
        
    except Exception as e:
        logger.error(f'Kolam details error: {e}')
        return jsonify({'error': str(e)}), 500


def get_fallback_cultural_info(regional_type):
    """Provide fallback cultural information when AI APIs fail."""
    fallback_data = {
        'Alpana_West_Bengal': {
            'historicalContext': 'Alpana is an ancient Bengali art form that has been practiced for centuries, particularly during religious ceremonies and festivals. It represents prosperity and is often associated with Goddess Lakshmi worship.',
            'geographicLocations': ['Kolkata', 'Rural West Bengal', 'Bangladesh', 'Assam'],
            'festivals': ['Durga Puja', 'Lakshmi Puja', 'Diwali', 'Weddings', 'Kojagori Lokkhi Puja'],
            'drawingSteps': [
                '1. Clean and prepare the floor surface',
                '2. Mix rice paste with water to make a smooth liquid',
                '3. Draw freehand curved patterns starting from the center',
                '4. Add owl, fish, or betel leaf motifs',
                '5. Create flowing vine-like borders',
                '6. Fill in details with dots and small patterns',
                '7. Let it dry naturally'
            ],
            'mathematicalPattern': 'Organic flowing patterns with bilateral symmetry. Uses curved lines and circular motifs rather than strict geometric grids.',
            'symbolism': 'Represents abundance, prosperity, and divine blessings. Owl symbolizes Goddess Lakshmi, fish represents fertility and prosperity.',
            'materials': ['Rice paste', 'White rice flour', 'Water', 'Red oxide floor']
        },
        'Aripan_Bihar': {
            'historicalContext': 'Aripan is a sacred Mithila art form from Bihar with roots in tantric traditions. It combines spiritual geometry with cultural rituals, often drawn during weddings and religious ceremonies.',
            'geographicLocations': ['Madhubani', 'Darbhanga', 'Muzaffarpur', 'Mithila region', 'Northern Bihar'],
            'festivals': ['Chhath Puja', 'Weddings', 'Upanayana', 'Holi', 'Diwali'],
            'drawingSteps': [
                '1. Draw a central focal point (bindu)',
                '2. Create concentric circles around the center',
                '3. Add geometric patterns like triangles and hexagrams',
                '4. Draw yantra-style interlocking shapes',
                '5. Include bamboo grove or lotus motifs',
                '6. Fill spaces with intricate geometric designs',
                '7. Complete with ritual symbols'
            ],
            'mathematicalPattern': 'Sacred geometry with radial symmetry (8-fold, 12-fold). Features mandala-like circular patterns and yantra geometries with interlocking triangles.',
            'symbolism': 'Represents cosmic order, spiritual protection, and divine energy. Yantra patterns invoke specific deities and create sacred space.',
            'materials': ['Rice flour paste', 'Turmeric powder', 'Vermillion', 'Water']
        },
        'Aipan_Uttarakhand': {
            'historicalContext': 'Aipan is a Kumaoni tradition from Uttarakhand, practiced during religious ceremonies and festivals. The distinctive red and white color scheme is unique to this Himalayan art form.',
            'geographicLocations': ['Almora', 'Nainital', 'Kumaon region', 'Garhwal', 'Pithoragarh'],
            'festivals': ['Diwali', 'Makar Sankranti', 'Weddings', 'Janmashtami', 'Holi'],
            'drawingSteps': [
                '1. Prepare red oxide (geru) base on floor or paper',
                '2. Mark central vertical axis',
                '3. Draw odd number of vertical lines (3, 5, 7, 9, or 11)',
                '4. Place specific dot counts (12, 16, 24, or 36)',
                '5. Connect dots with geometric patterns',
                '6. Add swastika or lotus symbols',
                '7. Complete with white rice paste details'
            ],
            'mathematicalPattern': 'Bilateral symmetry with vertical axis. Uses odd-numbered vertical lines (3, 5, 7, 9, 11) and specific dot counts following mathematical sequences.',
            'symbolism': 'Red represents divine energy and fertility, white represents purity and peace. Vertical lines symbolize connection between earth and heaven.',
            'materials': ['Red oxide (geru)', 'White rice paste', 'Water', 'Paper or cloth']
        },
        'Jhoti_Chita_Orissa': {
            'historicalContext': 'Jhoti is an Odishan tradition closely linked to Patta Chitra painting style. It features unique elephant motifs and Lakshmi footprints, reflecting the state\'s rich cultural heritage.',
            'geographicLocations': ['Puri', 'Bhubaneswar', 'Cuttack', 'Rural Odisha', 'Konark'],
            'festivals': ['Raja Parba', 'Manabasa Gurubar', 'Lakshmi Puja', 'Kumar Purnima', 'Nuakhai'],
            'drawingSteps': [
                '1. Start with Lakshmi Pada (footprint) symbols',
                '2. Draw elephant outlines facing each other',
                '3. Add decorative borders around main design',
                '4. Include peacock or floral motifs',
                '5. Draw chakra (wheel) patterns',
                '6. Fill with Patta Chitra style details',
                '7. Complete with white rice paste'
            ],
            'mathematicalPattern': 'Bilateral symmetry especially in elephant motifs. Features decorative borders with repeating patterns and rotational elements.',
            'symbolism': 'Elephants represent strength and prosperity. Lakshmi footprints invite divine blessings. Patta Chitra influence connects to temple traditions.',
            'materials': ['White rice paste', 'Rice flour', 'Water', 'Colored powder for festivals']
        },
        'Muggu_Andhra_Pradesh': {
            'historicalContext': 'Muggu is a Telugu tradition from Andhra Pradesh and Telangana, known for its intricate interlocking loop patterns. It represents the daily spiritual practice of welcoming prosperity.',
            'geographicLocations': ['Hyderabad', 'Vijayawada', 'Visakhapatnam', 'Warangal', 'Tirupati'],
            'festivals': ['Sankranti', 'Ugadi', 'Varalakshmi Vratam', 'Diwali', 'Pongal'],
            'drawingSteps': [
                '1. Mark a dot grid (pulli) on the ground',
                '2. Start from center and draw continuous line',
                '3. Create interlocking loop patterns (kambi)',
                '4. Weave lines through dots without lifting hand',
                '5. Form knot-like intersections',
                '6. Extend to outer dots maintaining symmetry',
                '7. Complete the continuous thread pattern',
                '8. Add colored powder for festivals'
            ],
            'mathematicalPattern': '4-fold or 8-fold rotational symmetry. Features topological properties with continuous loops, similar to graph theory and knot mathematics.',
            'symbolism': 'Continuous line represents the interconnectedness of life and the eternal cycle. Loop-knots symbolize binding good fortune and keeping evil away.',
            'materials': ['White rice flour', 'Limestone powder', 'Colored powders', 'Water']
        },
        'Kolam_Tamil_Nadu': {
            'historicalContext': 'Kolam is an ancient Tamil tradition dating back over 5000 years, representing harmony between humans and nature. It is drawn daily at dawn as a spiritual and meditative practice.',
            'geographicLocations': ['Chennai', 'Madurai', 'Thanjavur', 'Kanchipuram', 'Rural Tamil Nadu'],
            'festivals': ['Pongal', 'Diwali', 'Navaratri', 'Thai Pongal', 'Margazhi'],
            'drawingSteps': [
                '1. Mark a systematic dot grid (pulli kolam)',
                '2. Draw from outer dots moving inward',
                '3. Connect dots with curved or straight lines',
                '4. Follow rules: lines must connect dots',
                '5. Create sikku (interlocking) patterns',
                '6. Ensure symmetry is maintained',
                '7. Complete without lifting fingers (kambi kolam)',
                '8. Let rice flour feed small insects and birds'
            ],
            'mathematicalPattern': 'Grid-based patterns using graph theory and topology. Features mathematical precision with bilateral and rotational symmetry (4-fold, 8-fold). Some patterns show fractal-like properties.',
            'symbolism': 'Represents inviting prosperity and creating positive energy. Feeding creatures with rice flour embodies the principle of living in harmony with nature.',
            'materials': ['White rice flour', 'Colored rice flour', 'Stone powder', 'Water']
        }
    }
    
    # Normalize regional type
    normalized_type = regional_type.replace(' ', '_')
    
    return fallback_data.get(normalized_type, {
        'historicalContext': f'{regional_type} is a traditional Indian floor art form with rich cultural heritage.',
        'geographicLocations': ['India'],
        'festivals': ['Religious ceremonies', 'Festivals'],
        'drawingSteps': ['Information not available'],
        'mathematicalPattern': 'Not possible to determine mathematical pattern',
        'symbolism': 'Represents cultural traditions and spiritual significance.',
        'materials': ['Rice flour', 'Colored powders']
    })


# =============================================================================
# KOLAM RECREATOR (Kolam-Optimize Backend Integration)
# Source: Kolam-Optimize/backend/
# Provides kolam analysis and generation endpoints
# =============================================================================
kolam_optimize_backend_path = os.path.join(WORKSPACE_ROOT, 'Kolam-Optimize', 'backend')
if kolam_optimize_backend_path not in sys.path:
    sys.path.insert(0, kolam_optimize_backend_path)

try:
    from kolam_analyzer import KolamAnalyzer
    from kolam_generator import KolamGenerator
    
    def base64_to_image(base64_string: str) -> np.ndarray:
        """Convert base64 string to numpy array"""
        # Remove data URL prefix if present
        if ',' in base64_string:
            base64_string = base64_string.split(',')[1]
        
        # Decode base64
        from io import BytesIO
        from PIL import Image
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
        from io import BytesIO
        from PIL import Image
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
    
    def classify_kolam_type(analysis: dict) -> str:
        """Classify kolam type based on analysis results"""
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
    
    @app.route('/api/recreator/health', methods=['GET'])
    def recreator_health_check():
        """Health check endpoint for Kolam Recreator"""
        return jsonify({'status': 'healthy', 'message': 'Kolam Recreator API is running'})
    
    @app.route('/api/recreator/analyze', methods=['POST'])
    def recreator_analyze_kolam():
        """
        Analyze kolam image and extract geometric parameters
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
            
            # Classify kolam type
            kolam_type = classify_kolam_type(analysis_result)
            
            return jsonify({
                'kolamType': kolam_type,
                'detectedInputs': analysis_result
            })
        
        except Exception as e:
            logger.error(f"[RECREATOR] Analyze error: {e}")
            import traceback
            logger.error(traceback.format_exc())
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/recreator/generate', methods=['POST'])
    def recreator_generate_kolam():
        """
        Generate kolam based on constraints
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
            logger.error(f"[RECREATOR] Generate error: {e}")
            import traceback
            logger.error(traceback.format_exc())
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/recreator/reconstruct', methods=['POST'])
    def recreator_reconstruct_kolam():
        """
        Intelligent reconstruction: analyze + generate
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
            logger.error(f"[RECREATOR] Reconstruct error: {e}")
            import traceback
            logger.error(traceback.format_exc())
            return jsonify({'error': str(e)}), 500
    
    logger.info("[RECREATOR] ✅ Kolam Recreator backend routes loaded successfully")
    
except ImportError as e:
    logger.warning(f"[RECREATOR] ⚠️ Kolam Recreator backend not available: {e}")
    logger.warning("[RECREATOR] Some dependencies may be missing. Install with: pip install scipy shapely scikit-image")
    
    # Add dummy routes that return errors
    @app.route('/api/recreator/health', methods=['GET'])
    def recreator_health_check():
        return jsonify({'status': 'unavailable', 'message': 'Kolam Recreator backend not available'}), 503
    
    @app.route('/api/recreator/analyze', methods=['POST'])
    def recreator_analyze_kolam():
        return jsonify({'error': 'Kolam Recreator backend not available'}), 503
    
    @app.route('/api/recreator/generate', methods=['POST'])
    def recreator_generate_kolam():
        return jsonify({'error': 'Kolam Recreator backend not available'}), 503
    
    @app.route('/api/recreator/reconstruct', methods=['POST'])
    def recreator_reconstruct_kolam():
        return jsonify({'error': 'Kolam Recreator backend not available'}), 503


if __name__ == '__main__':
    # Startup diagnostics and model warm-up
    logger.info("=" * 80)
    logger.info("STARTING KOLAM APP BACKEND SERVER")
    logger.info("=" * 80)
    
    # Check and load Chatbot ML model at startup
    logger.info("\n[CHATBOT] Checking Kolam Chatbot ML Model...")
    try:
        model_loaded = load_chatbot_ml_model()
        if model_loaded:
            logger.info("[CHATBOT] ✅ Kolam Chatbot ML Model loaded successfully")
            logger.info(f"[CHATBOT] Model classes: {len(chatbot_class_names) if chatbot_class_names else 0}")
            if chatbot_class_names:
                logger.info(f"[CHATBOT] Available classes: {', '.join(chatbot_class_names)}")
            
            # Warm-up prediction to pre-compile model
            try:
                logger.info("[CHATBOT] Warming up model with dummy prediction...")
                dummy_image = np.random.rand(1, 224, 224, 3).astype(np.float32) * 255
                _ = chatbot_model.predict(dummy_image, verbose=0)
                logger.info("[CHATBOT] ✅ Model warm-up successful")
            except Exception as warmup_error:
                logger.warning(f"[CHATBOT] ⚠️ Model warm-up failed (non-critical): {warmup_error}")
        else:
            logger.error("[CHATBOT] ❌ Failed to load Kolam Chatbot ML Model")
            logger.error("[CHATBOT] Chatbot image classification will not work!")
            logger.error("[CHATBOT] Please check:")
            logger.error("           1. Model files exist in KOLAM-CHATBOT/BACKEND/saved_models/")
            logger.error("           2. TensorFlow is installed: pip install tensorflow")
            logger.error("           3. Model file is valid (model.keras or model.h5)")
    except Exception as startup_error:
        logger.error(f"[CHATBOT] ❌ Startup error: {startup_error}")
        import traceback
        logger.error(traceback.format_exc())
    
    # Check API keys
    logger.info("\n[API KEYS] Checking external API configurations...")
    logger.info(f"[API KEYS] Gemini API: {'✅ Configured' if GEMINI_API_KEY else '❌ Not configured'}")
    logger.info(f"[API KEYS] Mistral API: {'✅ Configured' if MISTRAL_API_KEY else '❌ Not configured'}")
    
    if not GEMINI_API_KEY and not MISTRAL_API_KEY:
        logger.warning("[API KEYS] ⚠️ No AI API keys configured - chatbot responses will be limited")
    
    logger.info("\n" + "=" * 80)
    logger.info(f"SERVER STARTING ON PORT {os.environ.get('PORT', 5001)}")
    logger.info("=" * 80 + "\n")
    
    # Disable debug mode to prevent TensorFlow-related reloading issues
    # Use PORT environment variable for cloud deployment (Render, Railway, etc.)
    port = int(os.environ.get('PORT', 5001))
    app.run(debug=False, host='0.0.0.0', port=port, threaded=True)
