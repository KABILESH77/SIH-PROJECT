<!-- Copilot / AI agent instructions for the Aripan_Gen repo -->

# Aripan_Gen — Copilot instructions (concise)

Overview

- Purpose: programmatically generate traditional Aripan / Kolam motifs and expose them via a small Flask API + a minimal web UI.
- Key components:
  - `generator.py` — core math: lattice, Laplacian eigenmodes, Poisson potential, contour extraction, deterministic kolam path generator (`generate_kolam_polylines`).
  - `app.py` — Flask API that serves `/contours_math_json` and the UI at `/`.
  - `templates/index.html` — minimal client UI (mode/preset controls) that renders polylines as SVG.
  - `sample_request.py` — helper script invoking generator directly (no server).
  - `tests/` — pytest tests exercising generator and presets.

Quick dev workflows (commands)

- Create & activate venv (Windows PowerShell):
  ```powershell
  python -m venv .venv
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
  .\.venv\Scripts\Activate.ps1
  python -m pip install -r requirements.txt
  ```
- Run server (local):
  ```powershell
  python app.py
  # open http://127.0.0.1:5000
  ```
- Run unit tests:
  ```powershell
  pytest -q
  ```
- Quick sample without server:
  ```powershell
  python sample_request.py
  ```

Project-specific conventions & patterns

- Deterministic presets: presets in `generator.py` (PRESETS) intentionally set `jitter: False` to produce repeatable motifs. Avoid introducing randomness unless a `jitter` or `seed` parameter is explicitly added.
- Generation modes: `mode=kolam` (rule-based, uses `generate_kolam_polylines`) and `mode=contours` (math-field → contour extraction via `get_math_rich_field` + `extract_contours`). See `app.py` for selection logic.
- JSON contract: API returns `{ polylines: [ [[x,y],...], ... ], meta: { ... } }`. Frontends expect pixel coordinates centered on the configured `canvas`.
- Presets are canonical: edit `PRESETS` in `generator.py` to adjust Bihar/Mithila motif parameters; preserve `jitter` and symmetry settings to keep designs authentic.

Files to inspect when changing behavior

- `generator.py`: primary area for math changes (e.g., Laplacian eigenmodes, Poisson source patterns, complex warp). Key functions: `get_math_rich_field`, `laplacian_eigendecomp`, `generate_kolam_polylines`.
- `app.py`: API parameter parsing and mode routing. Add new query params here and ensure they are echoed into `meta` for client diagnostics.
- `templates/index.html`: client-side request composition & SVG rendering — update when adding parameters.
- `tests/`: add deterministic tests when changing presets or generator logic.

Integration & external dependencies

- Uses `numpy`, `scipy`, `scikit-image`, `flask` and `pytest`. Contour extraction uses `skimage.measure.find_contours` and smoothing uses `scipy.ndimage.gaussian_filter`.

Agent guidance (practical steps)

1. Read `generator.py` first. Understand `PRESETS`, `get_math_rich_field` and `generate_kolam_polylines` — these control most visual behavior.
2. When adding/adjusting a preset: update `PRESETS` and add a pytest case asserting deterministic outputs (use `np.allclose` on fields or polylines).
3. When adding a query param: add parsing and default in `app.py`, forward to `generator.py`, and expose it in `templates/index.html`.
4. Prefer changing math in `generator.py` (core) rather than `app.py` (API glue).

Notes & gotchas

- Keep RNG explicit: if randomness is required, add a `seed` parameter and create a local `np.random.RandomState(seed)` to keep tests reproducible.
- When touching eigen computations, maintain the small-n dense path (`np.linalg.eigh`) vs sparse path (`eigsh`) to avoid performance regressions.
- Coordinate conventions: generator returns pixel coordinates; the UI rescales to fit the SVG canvas. If you change mapping, update both sides.

If anything above is incomplete, tell me which parts you want expanded (more presets, weaving rules, canonical dot grids), and I will update this guidance.
