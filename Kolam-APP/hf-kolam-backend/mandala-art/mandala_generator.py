"""
Mandala Generator
- Rose curves (r = a * cos(k*theta) or sin)
- Epitrochoid / Spirograph (epitrochoid/hypotrochoid variants)
- Gielis Superformula

Usage (examples):
python mandala_generator.py --type rose --a 1 --k 7 --repeats 12 --outfile rose12.png
python mandala_generator.py --type epitrochoid --R 5 --r 3 --d 5 --repeats 18 --outfile spiro18.png
python mandala_generator.py --type superformula --m 6 --n1 0.3 --n2 1.7 --n3 1.7 --repeats 12 --outfile super12.png

"""

import argparse
import math
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap


def rose_curve(a, k, theta, use_sin=False):
    """Return (x,y) points for a rose curve r(θ) = a * cos(kθ) or a * sin(kθ)

    a: amplitude
    k: petal multiplier
    theta: array of angles
    use_sin: if True use sin(kθ) instead of cos(kθ)
    """
    if use_sin:
        r = a * np.sin(k * theta)
    else:
        r = a * np.cos(k * theta)
    x = r * np.cos(theta)
    y = r * np.sin(theta)
    return np.vstack([x, y]).T


def epitrochoid(R, r, d, t):
    # x = (R + r) cos t - d cos((R + r)/r * t)
    # y = (R + r) sin t - d sin((R + r)/r * t)
    x = (R + r) * np.cos(t) - d * np.cos(((R + r) / r) * t)
    y = (R + r) * np.sin(t) - d * np.sin(((R + r) / r) * t)
    return np.vstack([x, y]).T


def hypotrochoid(R, r, d, t):
    # hypotrochoid: x = (R - r) cos t + d cos((R - r)/r * t)
    # y = (R - r) sin t - d sin((R - r)/r * t)
    x = (R - r) * np.cos(t) + d * np.cos(((R - r) / r) * t)
    y = (R - r) * np.sin(t) - d * np.sin(((R - r) / r) * t)
    return np.vstack([x, y]).T


def superformula(theta, a=1.0, b=1.0, m=6.0, n1=1.0, n2=1.0, n3=1.0):
    # r(θ) = [|1/a cos(mθ/4)|^n2 + |1/b sin(mθ/4)|^n3]^(-1/n1)
    # See Gielis' superformula
    m4 = m * theta / 4.0
    term1 = np.abs(np.cos(m4) / a) ** n2
    term2 = np.abs(np.sin(m4) / b) ** n3
    r = (term1 + term2) ** (-1.0 / n1)
    x = r * np.cos(theta)
    y = r * np.sin(theta)
    return np.vstack([x, y]).T


def rotate_points(points, angle_rad):
    c, s = np.cos(angle_rad), np.sin(angle_rad)
    R = np.array([[c, -s], [s, c]])
    rotated = points.dot(R.T)
    return rotated


def rotate_and_repeat(base_points, repeats=12, scale=1.0, center=(0, 0), angles=None):
    """Create repeated rotated copies of base_points around center, optionally scaled."""
    if angles is None:
        angles = np.linspace(0, 2 * math.pi, repeats, endpoint=False)
    result = []
    for angle in angles:
        pts = base_points * scale
        rotated = rotate_points(pts, angle)
        result.append(rotated + np.array(center))
    return result


def plot_mandala(layers, title="Mandala", figsize=(8, 8), bgcolor="#0f0520", savefile=None, show=True):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_facecolor(bgcolor)
    ax.set_aspect('equal')
    ax.axis('off')

    for layer in layers:
        points = layer['points']
        color = layer.get('color', '#ffffff')
        linewidth = layer.get('linewidth', 1.2)
        alpha = layer.get('alpha', 1.0)
        # For points that are arrays list of copies
        if isinstance(points, list):
            for pts in points:
                ax.plot(pts[:, 0], pts[:, 1], color=color, linewidth=linewidth, alpha=alpha)
        else:
            ax.plot(points[:, 0], points[:, 1], color=color, linewidth=linewidth, alpha=alpha)

    ax.set_title(title, color='white', fontsize=14)
    plt.tight_layout()
    if savefile:
        plt.savefig(savefile, dpi=300, bbox_inches='tight', facecolor=bgcolor)
        print(f"Saved to {savefile}")
    if show:
        plt.show()
    plt.close(fig)


# Utility: create color palettes (colormap sampling with phase shifts)
def palette_cycle(n, cmap_name='twilight_shifted', start_phase=0.0):
    cmap = plt.get_cmap(cmap_name)
    return [cmap((i / n + start_phase) % 1.0) for i in range(n)]


def example_rose(a=1.0, k=5, repeats=12, use_sin=False, scale=1.0, rotate_offset=0.0):
    theta = np.linspace(0, 2 * math.pi, 4000)
    base = rose_curve(a, k, theta, use_sin=use_sin)
    angles = np.linspace(rotate_offset, 2 * math.pi + rotate_offset, repeats, endpoint=False)
    copies = rotate_and_repeat(base, repeats=repeats, scale=scale, angles=angles)
    layers = []
    cols = palette_cycle(len(copies), cmap_name='twilight_shifted')
    for i, pts in enumerate(copies):
        layers.append({'points': pts, 'color': cols[i], 'linewidth': 1.25, 'alpha': 0.95})
    return layers


def example_spiro(R=5.0, r=3.0, d=5.0, repeats=12, scale=1.0):
    t = np.linspace(0, 2 * np.pi * 20, 40000)
    base = epitrochoid(R, r, d, t)
    copies = rotate_and_repeat(base, repeats=repeats, scale=scale)
    layers = []
    cols = palette_cycle(len(copies), cmap_name='twilight_shifted')
    for i, pts in enumerate(copies):
        layers.append({'points': pts, 'color': cols[i], 'linewidth': 0.9, 'alpha': 0.95})
    # Add base colored outlines
    return layers


def example_super(m=6.0, n1=0.3, n2=1.7, n3=1.7, repeats=12, scale=1.0, a=1.0, b=1.0):
    theta = np.linspace(0, 2 * np.pi, 4000)
    base = superformula(theta, a=a, b=b, m=m, n1=n1, n2=n2, n3=n3)
    copies = rotate_and_repeat(base, repeats=repeats, scale=scale)
    layers = []
    cols = palette_cycle(len(copies), cmap_name='magma')
    for i, pts in enumerate(copies):
        layers.append({'points': pts, 'color': cols[i], 'linewidth': 1.1, 'alpha': 0.95})
    return layers


def create_complex_mandala(output="mandala.png"):
    # Compose a paletted multi-layer mandala using different shapes
    layers = []

    # Outer superformula
    layers += example_super(m=12.0, n1=0.2, n2=1.0, n3=1.5, repeats=20, scale=2.2)

    # Mid spiro
    layers += example_spiro(R=8.0, r=3.2, d=2.9, repeats=18, scale=0.75)

    # Inner rose
    layers += example_rose(a=1.6, k=8, repeats=12, use_sin=True, scale=0.5)

    plot_mandala(layers, title="Complex Mandala", figsize=(10, 10), savefile=output)


def parse_args_and_run():
    parser = argparse.ArgumentParser(description="Mandala generator: Rose, Spirograph (Epitrochoid), Superformula")
    parser.add_argument('--type', choices=['rose', 'spiro', 'hypo', 'super', 'example'], default='example')
    parser.add_argument('--repeats', type=int, default=12)
    parser.add_argument('--outfile', type=str, default=None)

    # Rose parameters
    parser.add_argument('--a', type=float, default=1.0)
    parser.add_argument('--k', type=float, default=7.0)
    parser.add_argument('--use_sin', action='store_true')

    # Spiro: epitrochoid/hypotrochoid
    parser.add_argument('--R', type=float, default=5.0)
    parser.add_argument('--r', type=float, default=3.0)
    parser.add_argument('--d', type=float, default=5.0)

    # Superformula
    parser.add_argument('--m', type=float, default=6.0)
    parser.add_argument('--n1', type=float, default=0.3)
    parser.add_argument('--n2', type=float, default=1.7)
    parser.add_argument('--n3', type=float, default=1.7)

    # Visual options
    parser.add_argument('--bg', type=str, default="#0f0520")
    parser.add_argument('--dpi', type=int, default=300)

    args = parser.parse_args()

    if args.type == 'rose':
        layers = example_rose(a=args.a, k=args.k, repeats=args.repeats, use_sin=args.use_sin)
        plot_mandala(layers, title=f"Rose curve a={args.a}, k={args.k}", bgcolor=args.bg, savefile=args.outfile, show=True)

    elif args.type == 'spiro':
        layers = example_spiro(R=args.R, r=args.r, d=args.d, repeats=args.repeats)
        plot_mandala(layers, title=f"Epitrochoid R={args.R}, r={args.r}, d={args.d}", bgcolor=args.bg, savefile=args.outfile, show=True)

    elif args.type == 'hypo':
        t = np.linspace(0, 2 * np.pi * 20, 40000)
        base = hypotrochoid(args.R, args.r, args.d, t)
        copies = rotate_and_repeat(base, repeats=args.repeats)
        layers = []
        cols = palette_cycle(len(copies), cmap_name='viridis')
        for i, pts in enumerate(copies):
            layers.append({'points': pts, 'color': cols[i], 'linewidth': 0.9, 'alpha': 0.95})
        plot_mandala(layers, title=f"Hypotrochoid R={args.R}, r={args.r}, d={args.d}", bgcolor=args.bg, savefile=args.outfile, show=True)

    elif args.type == 'super':
        layers = example_super(m=args.m, n1=args.n1, n2=args.n2, n3=args.n3, repeats=args.repeats)
        plot_mandala(layers, title=f"Superformula m={args.m}, n1={args.n1}, n2={args.n2}, n3={args.n3}", bgcolor=args.bg, savefile=args.outfile, show=True)

    else:
        output = args.outfile or "complex_mandala.png"
        create_complex_mandala(output=output)


if __name__ == '__main__':
    parse_args_and_run()
