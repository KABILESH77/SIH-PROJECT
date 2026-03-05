# Mandala Generator (Rose, Spirograph, Superformula)

This repository ships with a `mandala_generator.py` that can generate intricate mandala designs using mathematical curves:

- Rose curves: r(θ) = a * cos(kθ) or a * sin(kθ)
- Epitrochoid / Hypotrochoid (Spirograph style)
- Gielis' Superformula

Features:
- Rotate and repeat the base curve to enforce N-fold radial symmetry
- Multiple layers and color palettes
- CLI with presets and example compositions

Requirements
- Python 3.8+
- numpy, matplotlib

Quickstart
```bash
# Install deps (recommended inside a venv)
pip install -r requirements.txt

# Generate a rose mandala
python mandala_generator.py --type rose --a 1.6 --k 8 --repeats 12 --outfile rose_12.png

# Generate a spiro mandala
python mandala_generator.py --type spiro --R 5 --r 3 --d 5 --repeats 16 --outfile spiro_16.png

# Generate a superformula mandala
python mandala_generator.py --type super --m 9 --n1 0.2 --n2 1.2 --n3 1.7 --repeats 20 --outfile super_20.png

# Use the 'example' preset (a complex multi-layer mandala)
python mandala_generator.py --type example --outfile complex_mandala.png
```

Customization
- Tweak the mathematical curve parameters for different shapes and complexity
- Tweak `repeats` for N-fold radial symmetry
- Add more `layers` in `create_complex_mandala` to design custom multi-layered mandalas

License
MIT
