import os
import io
import base64
import json
from PIL import Image, ImageFilter
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

# Configuration
MODEL_PATH = os.environ.get('MODEL_PATH', 'saved_model')
CLASS_NAMES_FILE = os.environ.get('CLASS_NAMES_FILE', 'saved_model/class_names.json')
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY')
MISTRAL_API_KEY = os.environ.get('MISTRAL_API_KEY')

app = Flask(__name__)
CORS(app)


_CACHED_MODEL = None
_CACHED_CLASS_NAMES = None
_CACHED_TRAINING_SUMMARY = None


def _read_training_summary_file(path):
    if not os.path.exists(path):
        return None
    try:
        with open(path, 'r', encoding='utf-8') as fh:
            return fh.read().strip()
    except Exception:
        return None


def _find_model_file(base_path):
    """Return path to model file/directory if found, or None.

    Heuristics supported:
    - direct file: model.keras, model.h5, saved_model.pb
    - directory containing model.keras or a SavedModel layout
    - nested saved_model/ directory (common when exported as saved_model/saved_model)
    """
    # direct file
    for filename in ('model.keras', 'model.h5'):
        candidate = os.path.join(base_path, filename)
        if os.path.isfile(candidate):
            return candidate

    # nested saved_model directory
    nested = os.path.join(base_path, 'saved_model')
    if os.path.isdir(nested):
        # check for model.keras inside that nested folder
        for filename in ('model.keras', 'model.h5'):
            cand = os.path.join(nested, filename)
            if os.path.isfile(cand):
                return cand
        # or a tensorflow SavedModel layout
        if os.path.exists(os.path.join(nested, 'saved_model.pb')) or os.path.exists(os.path.join(nested, 'variables')):
            return nested

    # if base_path itself looks like a savedmodel layout
    if os.path.exists(os.path.join(base_path, 'saved_model.pb')) or os.path.exists(os.path.join(base_path, 'variables')):
        return base_path

    return None


def load_model_and_classes():
    """Load and cache a Keras model and class names.

    Behavior:
    - If MODEL_PATH points to a file or directory containing 'model.keras' / 'model.h5' or SavedModel layout, load it directly.
    - Otherwise, if a checkpoint file exists, build a compatible EfficientNetB0-based model and load weights.
    - Load `class_names.json` if present.
    """
    global _CACHED_MODEL, _CACHED_CLASS_NAMES, _CACHED_TRAINING_SUMMARY

    if _CACHED_MODEL is not None and _CACHED_CLASS_NAMES is not None:
        return _CACHED_MODEL, _CACHED_CLASS_NAMES

    import tensorflow as tf

    # Normalize MODEL_PATH
    model_path = MODEL_PATH
    if os.path.isfile(model_path):
        chosen = model_path
    elif os.path.isdir(model_path):
        chosen = _find_model_file(model_path)
        # if not found try nested path (common exported location)
        if chosen is None:
            # try MODEL_PATH/saved_model/saved_model (some projects export like that)
            alt = os.path.join(model_path, 'saved_model', 'saved_model')
            if os.path.isdir(alt) or os.path.isfile(os.path.join(alt, 'model.keras')):
                chosen = _find_model_file(alt) or alt
    else:
        chosen = None

    # If we found a model file or savedmodel dir, try to load directly
    if chosen:
        try:
            _CACHED_MODEL = tf.keras.models.load_model(chosen)
        except Exception as e:
            # If load fails, continue and try checkpoint fallback
            _CACHED_MODEL = None
            print('warning: failed to load model directly from', chosen, ' — will attempt checkpoint fallback', e)

    # If no cached model (or direct load failed) try checkpoint weights
    if _CACHED_MODEL is None:
        # check for checkpoints
        ckpt_candidates = [
            os.path.join('checkpoints', 'checkpoints', 'best_model.weights.h5'),
            os.path.join('checkpoints', 'best_model.weights.h5'),
        ]
        ckpt_path = None
        for c in ckpt_candidates:
            full = os.path.join(os.path.dirname(__file__), c)
            if os.path.exists(full):
                ckpt_path = full
                break

        # If checkpoint exists, try to reconstruct the model architecture and load weights
        if ckpt_path:
            try:
                # Build EfficientNetB0 base with global pooling and classification head
                num_classes = 6
                try:
                    # if class names file exists, use that length
                    cls_file = os.path.join(os.path.dirname(__file__), CLASS_NAMES_FILE)
                    if os.path.exists(cls_file):
                        with open(cls_file, 'r', encoding='utf-8') as fh:
                            cls = json.load(fh)
                            num_classes = len(cls) or num_classes
                except Exception:
                    pass

                base = tf.keras.applications.EfficientNetB0(include_top=False, input_shape=(224, 224, 3), weights=None, pooling='avg')
                x = base.output
                x = tf.keras.layers.Dense(num_classes, activation='softmax', name='predictions')(x)
                model = tf.keras.Model(inputs=base.input, outputs=x)

                model.load_weights(ckpt_path)
                _CACHED_MODEL = model
                print('loaded model by rebuilding EfficientNetB0 and applying checkpoint weights:', ckpt_path)
            except Exception as e:
                print('failed to load weights from checkpoint:', e)

    # If model still not found, raise a helpful error
    if _CACHED_MODEL is None:
        raise FileNotFoundError(f"No model found. Searched MODEL_PATH={MODEL_PATH}; expected model.keras / SavedModel or checkpoint at backend/checkpoints/")

    # load class names
    class_file = os.path.join(os.path.dirname(__file__), CLASS_NAMES_FILE)
    if os.path.exists(class_file):
        try:
            with open(class_file, 'r', encoding='utf-8') as fh:
                _CACHED_CLASS_NAMES = json.load(fh)
        except Exception:
            _CACHED_CLASS_NAMES = None

    if _CACHED_CLASS_NAMES is None:
        _CACHED_CLASS_NAMES = [
            'Aipan_Uttarakhand',
            'Alpana_West_Bengal',
            'Aripan_Bihar',
            'Jhoti_Chita_Orissa',
            'Kolam_Tamil_Nadu',
            'Muggu_Andhra_Pradesh',
        ]

    # training_summary (optional)
    summary_file = os.path.join(os.path.dirname(__file__), 'saved_model', 'saved_model', 'training_summary.txt')
    if os.path.exists(summary_file):
        _CACHED_TRAINING_SUMMARY = _read_training_summary_file(summary_file)
    else:
        # try sibling path
        alt = os.path.join(os.path.dirname(__file__), 'saved_model', 'training_summary.txt')
        if os.path.exists(alt):
            _CACHED_TRAINING_SUMMARY = _read_training_summary_file(alt)

    return _CACHED_MODEL, _CACHED_CLASS_NAMES


def preprocess_image_pil(img: Image.Image, target_size=(224, 224)) -> np.ndarray:
    # Convert to RGB, resize, cast to float32, and keep 0-255 range (per user's requirement)
    img = img.convert('RGB')
    img = img.resize(target_size, Image.BILINEAR)
    arr = np.asarray(img, dtype=np.float32)
    # shape: (H, W, 3) — model expects batch dim
    arr = np.expand_dims(arr, axis=0)
    return arr


def imgfile_to_base64(img_file) -> str:
    img_bytes = img_file.read()
    return base64.b64encode(img_bytes).decode('ascii')


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


@app.route('/api/predict', methods=['POST'])
def predict():
    """Run the Keras model on an uploaded image and return prediction + confidence."""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'no image file provided'}), 400

        img_file = request.files['image']
        img = Image.open(img_file.stream)

        model, class_names = load_model_and_classes()

        x = preprocess_image_pil(img)
        preds = model.predict(x)
        if preds.ndim == 1:
            # if model returns single vector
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
        return jsonify({'error': str(e)}), 500


@app.route('/api/model-info', methods=['GET'])
def model_info():
    """Return information about whether the model is loaded and class names / training summary.

    This endpoint attempts to load the model (using cached model when available) and returns
    helpful metadata so the frontend or operator can verify setup.
    """
    try:
        model, class_names = load_model_and_classes()
        info = {
            'loaded': True,
            'num_classes': len(class_names),
            'class_names': class_names,
            'training_summary': _CACHED_TRAINING_SUMMARY or None
        }
        # Try to include a small model summary (layer count) without dumping the whole model
        try:
            info['num_layers'] = len(model.layers)
            info['built'] = True
        except Exception:
            info['built'] = False

        return jsonify(info)
    except Exception as e:
        return jsonify({'loaded': False, 'error': str(e)}), 500


def call_gemini_api(base64_image: str):
    # minimal server-side Gemini call expecting GEN API KEY in GEMINI_API_KEY
    if not GEMINI_API_KEY:
        return {'error': 'Gemini API key not configured'}, 400

    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    headers = {'Content-Type': 'application/json'}

    # Ask the model to return JSON of the form {"regionalType": "<label>", "confidence": 0.0-1.0}
    prompt = (
        'Classify this image into one of: Aipan_Uttarakhand, Alpana_West_Bengal, Aripan_Bihar, '
        'Jhoti_Chita_Orissa, Kolam_Tamil_Nadu, Muggu_Andhra_Pradesh. Respond with a compact JSON '
        'object with keys "regionalType" and "confidence" (0-1). Do NOT include any extra text.'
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
            'maxOutputTokens': 128,
            'topP': 0.95,
            'topK': 40,
        }
    }

    import requests
    r = requests.post(f"{url}?key={GEMINI_API_KEY}", json=payload, headers=headers, timeout=30)

    if r.status_code != 200:
        return {'error': f'Gemini request failed: {r.status_code}', 'details': r.text}, r.status_code

    data = r.json()
    try:
        candidate = data['candidates'][0]
        content = candidate.get('content', {})
        parts = content.get('parts', [])
        if not parts:
            return {'error': 'No parts in Gemini response', 'raw': data}
        text = parts[0].get('text', '')
        # attempt to extract JSON
        text = text.strip()
        # Remove markdown code fences if present
        if text.startswith('```json'):
            text = text.replace('```json', '').replace('```', '').strip()
        elif text.startswith('```'):
            text = text.replace('```', '').strip()
        parsed = json.loads(text)
        return parsed
    except Exception as e:
        print(f'Gemini parse error: {e}')
        return {'error': 'failed to parse gemini response', 'raw': data}


def call_mistral_api(base64_image: str):
    if not MISTRAL_API_KEY:
        return {'error': 'Mistral API key not configured'}, 400

    url = 'https://api.mistral.ai/v1/chat/completions'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {MISTRAL_API_KEY}'
    }

    prompt = (
        'Classify this image into one of: Aipan_Uttarakhand, Alpana_West_Bengal, Aripan_Bihar, '
        'Jhoti_Chita_Orissa, Kolam_Tamil_Nadu, Muggu_Andhra_Pradesh. Return only a compact JSON object with keys '
        '"regionalType" and "confidence" (0-1). No extra text.'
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
        'max_tokens': 128
    }

    import requests
    r = requests.post(url, json=payload, headers=headers, timeout=30)

    if r.status_code != 200:
        return {'error': f'Mistral request failed: {r.status_code}', 'details': r.text}, r.status_code

    data = r.json()
    try:
        message = data['choices'][0]['message']['content']
        text = message if isinstance(message, str) else message.get('text', '')
        parsed = json.loads(text.strip())
        return parsed
    except Exception:
        return {'error': 'failed to parse mistral response', 'raw': data}


def call_mistral_is_kolam(base64_image: str):
    """Ask Mistral whether the image contains a Kolam and return a small JSON like:
    {"isKolam": true|false, "confidence": 0..1, "reason": "short explanation"}
    """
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
        'max_tokens': 128
    }

    import requests
    r = requests.post(url, json=payload, headers=headers, timeout=30)

    if r.status_code != 200:
        return {'error': f'Mistral request failed: {r.status_code}', 'details': r.text}, r.status_code

    data = r.json()
    try:
        message = data['choices'][0]['message']['content']
        text = message if isinstance(message, str) else message.get('text', '')
        parsed = json.loads(text.strip())
        # normalize keys
        if 'isKolam' in parsed:
            parsed['isKolam'] = bool(parsed['isKolam'])
        # keep confidence as float 0..1
        try:
            parsed['confidence'] = float(parsed.get('confidence', 0.0))
        except Exception:
            parsed['confidence'] = 0.0
        return parsed
    except Exception:
        return {'error': 'failed to parse mistral response for kolam-check', 'raw': data}


def is_kolam_heuristic(img: Image.Image):
    """Light-weight heuristic: edges + symmetry to estimate kolam-likeliness.

    Returns: {score: 0..1, edge_density, symmetry, evidence}
    """
    try:
        # Normalize to a small grayscale image
        sz = (224, 224)
        g = img.convert('L').resize(sz, Image.BILINEAR)
        a = np.asarray(g).astype(np.float32)

        # Edge density via FIND_EDGES
        edges = np.asarray(g.filter(ImageFilter.FIND_EDGES)).astype(np.float32)
        edge_thresh = 24.0
        edge_map = (edges > edge_thresh).astype(np.float32)
        edge_density = float(np.mean(edge_map))

        # Horizontal symmetry: compare left vs flipped right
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

        # Scale edge density into expected range for patterns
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


@app.route('/api/combined', methods=['POST'])
def combined():
    """Full pipeline: ML prediction, Gemini + Mistral checks, then decision logic"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'no image file provided'}), 400

        img_file = request.files['image']
        # prepare base64 for APIs
        img_file.stream.seek(0)
        b64 = imgfile_to_base64(img_file)

        # model prediction
        img_file.stream.seek(0)
        img = Image.open(img_file.stream)
        model, class_names = load_model_and_classes()
        x = preprocess_image_pil(img)
        probs = model.predict(x)[0]
        top_idx = int(np.argmax(probs))
        ml_label = class_names[top_idx]
        ml_conf = float(probs[top_idx])

        # call Gemini & Mistral (best effort; errors reported but not fatal)
        gemini_res = call_gemini_api(b64)
        mistral_res = call_mistral_api(b64)

        # Normalize API outputs: both should produce {'regionalType': label, 'confidence': float, 'isKolam': bool}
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
        
        # NOT_KOLAM Detection Logic (HIGH_CONFIDENCE_THRESHOLD = 85%)
        # Both AIs agree it's NOT a Kolam
        if not g['isKolam'] and not m['isKolam']:
            avg_conf = (g['confidence'] + m['confidence']) / 2.0
            return jsonify({
                'ml': {'label': ml_label, 'confidence': ml_conf * 100.0},
                'gemini': {'regionalType': 'NOT_KOLAM', 'confidence': g['confidence'], 'isKolam': False, 'apiSource': 'Gemini'},
                'mistral': {'regionalType': 'NOT_KOLAM', 'confidence': m['confidence'], 'isKolam': False, 'apiSource': 'Mistral'},
                'final': {
                    'finalType': 'NOT_KOLAM',
                    'confidence': avg_conf,
                    'reasoning': 'Both AI systems detected that this is not a traditional Kolam/Rangoli pattern. Please upload an image containing floor art with geometric patterns, dots, lines, or traditional designs.',
                    'agreement': True,
                    'detectedFeatures': [],
                    'characteristics': None,
                    'alternatives': [],
                    'regionalInfo': None,
                    'isKolam': False,
                    'uncertain': False
                },
                'scores': {}
            })
        
        # One AI says NOT_KOLAM with high confidence (≥85%) - trust it
        if not g['isKolam'] and g['confidence'] >= 85.0:
            return jsonify({
                'ml': {'label': ml_label, 'confidence': ml_conf * 100.0},
                'gemini': {'regionalType': 'NOT_KOLAM', 'confidence': g['confidence'], 'isKolam': False, 'apiSource': 'Gemini'},
                'mistral': {'regionalType': m['label'], 'confidence': m['confidence'], 'isKolam': True, 'apiSource': 'Mistral'},
                'final': {
                    'finalType': 'NOT_KOLAM',
                    'confidence': g['confidence'],
                    'reasoning': f'Gemini AI detected this is not a traditional Kolam pattern with {g["confidence"]:.1f}% confidence. The image may not contain recognizable floor art.',
                    'agreement': False,
                    'detectedFeatures': [],
                    'characteristics': None,
                    'alternatives': [{'type': m['label'], 'probability': m['confidence'], 'reason': 'Mistral identified this, but confidence was lower'}] if m['label'] else [],
                    'regionalInfo': None,
                    'isKolam': False,
                    'uncertain': False
                },
                'scores': {}
            })
        
        if not m['isKolam'] and m['confidence'] >= 85.0:
            return jsonify({
                'ml': {'label': ml_label, 'confidence': ml_conf * 100.0},
                'gemini': {'regionalType': g['label'], 'confidence': g['confidence'], 'isKolam': True, 'apiSource': 'Gemini'},
                'mistral': {'regionalType': 'NOT_KOLAM', 'confidence': m['confidence'], 'isKolam': False, 'apiSource': 'Mistral'},
                'final': {
                    'finalType': 'NOT_KOLAM',
                    'confidence': m['confidence'],
                    'reasoning': f'Mistral AI detected this is not a traditional Kolam pattern with {m["confidence"]:.1f}% confidence. The image may not contain recognizable floor art.',
                    'agreement': False,
                    'detectedFeatures': [],
                    'characteristics': None,
                    'alternatives': [{'type': g['label'], 'probability': g['confidence'], 'reason': 'Gemini identified this, but confidence was lower'}] if g['label'] else [],
                    'regionalInfo': None,
                    'isKolam': False,
                    'uncertain': False
                },
                'scores': {}
            })

        # helper to ensure confidence is a fraction 0..1
        def to_frac(c):
            try:
                f = float(c)
            except Exception:
                return 0.0
            if f > 1.0:
                # probably percent → convert to fraction
                f = f / 100.0
            return max(0.0, min(f, 1.0))

        # Build richer objects similar to client-side expected shape
        def enrich(o, source):
            label = o.get('label')
            conf_frac = to_frac(o.get('confidence', 0.0))
            return {
                'regionalType': label,
                'confidence': conf_frac * 100.0,  # expose percent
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

        # Combine confidences with improved scoring (ml=0.5, gemini=0.25, mistral=0.25)
        scores = {}
        for i, name in enumerate(class_names):
            score = 0.0
            score += 0.5 * float(probs[i])
            if gemini_obj['regionalType'] == name:
                score += 0.25 * gemini_frac
            if mistral_obj['regionalType'] == name:
                score += 0.25 * mistral_frac
            scores[name] = score
        final_label = max(scores, key=scores.get)
        final_confidence = scores[final_label]

        # Check agreement and apply bonus
        all_agree = (gemini_obj['regionalType'] == mistral_obj['regionalType'] == ml_label)
        ai_agree = (gemini_obj['regionalType'] == mistral_obj['regionalType'])
        
        # Calculate percentage and apply bonuses
        final_conf_percent = final_confidence * 100.0
        
        # Agreement bonus: +5% if all three agree (capped at 100%)
        if all_agree and final_conf_percent < 100.0:
            final_conf_percent = min(100.0, final_conf_percent + 5.0)
            reasoning = f'✓ ML model and both AI systems agree: {final_label}. Combined confidence with agreement bonus: {final_conf_percent:.1f}%'
        elif ai_agree:
            reasoning = f'✓ Both AI systems agree on {final_label}. Combined confidence: {final_conf_percent:.1f}%'
        else:
            reasoning = f'⚠ Systems disagree. Combined weighted score favors {final_label} with {final_conf_percent:.1f}% confidence.'
        
        # Confidence thresholds and uncertainty handling
        # Very High: ≥85%, High: ≥75%, Moderate: ≥70%, Low: <70%
        uncertain = final_conf_percent < 70.0
        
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
            'uncertain': uncertain
        }

        return jsonify({
            'ml': {'label': ml_label, 'confidence': ml_conf * 100.0},
            'gemini': gemini_obj,
            'mistral': mistral_obj,
            'final': final_obj,
            'scores': {k: v for k, v in scores.items()}
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/check-kolam', methods=['POST'])
def check_kolam():
    """Minimal endpoint: use Mistral only to check whether an uploaded image is a Kolam.

    Returns JSON: {'isKolam': bool, 'confidence': float (0-100), 'reason': str}
    """
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'no image file provided'}), 400

        img_file = request.files['image']
        img_file.stream.seek(0)
        b64 = imgfile_to_base64(img_file)

        # Compute a quick CV heuristic first (edge density + symmetry)
        img_file.stream.seek(0)
        img = Image.open(img_file.stream)
        heuristic = is_kolam_heuristic(img)

        # If heuristic is very confident, short-circuit and return without LLM cost
        if heuristic.get('score', 0.0) >= 0.75:
            conf = heuristic['score'] * 100.0
            return jsonify({'isKolam': True, 'confidence': conf, 'reason': f"CV heuristic: {heuristic.get('evidence')}", 'heuristic': heuristic})

        # otherwise call Mistral and combine results
        res = call_mistral_is_kolam(b64)
        # If the helper returned an (err, status) tuple, pass it through
        if isinstance(res, tuple):
            return jsonify(res[0]), res[1]

        # Normalize output
        if isinstance(res, tuple):
            return jsonify(res[0]), res[1]

        if not isinstance(res, dict) or 'isKolam' not in res:
            return jsonify({'error': 'unexpected mistral response', 'raw': res}), 500

        # coerce confidence to fraction 0..1
        conf = res.get('confidence', 0.0)
        try:
            conf = float(conf)
        except Exception:
            conf = 0.0
        if conf > 1.0:
            # If model returned percentage already, clamp
            conf = max(0.0, min(conf, 100.0))
        else:
            conf = max(0.0, min(conf, 1.0)) * 100.0
        # Combine heuristic and mistral: weight 0.4 heuristic, 0.6 mistral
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
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=int(os.environ.get('PORT', 5002)), debug=True)
