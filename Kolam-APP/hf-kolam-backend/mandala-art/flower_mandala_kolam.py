import tkinter as tk
import math
import time
import random


"""
flower_mandala_kolam.py

Realtime step-by-step drawing of a 10-petal flower kolam (mandala).

This script implements the pipeline described by the user:
- N-fold radial symmetry (N=10)
- Central concentric sinusoidal rings with radial strokes
- Superellipse-based petal (parametric) with alpha shaping
- Scalloped petal border via offset by normals
- Tight Archimedean spirals between petals
- Outer sinusoidally-modulated lace ring and small diya dots

Run with: `python flower_mandala_kolam.py`
Requires only the Python standard library (tkinter).
"""


WIDTH, HEIGHT = 1000, 1000
CX, CY = WIDTH // 2, HEIGHT // 2
SCALE = 100.0  # pixels per unit (will be adjusted at runtime to fit screen)

N = 10  # number of petals

# Animation tuning: smaller = faster. Use batching for heavy shapes.
DRAW_DELAY = 0.0006  # base delay between small segment draws
UPDATE_EVERY = 8  # update canvas every N segments when fast-drawing


def rotate(x, y, theta):
    c = math.cos(theta)
    s = math.sin(theta)
    xr = c * x - s * y
    yr = s * x + c * y
    return xr, yr


def to_screen(x, y):
    # convert math coordinates (y up) to screen coords (y down)
    sx = CX + x * SCALE
    sy = CY - y * SCALE
    return sx, sy


def sample_parametric_petal(a=1.0, b=1.4, alpha_factor=2.5, t_steps=420):
    """Generate base petal points and derivatives for normal computation."""
    pts = []
    for i in range(t_steps + 1):
        t = 2 * math.pi * i / t_steps
        alpha = alpha_factor * t
        x = a * math.cos(alpha)
        y = b * math.sin(alpha)
        # analytical derivatives
        dx = -a * math.sin(alpha) * alpha_factor
        dy = b * math.cos(alpha) * alpha_factor
        pts.append((x, y, dx, dy, t))
    return pts


def scalloped_offset_points(base_pts, d=0.03, m=30):
    """Compute scalloped offset of a closed boundary defined by base_pts.

    base_pts: list of (x,y,dx,dy,t)
    Returns list of (x_s, y_s)
    """
    out = []
    for x, y, dx, dy, t in base_pts:
        # normal (−y', x') normalized
        norm = math.hypot(dx, dy)
        if norm == 0:
            nx, ny = 0, 0
        else:
            nx = -dy / norm
            ny = dx / norm
        bump = d * (1.0 + math.sin(m * t))
        xs = x + bump * nx
        ys = y + bump * ny
        out.append((xs, ys))
    return out


def draw_polyline(canvas, points, color="#ffffff", width=1.5, delay=DRAW_DELAY):
    """Draw connected segments step-by-step for a list of (x,y)."""
    if len(points) < 2:
        return
    px, py = to_screen(*points[0])
    count = 0
    for p in points[1:]:
        sx, sy = to_screen(*p)
        canvas.create_line(px, py, sx, sy, fill=color, width=width, capstyle=tk.ROUND, smooth=True)
        count += 1
        # batch updates for speed
        if delay <= 0 or count % UPDATE_EVERY != 0:
            px, py = sx, sy
            continue
        canvas.update()
        time.sleep(delay)
        px, py = sx, sy
    # final update
    canvas.update()


def draw_concentric_sinusoidal(canvas, rings, samples=720, color="#ffd680", radial_strokes=16):
    """Draw several concentric rings with sinusoidal perturbation and radial strokes."""
    for r0, A, k in rings:
        pts = []
        for i in range(samples + 1):
            theta = 2 * math.pi * i / samples
            r = r0 + A * math.sin(k * theta)
            x = r * math.cos(theta)
            y = r * math.sin(theta)
            pts.append((x, y))
        # draw ring quickly (less per-segment delay)
        draw_polyline(canvas, pts, color=color, width=2.0, delay=DRAW_DELAY * 0.2)

    # radial decorative strokes
    for j in range(radial_strokes):
        theta = 2 * math.pi * j / radial_strokes
        # inner radius small, outer radius from furthest ring
        inner = rings[0][0] * 0.6
        outer = rings[-1][0] * 0.95
        # make the stroke wavy
        steps = 60
        px, py = to_screen(inner * math.cos(theta), inner * math.sin(theta))
        for s in range(1, steps + 1):
            tt = s / steps
            r = inner + (outer - inner) * tt + 0.12 * math.sin(8 * (tt * math.pi) + j)
            x = r * math.cos(theta)
            y = r * math.sin(theta)
            sx, sy = to_screen(x, y)
            canvas.create_line(px, py, sx, sy, fill="#fff2d1", width=1.1, smooth=True)
            # update occasionally to keep it fast but still animated
            if s % 6 == 0:
                canvas.update()
                time.sleep(DRAW_DELAY * 0.18)
            px, py = sx, sy


def draw_spiral(canvas, a=0.01, b=0.025, rotations=2.5, samples=320, color="#ffffff"):
    pts = []
    theta_max = 2 * math.pi * rotations
    for i in range(samples + 1):
        theta = theta_max * i / samples
        r = a + b * theta
        x = r * math.cos(theta)
        y = r * math.sin(theta)
        pts.append((x, y))
    draw_polyline(canvas, pts, color=color, width=1.1, delay=DRAW_DELAY * 0.18)


def draw_outer_lace_ring(canvas, R0=5.0, A=0.2, m=60, samples=1200, color="#ffffff"):
    pts = []
    for i in range(samples + 1):
        theta = 2 * math.pi * i / samples
        r = R0 + A * math.sin(m * theta)
        x = r * math.cos(theta)
        y = r * math.sin(theta)
        pts.append((x, y))
    # draw multiple layered lace strokes for richness
    for w, dmul, shade in [(1.0, 0.22, 0.0), (1.6, 0.12, -10), (0.8, 0.06, 8)]:
        draw_polyline(canvas, pts, color=color, width=w, delay=DRAW_DELAY * dmul)


def draw_middle_ring_designs(canvas, R_inner=3.2, R_outer=4.6, count=80):
    """Fill the annulus between R_inner and R_outer with repeating decorative motifs.

    Adds a bead/dot chain, alternating diamond and loop motifs, connecting arcs,
    a scalloped inner border and tiny inward spirals — with subtle jitter to look hand-drawn.
    """
    random.seed(0)  # deterministic jitter for repeatability
    # visual params
    r_mid = 0.5 * (R_inner + R_outer)
    dot_color = "#fff8e6"
    petal_fill = "#ffd89c"
    petal_edge = "#f2b25a"
    arc_color = "#f7e7c6"
    spiral_color = "#ffffff"

    # 1) bead/dot chain along r_mid (denser, hand-drawn jitter)
    for i in range(count):
        theta = 2 * math.pi * i / count + (random.random() - 0.5) * 0.006
        jitter = 0.025 * math.sin(i * 1.9) + (random.random() - 0.5) * 0.01
        r = r_mid + jitter
        x = r * math.cos(theta)
        y = r * math.sin(theta)
        sx, sy = to_screen(x, y)
        # variable dot size slightly for a human touch
        ds = 2.8 + (random.random() - 0.5) * 1.6
        canvas.create_oval(sx - ds, sy - ds, sx + ds, sy + ds, fill=dot_color, outline="")
    canvas.update()

    # helper: small rotated diamond (rhombus) centered at (cx,cy) rotated by ang
    def draw_diamond(cx, cy, ang, size=0.14, fill="#ffd89c", edge="#f2b25a"):
        # points in local coords
        s = size
        pts = [
            (0, s * 1.1),
            (s * 0.6, 0),
            (0, -s * 1.1),
            (-s * 0.6, 0)
        ]
        world = []
        for px, py in pts:
            rx, ry = rotate(px, py, ang)
            world.append((cx + rx, cy + ry))
        screen = []
        for x, y in world:
            sx, sy = to_screen(x, y)
            screen.extend((sx, sy))
        canvas.create_polygon(*screen, fill=fill, outline="", smooth=True)
        draw_polyline(canvas, world + [world[0]], color=edge, width=0.9, delay=0)

    # helper: small outward loop (semi-oval) around angle ang
    def draw_loop(center_r, ang, size=0.25, color="#f7e7c6"):
        pts = []
        # sample a little outward-facing loop
        for t in range(9):
            tt = t / 8
            a = ang - 0.25 + 0.5 * tt
            r = center_r + size * math.sin(math.pi * tt) * (0.7 + 0.2 * random.random())
            x = r * math.cos(a)
            y = r * math.sin(a)
            pts.append((x, y))
        draw_polyline(canvas, pts, color=color, width=1.0, delay=0)

    # 2) alternating diamonds and loops
    for i in range(count):
        theta = 2 * math.pi * i / count
        # slight angular jitter
        theta += (random.random() - 0.5) * 0.02
        base_r = r_mid + 0.28 * math.sin(i * 2.1) + (random.random() - 0.5) * 0.03
        cx = base_r * math.cos(theta)
        cy = base_r * math.sin(theta)
        if i % 2 == 0:
            # diamond sized relative to ring gap
            draw_diamond(cx, cy, theta, size=0.12 + (random.random() - 0.5) * 0.03, fill=petal_fill, edge=petal_edge)
        else:
            draw_loop(base_r + 0.06 * (random.random() - 0.5), theta, size=0.18 + (random.random() - 0.5) * 0.04, color=arc_color)
    canvas.update()

    # 3) inner scalloped border (sinusoidal) for lace effect, hand-drawn jitter
    scallop_pts = []
    samples = max(180, count * 3)
    scall_m = int(count * 0.9)
    for i in range(samples + 1):
        th = 2 * math.pi * i / samples
        r = R_inner + 0.14 + 0.06 * math.sin(scall_m * th + (random.random() - 0.5) * 0.6)
        # tiny jitter on r to simulate pen wobble
        r += (random.random() - 0.5) * 0.01
        x = r * math.cos(th)
        y = r * math.sin(th)
        scallop_pts.append((x, y))
    draw_polyline(canvas, scallop_pts, color="#fff6df", width=1.1, delay=DRAW_DELAY * 0.02)
    canvas.update()

    # 4) small connecting bead-chains/arcs between motifs (fast, no delay)
    for i in range(0, count, 2):
        a1 = 2 * math.pi * i / count
        a2 = 2 * math.pi * (i + 2) / count
        arc_pts = []
        for s in range(5):
            tt = s / 4
            ang = a1 * (1 - tt) + a2 * tt
            r = r_mid + 0.36 + 0.08 * math.sin(i * 1.3 + tt * 5)
            x = r * math.cos(ang)
            y = r * math.sin(ang)
            arc_pts.append((x, y))
        draw_polyline(canvas, arc_pts, color="#fff6df", width=0.9, delay=0)
    canvas.update()

    # 5) tiny inward spirals for texture (sparse)
    spiral_count = max(10, count // 9)
    for i in range(spiral_count):
        theta = 2 * math.pi * i / spiral_count + (random.random() - 0.5) * 0.3
        center_r = R_inner + 0.28 + (random.random() - 0.5) * 0.08
        pts = []
        for s in range(28):
            th = 0.0 + 1.0 * s / 28
            r = 0.02 + 0.03 * (1 - s / 28)
            x = (center_r + r * math.cos(3.1 * th)) * math.cos(theta + 0.12 * th)
            y = (center_r + r * math.cos(3.1 * th)) * math.sin(theta + 0.12 * th)
            pts.append((x, y))
        draw_polyline(canvas, pts, color=spiral_color, width=0.9, delay=0)
    canvas.update()


def draw_center_flower(canvas, petals=10, inner_r=0.12, outer_r=0.78, samples=36):
    """Draw a layered decorative flower at the center of the mandala.

    - petals: number of radial petals
    - inner_r / outer_r: radii in mandala units
    - samples: number of points per petal curve
    """
    # Colors for a warm pink/gold center
    petal_inner = "#ffe7f2"
    petal_mid = "#ff7fb3"
    petal_outer = "#d83b82"
    stamen_color = "#fff2b2"

    # Draw layered petal rings to simulate depth
    layers = 5
    for layer in range(layers):
        t_layer = layer / max(1, layers - 1)
        a = inner_r * (1 - 0.12 * t_layer) + outer_r * (0.12 * t_layer)
        b = outer_r * (0.9 - 0.28 * t_layer)
        color = petal_inner if layer == 0 else (petal_mid if layer < layers - 1 else petal_outer)
        width = 1.0 + (layers - layer) * 0.6

        # build combined polygon for all petals in this layer
        all_pts = []
        for k in range(petals):
            base_ang = 2 * math.pi * k / petals
            span = math.pi * 0.9 / petals
            # sample half petal then mirror
            pet_pts = []
            for i in range(samples + 1):
                s = i / samples
                # local param t in [-span, +span]
                t = (s * 2 - 1) * span
                # radial shaping: peak at center (s=0.5)
                sshape = math.sin(math.pi * s) ** 1.8
                r = a + (b - a) * sshape
                ang = base_ang + t
                x = r * math.cos(ang)
                y = r * math.sin(ang)
                pet_pts.append((x, y))
            # close the petal by mirroring
            for i in range(samples, -1, -1):
                s = i / samples
                t = (s * 2 - 1) * span
                sshape = math.sin(math.pi * s) ** 1.8
                r = a + (b - a) * sshape
                ang = base_ang - t
                x = r * math.cos(ang)
                y = r * math.sin(ang)
                pet_pts.append((x, y))

            # optionally jitter/rotate slightly per layer for richness
            jitter = 0.02 * math.sin(k * 3.2 + layer)
            for x, y in pet_pts:
                all_pts.append((x * (1 - 0.02 * t_layer) + jitter, y * (1 - 0.02 * t_layer) + jitter))

        # draw polygon fill for this layer
        screen_pts = []
        for x, y in all_pts:
            sx, sy = to_screen(x, y)
            screen_pts.extend((sx, sy))
        canvas.create_polygon(*screen_pts, fill=color, outline="", smooth=True)
        canvas.update()

    # Add delicate petal outlines
    for k in range(petals):
        base_ang = 2 * math.pi * k / petals
        pts = []
        for i in range(samples + 1):
            s = i / samples
            t = (s * 2 - 1) * (math.pi * 0.9 / petals)
            sshape = math.sin(math.pi * s) ** 1.8
            r = inner_r + (outer_r - inner_r) * sshape
            ang = base_ang + t
            x = r * math.cos(ang)
            y = r * math.sin(ang)
            pts.append((x, y))
        draw_polyline(canvas, pts, color="#ffe9f3", width=1.0, delay=0)

    # Central stamen cluster
    stamen_count = max(6, petals // 2)
    for i in range(stamen_count):
        theta = 2 * math.pi * i / stamen_count
        r = inner_r * 0.35 * (1 + 0.15 * math.sin(i * 2.1))
        x = r * math.cos(theta)
        y = r * math.sin(theta)
        sx, sy = to_screen(x, y)
        canvas.create_oval(sx - 5, sy - 5, sx + 5, sy + 5, fill=stamen_color, outline="")
    canvas.update()




def place_diyas(canvas, R=5.3, n=20, color="#ffeb99"):
    for i in range(n):
        theta = 2 * math.pi * i / n
        # small jitter on radius
        r = R + 0.08 * math.sin(i * 3.7)
        x = r * math.cos(theta)
        y = r * math.sin(theta)
        sx, sy = to_screen(x, y)
        canvas.create_oval(sx - 5, sy - 5, sx + 5, sy + 5, fill=color, outline="")
        # tiny glow: ring
        canvas.create_oval(sx - 8, sy - 8, sx + 8, sy + 8, outline="#ffd98a", width=1)
        if i % 3 == 0:
            canvas.update()
            time.sleep(DRAW_DELAY * 0.12)


def draw_mandala(canvas):
    # 1) Central concentric sinusoidal circles
    rings = [
        (0.6, 0.06, 6),
        (1.1, 0.09, 9),
        (1.9, 0.12, 12),
        (2.9, 0.18, 18),
    ]
    draw_concentric_sinusoidal(canvas, rings, samples=480, color="#ffd680", radial_strokes=18)

    # 2) Generate base petal and scalloped boundary
    base = sample_parametric_petal(a=1.0, b=1.4, alpha_factor=2.5, t_steps=640)
    scalloped = scalloped_offset_points(base, d=0.028, m=40)  # smoother, denser scallops

    # color palette and helper to blend
    def blend_hex(c1, c2, t):
        # c1, c2 like "#rrggbb"
        v1 = int(c1[1:], 16)
        v2 = int(c2[1:], 16)
        r1 = (v1 >> 16) & 0xFF
        g1 = (v1 >> 8) & 0xFF
        b1 = v1 & 0xFF
        r2 = (v2 >> 16) & 0xFF
        g2 = (v2 >> 8) & 0xFF
        b2 = v2 & 0xFF
        r = int(r1 + (r2 - r1) * t)
        g = int(g1 + (g2 - g1) * t)
        b = int(b1 + (b2 - b1) * t)
        return f"#{r:02x}{g:02x}{b:02x}"

    # 3) Draw one petal's fill (light color) then border scallops, then stroke
    # We'll draw petals one-by-one rotated around center
    petal_center = "#ffd6e6"
    petal_edge = "#d43b79"
    petal_border_color = "#ffffff"

    # Draw petals with a soft radial gradient (multiple polygons from outer to inner)
    for k in range(N):
        theta_k = 2 * math.pi * k / N
        rotated = [rotate(x, y, theta_k) for (x, y) in scalloped]
        # create layered fills for a gradient
        layers = 8
        for L in range(layers):
            t = L / (layers - 1)
            color = blend_hex(petal_center, petal_edge, t * 0.95)
            # shrink factor to move polygon slightly inward for gradient illusion
            shrink = 1.0 - 0.06 * t
            screen_points = []
            for x, y in rotated:
                sx, sy = to_screen(x * shrink * 0.98, y * shrink * 0.98)
                screen_points.extend((sx, sy))
            # lower layers lighter, draw without outline
            canvas.create_polygon(*screen_points, fill=color, outline="", smooth=True)
        canvas.update()
        # soft border stroke
        rotated_math = [(x, y) for x, y in rotated]
        draw_polyline(canvas, rotated_math, color=petal_border_color, width=2.0, delay=DRAW_DELAY * 0.05)
        # add small decorative white dots along scallops
        dot_interval = max(6, len(rotated_math) // 40)
        for i, (x, y) in enumerate(rotated_math):
            if i % dot_interval != 0:
                continue
            sx, sy = to_screen(x, y)
            canvas.create_oval(sx - 2.2, sy - 2.2, sx + 2.2, sy + 2.2, fill="#ffffff", outline="")
        # radial veins: a few curved strokes from center toward petal
        tip = rotated_math[len(rotated_math)//2]
        for vein in range(3):
            pts = []
            for tfrac in [j/12 for j in range(13)]:
                # curve factor to give slight bend
                x = tip[0] * (0.2 + 0.8 * tfrac)
                y = tip[1] * (0.2 + 0.8 * tfrac)
                # small perpendicular wiggle
                wig = 0.05 * math.sin(10 * tfrac + vein)
                # rotate wiggle perpendicular to petal axis
                px, py = rotate(x, y, theta_k + math.pi/2)
                vx = x + wig * math.cos(theta_k + math.pi/2)
                vy = y + wig * math.sin(theta_k + math.pi/2)
                pts.append((vx, vy))
            draw_polyline(canvas, pts, color="#ffd8e8", width=1.2, delay=DRAW_DELAY * 0.01)

    # --- Add a decorative center flower on top of the pink core ---
    draw_center_flower(canvas, petals=12, inner_r=0.12, outer_r=0.78)

    # 4) Add spiral curls between petals
    # We'll place a spiral midway between each petal axis, slightly outside the petal tip
    # Spirals: draw faster with lighter delay and slight color variation
    for k in range(N):
        theta_k = 2 * math.pi * k / N
        mid_theta = theta_k + math.pi / N
        spiral_pts = []
        for i in range(180):
            th = 2 * math.pi * (i / 180) * 2.6
            r = 0.01 + 0.026 * th
            x = r * math.cos(th)
            y = r * math.sin(th)
            xr, yr = rotate(x, y, mid_theta)
            tx = xr + 2.7 * math.cos(mid_theta)
            ty = yr + 2.7 * math.sin(mid_theta)
            spiral_pts.append((tx, ty))
        draw_polyline(canvas, spiral_pts, color="#ffffff", width=1.0, delay=DRAW_DELAY * 0.08)

    # 5) Fill the gap between spirals/petals and the outer lace ring
    # tuned radii chosen to match nearby elements
    draw_middle_ring_designs(canvas, R_inner=3.1, R_outer=4.7, count=88)

    # 6) Draw outer lace ring
    draw_outer_lace_ring(canvas, R0=5.0, A=0.2, m=60, samples=1200, color="#ffffff")

    # 7) Add small diya dots along outer symmetry
    place_diyas(canvas, R=5.25, n=20, color="#fff1c2")


def main():
    root = tk.Tk()
    root.title("Flower Mandala Kolam — Realtime Draw")
    # make background fully black and maximize window so whole kolam is visible
    root.configure(bg="#000000")
    try:
        root.state('zoomed')  # Windows: maximize window
    except Exception:
        pass

    # compute a canvas size based on the screen so the kolam fits entirely
    screen_w = root.winfo_screenwidth()
    screen_h = root.winfo_screenheight()
    # reserve small margins
    canvas_w = int(screen_w * 0.92)
    canvas_h = int(screen_h * 0.86)
    global WIDTH, HEIGHT, CX, CY, SCALE
    WIDTH, HEIGHT = canvas_w, canvas_h
    CX, CY = WIDTH // 2, HEIGHT // 2
    # compute scale so that outer radius ~5.2 units fits comfortably
    max_unit_radius = 5.2
    SCALE = min(WIDTH, HEIGHT) * 0.45 / max_unit_radius

    canvas = tk.Canvas(root, width=WIDTH, height=HEIGHT, bg="#000000", highlightthickness=0)
    canvas.pack(expand=True, fill=tk.BOTH)

    # show a title briefly
    canvas.create_text(CX, 40, text="Flower Mandala Kolam (drawing...)", fill="#ffe7f0", font=("Helvetica", 18, "bold"))
    canvas.update()

    # start drawing after short delay so window is visible
    root.after(400, lambda: draw_mandala(canvas))

    root.mainloop()


if __name__ == "__main__":
    main()
