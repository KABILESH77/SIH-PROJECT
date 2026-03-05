# Aripan Kolam — Generator

This repository implements a modular Aripan / Kolam pattern generator with a Flask API and a minimal HTML client.

How to try locally (Windows PowerShell):

1. Create a virtual environment and activate it:

```powershell
python -m venv .venv
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

2. Run the Flask server:

```powershell
python app.py
```

3. Open http://127.0.0.1:5000/ in your browser.

4. Quickly run a local generator sample (no server required):

```powershell
python sample_request.py
```

5. Run tests:

```powershell
pytest -q
```

Design notes

- Core generator logic lives in `generator.py` and is reusable by any frontend.
- Flask app (`app.py`) provides `/contours_math_json` that returns JSON with `polylines` and `meta`.
- `templates/index.html` is a tiny UI showing a preview and parameter controls.

Next steps

- Add more presets (Bihar/Mithila regional styles), SVG export, and additional pattern controls.
