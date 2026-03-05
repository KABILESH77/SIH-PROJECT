import os
os.environ['MPLBACKEND'] = 'Agg'

from flask import Flask, render_template, request, url_for, Response, jsonify
import uuid
import pathlib
import json
import time

# Import generator after forcing Agg backend
from chowkpurana_generator import ChowkpuranaGenerator, ColorSchemes, LSystem


app = Flask(__name__, static_folder='static', template_folder='templates')

GENERATED_DIR = pathlib.Path(app.static_folder) / 'generated'
GENERATED_DIR.mkdir(parents=True, exist_ok=True)

color_schemes = list(ColorSchemes.PALETTES.keys())
l_system_presets = list(LSystem.PRESETS.keys())
dot_grids = ['fibonacci', 'square', 'triangular', 'circular']
central_patterns = ['rose', 'maurer', 'epicycloid', 'spirograph', 'lissajous', 'superellipse']


@app.route('/')
def index():
    return render_template('index.html',
                           color_schemes=color_schemes,
                           l_system_presets=l_system_presets,
                           dot_grids=dot_grids,
                           central_patterns=central_patterns)


def _int(val, default):
    try:
        return int(val)
    except Exception:
        return default


@app.route('/generate', methods=['POST'])
def generate():
    form = request.form
    config = {
        'size': _int(form.get('size', 12), 12),
        'symmetry': _int(form.get('symmetry', 8), 8),
        'layers': _int(form.get('layers', 5), 5),
        'color_scheme': form.get('color_scheme', 'traditional'),
        'dot_grid_type': form.get('dot_grid_type', 'fibonacci'),
        'dot_count': _int(form.get('dot_count', 150), 150),
        'central_pattern': form.get('central_pattern', 'rose'),
        'central_petals': _int(form.get('central_petals', 8), 8),
        'l_system_pattern': form.get('l_system_pattern', 'vine'),
        'l_system_iterations': _int(form.get('l_system_iterations', 4), 4),
        'border_pattern': form.get('border_pattern', 'kolam_square'),
        'border_iterations': _int(form.get('border_iterations', 3), 3),
        'include_diyas': form.get('include_diyas') == 'on',
        'include_swastika': form.get('include_swastika') == 'on',
        'seed': (None if form.get('seed', '').strip() == '' else _int(form.get('seed'), None))
    }

    # Additional options from form
    dpi = _int(form.get('dpi', 300), 300)
    output_name = form.get('output_name', '').strip()
    if not output_name:
        uid = uuid.uuid4().hex
        png_name = f"{uid}.png"
        svg_name = f"{uid}.svg"
    else:
        base = pathlib.Path(output_name).stem
        png_name = f"{base}.png"
        svg_name = f"{base}.svg"

    preview = form.get('preview') == 'on'

    png_path = GENERATED_DIR / png_name
    svg_path = GENERATED_DIR / svg_name

    generator = ChowkpuranaGenerator(config)
    generator.generate_and_save(str(png_path), str(svg_path), dpi=dpi, preview=preview)

    png_url = url_for('static', filename=f'generated/{png_name}')
    svg_url = url_for('static', filename=f'generated/{svg_name}')

    return render_template('result.html', png_url=png_url, svg_url=svg_url, config=config)


@app.route('/generate_stream', methods=['GET', 'POST'])
def generate_stream():
    """Stream drawing steps as Server-Sent Events"""
    # Support both GET (URL params) and POST (form data)
    if request.method == 'POST':
        form = request.form
    else:
        form = request.args
    
    config = {
        'size': _int(form.get('size', 12), 12),
        'symmetry': _int(form.get('symmetry', 8), 8),
        'layers': _int(form.get('layers', 5), 5),
        'color_scheme': form.get('color_scheme', 'traditional'),
        'dot_grid_type': form.get('dot_grid_type', 'fibonacci'),
        'dot_count': _int(form.get('dot_count', 150), 150),
        'central_pattern': form.get('central_pattern', 'rose'),
        'central_petals': _int(form.get('central_petals', 8), 8),
        'l_system_pattern': form.get('l_system_pattern', 'vine'),
        'l_system_iterations': _int(form.get('l_system_iterations', 4), 4),
        'border_pattern': form.get('border_pattern', 'kolam_square'),
        'border_iterations': _int(form.get('border_iterations', 3), 3),
        'include_diyas': form.get('include_diyas') == 'on',
        'include_swastika': form.get('include_swastika') == 'on',
        'seed': (None if form.get('seed', '').strip() == '' else _int(form.get('seed'), None))
    }
    
    def generate():
        generator = ChowkpuranaGenerator(config)
        # Don't delay in backend - let frontend control timing
        step_delay = 0.0
        
        try:
            for step in generator.generate_steps(step_delay=step_delay):
                yield f"data: {json.dumps(step)}\n\n"
        except Exception as e:
            import traceback
            traceback.print_exc()
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    return Response(generate(), mimetype='text/event-stream',
                   headers={'Cache-Control': 'no-cache',
                           'X-Accel-Buffering': 'no'})


if __name__ == '__main__':
    # Run in debug mode for local development
    app.run(host='127.0.0.1', port=5000, debug=True)
