import tkinter as tk
import math
import time
import io
try:
    from PIL import Image
    from PIL import ImageOps
    PIL_AVAILABLE = True
except Exception:
    PIL_AVAILABLE = False

"""
mandala_kolam_generator.py

Draws a layered mandala/kolam that matches the attached image (orange center,
white/orange petals, teal outer leaves and small decorative dots) using
tkinter for realtime drawing. Run with `python mandala_kolam_generator.py`.

This file is adapted from `flower_mandala_kolam.py` but tuned to reproduce
the exact styling and color palette of the attached image.
"""

WIDTH, HEIGHT = 1000, 1000
CX, CY = WIDTH // 2, HEIGHT // 2
SCALE = 100.0

N = 10  # number of main petals (keeps radial symmetry similar to reference)

# animation tuning
DRAW_DELAY = 0.0008
UPDATE_EVERY = 8


def rotate(x, y, theta):
    c = math.cos(theta)
    s = math.sin(theta)
    return c * x - s * y, s * x + c * y


def to_screen(x, y):
    sx = CX + x * SCALE
    sy = CY - y * SCALE
    return sx, sy


def draw_polyline(canvas, pts, color='#ffffff', width=1.5, delay=DRAW_DELAY):
    if len(pts) < 2:
        return
    px, py = to_screen(*pts[0])
    count = 0
    for p in pts[1:]:
        sx, sy = to_screen(*p)
        canvas.create_line(px, py, sx, sy, fill=color, width=width, capstyle=tk.ROUND, smooth=True)
        count += 1
        if delay <= 0 or count % UPDATE_EVERY != 0:
            px, py = sx, sy
            continue
        canvas.update()
        time.sleep(delay)
        px, py = sx, sy
    canvas.update()


def save_canvas_as_png(canvas, path='mandala.png'):
    # Try to save canvas to PNG. Use PIL if available, else save PostScript.
    try:
        if PIL_AVAILABLE:
            # export postscript then convert
            ps = canvas.postscript(colormode='color')
            img = Image.open(io.BytesIO(ps.encode('utf-8')))
            # convert to RGB and trim whitespace
            img = img.convert('RGBA')
            img = ImageOps.invert(ImageOps.invert(img)) if hasattr(ImageOps, 'invert') else img
            img.save(path)
            return True, path
        else:
            # fallback to postscript file
            ps_path = path + '.ps'
            canvas.postscript(file=ps_path)
            return True, ps_path
    except Exception as e:
        return False, str(e)


def draw_filled_petal(canvas, base_radius=1.0, tip_radius=1.9, spread=0.9, color='#ffffff', outline=None, samples=80):
    pts = []
    for i in range(samples + 1):
        s = i / samples
        t = (s * 2 - 1) * (math.pi * spread / N)
        shape = math.sin(math.pi * s) ** 1.8
        r = base_radius + (tip_radius - base_radius) * shape
        x = r * math.cos(t)
        y = r * math.sin(t)
        pts.append((x, y))
    # mirror to make closed petal
    mirror = []
    for i in range(samples, -1, -1):
        s = i / samples
        t = (s * 2 - 1) * (math.pi * spread / N)
        shape = math.sin(math.pi * s) ** 1.8
        r = base_radius + (tip_radius - base_radius) * shape
        x = r * math.cos(-t)
        y = r * math.sin(-t)
        mirror.append((x, y))
    full = pts + mirror
    screen = []
    for x, y in full:
        sx, sy = to_screen(x, y)
        screen.extend((sx, sy))
    canvas.create_polygon(*screen, fill=color, outline=outline if outline else '', smooth=True)


def scalloped_petal_points(a=1.0, b=1.4, steps=420, scallop_amp=0.028, scallop_freq=36):
    # generate a petal-like parametric curve and return list of points
    pts = []
    for i in range(steps + 1):
        t = i / steps * math.pi
        # superellipse inspired x/y
        x = a * math.cos(t)
        y = b * math.sin(t)
        # normal-ish bump for scallop
        bump = scallop_amp * (1.0 + math.sin(scallop_freq * t))
        # compute derivative approx for normal
        dt = 1e-3
        t2 = min(t + dt, math.pi)
        x2 = a * math.cos(t2)
        y2 = b * math.sin(t2)
        dx = (x2 - x) / dt
        dy = (y2 - y) / dt
        norm = math.hypot(dx, dy) or 1.0
        nx = -dy / norm
        ny = dx / norm
        xs = x + bump * nx
        ys = y + bump * ny
        pts.append((xs, ys))
    # reflect to close petal
    pts_full = pts + [( -x, y) for x, y in reversed(pts)]
    return pts_full


def draw_center(canvas):
    # big orange center rings
    colors = ['#ff7a00', '#ff9b2d']
    # central solid disc
    sx, sy = to_screen(0, 0)
    r_px = SCALE * 0.5
    canvas.create_oval(sx - r_px, sy - r_px, sx + r_px, sy + r_px, fill=colors[0], outline='')
    # inner ring
    r_px2 = SCALE * 0.9
    canvas.create_oval(sx - r_px2, sy - r_px2, sx + r_px2, sy + r_px2, outline=colors[1], width=18)
    canvas.update()
    # small bead chain around inner ring
    bead_r = 0.9
    bead_count = 12
    for i in range(bead_count):
        th = 2 * math.pi * i / bead_count
        rx, ry = bead_r * math.cos(th), bead_r * math.sin(th)
        sx2, sy2 = to_screen(rx, ry)
        canvas.create_oval(sx2 - 6, sy2 - 6, sx2 + 6, sy2 + 6, fill='#fff9e6', outline='')
    canvas.update()
    # add a subtle dashed orange ring slightly outside
    for d in range(3):
        r = 1.05 + d * 0.18
        for i in range(80):
            th = 2 * math.pi * i / 80
            x = r * math.cos(th)
            y = r * math.sin(th)
            sx3, sy3 = to_screen(x, y)
            # draw small short segments to emulate dashed ring
            if i % 3 == 0:
                canvas.create_oval(sx3 - 2.5, sy3 - 2.5, sx3 + 2.5, sy3 + 2.5, fill='#ff9b2d', outline='')
    canvas.update()


def draw_main_petals(canvas):
    # create scalloped petal points in math units
    scalloped = scalloped_petal_points(a=0.9, b=1.8, steps=400, scallop_amp=0.03, scallop_freq=40)
    # colors: white main with orange border and inner orange petals
    white = '#ffffff'
    light_orange = '#ffd28a'
    deep_orange = '#ff8a00'

    # outer teal leaf colors (drawn behind main petals)
    teal_fill = '#16d0b8'
    teal_dark = '#008f93'

    # Draw teal outer leaves first (larger, more pointed)
    leaf_pts = []
    # construct one leaf shape and rotate copies
    for k in range(N):
        ang = 2 * math.pi * k / N
        pts = []
        # leaf: larger radius and pointed shape
        for t in range(60 + 1):
            tt = t / 60
            theta = (tt - 0.5) * (math.pi * 0.9 / N)
            r = 2.4 + 0.9 * (math.sin(math.pi * tt) ** 2)
            x = r * math.cos(theta)
            y = r * math.sin(theta)
            xr, yr = rotate(x, y, ang)
            pts.append((xr, yr))
        # close leaf bottom
        for t in range(60, -1, -1):
            tt = t / 60
            theta = -(tt - 0.5) * (math.pi * 0.9 / N)
            r = 1.6 + 0.3 * (math.sin(math.pi * tt) ** 2)
            x = r * math.cos(theta)
            y = r * math.sin(theta)
            xr, yr = rotate(x, y, ang)
            pts.append((xr, yr))
        screen = []
        for x, y in pts:
            sx, sy = to_screen(x, y)
            screen.extend((sx, sy))
        canvas.create_polygon(*screen, fill=teal_fill, outline='', smooth=True)
        # small darker inset near base
        inset = []
        for x, y in pts[8:24]:
            ix, iy = x * 0.78, y * 0.78
            sx, sy = to_screen(ix, iy)
            inset.extend((sx, sy))
        canvas.create_polygon(*inset, fill=teal_dark, outline='', smooth=True)

    canvas.update()

    # Draw main white petals with orange strokes and inner orange fills
    for k in range(N):
        ang = 2 * math.pi * k / N
        rotated = [rotate(x, y, ang) for (x, y) in scalloped]

        # layered fills to create orange rim and white interior
        # outer-most white petal
        screen = []
        for x, y in rotated:
            sx, sy = to_screen(x, y)
            screen.extend((sx, sy))
        canvas.create_polygon(*screen, fill=white, outline='', smooth=True)

        # inner orange outline: create a scaled down version of the petal
        screen_in = []
        for x, y in rotated:
            sx, sy = to_screen(x * 0.75, y * 0.75)
            screen_in.extend((sx, sy))
        canvas.create_polygon(*screen_in, fill=light_orange, outline='', smooth=True)

        # orange stroke around white petal (slim)
        draw_polyline(canvas, rotated, color=deep_orange, width=3.2, delay=0)

        # small white inner teardrop shapes near petal base (simulate the white teardrop seen)
        # sample a few points near the center on the petal axis
        mid_idx = len(rotated) // 2
        for offset in (-8, 0, 8):
            ix = rotated[max(0, min(len(rotated)-1, mid_idx + offset))][0] * 0.55
            iy = rotated[max(0, min(len(rotated)-1, mid_idx + offset))][1] * 0.55
            sx, sy = to_screen(ix, iy)
            canvas.create_oval(sx - 8, sy - 8, sx + 8, sy + 8, fill='#ffffff', outline='')

        # tiny decorative dots on petal edge
        dot_step = max(8, len(rotated) // 36)
        for i_p, (x, y) in enumerate(rotated):
            if i_p % dot_step == 0:
                sx, sy = to_screen(x, y)
                canvas.create_oval(sx - 2.6, sy - 2.6, sx + 2.6, sy + 2.6, fill='#ffb04a', outline='')

    canvas.update()

    # Add orange dotted ribbon swirl around center to emulate the braided orange
    ribbon_color = '#ff8a00'
    for k in range(N):
        mid_theta = 2 * math.pi * k / N + math.pi / N
        # spiral parameters
        turns = 1.8
        samples = 160
        for i in range(samples):
            t = i / samples
            theta = 2 * math.pi * turns * t
            r = 0.18 + 0.9 * t + 0.08 * math.sin(6 * theta + k)
            x = r * math.cos(theta)
            y = r * math.sin(theta)
            xr, yr = rotate(x, y, mid_theta)
            sx, sy = to_screen(xr, yr)
            # draw small blobs to create braided look
            size = 3.2 + 1.8 * (0.6 + 0.4 * math.sin(8 * theta + k))
            canvas.create_oval(sx - size, sy - size, sx + size, sy + size, fill=ribbon_color, outline='')
        # slight update per petal for progressive draw feel
        canvas.update()
        time.sleep(DRAW_DELAY * 0.8)

    # stronger radial veins from center toward petal tips
    for k in range(N):
        ang = 2 * math.pi * k / N
        for vein in range(4):
            pts = []
            for tfrac in [j/18 for j in range(19)]:
                r = 0.12 + (1.8 + 0.6 * (vein / 3.0)) * tfrac
                # slight sinusoidal bend
                bend = 0.02 * math.sin(12 * tfrac + vein)
                x = r * math.cos(ang) - bend * math.sin(ang)
                y = r * math.sin(ang) + bend * math.cos(ang)
                pts.append((x, y))
            draw_polyline(canvas, pts, color='#ffb04a', width=1.2, delay=0)
    canvas.update()


def draw_outer_decor(canvas):
    # small teal rounded diamonds (navy accent) between outer leaves and dots
    navy = '#00305b'
    teal = '#00d1b8'
    R = 3.9
    for i in range(N):
        th = 2 * math.pi * i / N
        # draw small navy triangular notch near petal base
        cx = (R + 0.22 * math.cos(i * 1.9)) * math.cos(th)
        cy = (R + 0.22 * math.cos(i * 1.9)) * math.sin(th)
        # small diamond rotated
        size = 0.28
        pts = []
        for dx, dy in [(0, size), (size * 0.5, 0), (0, -size), (-size * 0.5, 0)]:
            rx, ry = rotate(dx, dy, th)
            pts.append((cx + rx, cy + ry))
        screen = []
        for x, y in pts:
            sx, sy = to_screen(x, y)
            screen.extend((sx, sy))
        canvas.create_polygon(*screen, fill=navy, outline='')
        # small outer teal petal edge dot
        sx, sy = to_screen((R + 0.6) * math.cos(th), (R + 0.6) * math.sin(th))
        canvas.create_oval(sx - 6, sy - 6, sx + 6, sy + 6, fill=teal, outline='')
    canvas.update()


def draw_outer_dots(canvas):
    # small orange dots around outermost ring
    dot_color = '#ff7a00'
    R = 5.05
    for i in range(20):
        th = 2 * math.pi * i / 20
        r = R + 0.06 * math.sin(i * 3.7)
        sx, sy = to_screen(r * math.cos(th), r * math.sin(th))
        canvas.create_oval(sx - 6, sy - 6, sx + 6, sy + 6, fill=dot_color, outline='')
    canvas.update()


def _quad_bezier(p0, p1, p2, t):
    # Quadratic Bezier point
    x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
    y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
    return x, y


def draw_outer_connections(canvas, outer_count=20, outer_R=5.05):
    """Connect the outer orange dots with petal-like filled arcs to form a flower."""
    # build outer points in math coords (not screen)
    outer_pts = []
    for i in range(outer_count):
        th = 2 * math.pi * i / outer_count
        r = outer_R + 0.06 * math.sin(i * 3.7)
        outer_pts.append((r * math.cos(th), r * math.sin(th)))

    # control radius toward center for petal curvature
    ctrl_r = 3.05
    ctrl_r_inner = 2.45
    petal_color = '#ffdba3'  # soft orange/yellow fill for connecting petals
    stroke = '#ff8a00'

    for i in range(outer_count):
        p0 = outer_pts[i]
        p2 = outer_pts[(i + 1) % outer_count]
        # midpoint angle
        a0 = math.atan2(p0[1], p0[0])
        a2 = math.atan2(p2[1], p2[0])
        # handle wrap-around
        mid_ang = (a0 + a2) / 2.0
        # if angles wrap, adjust
        if a2 - a0 > math.pi:
            mid_ang = (a0 + a2 - 2 * math.pi) / 2.0
        if a0 - a2 > math.pi:
            mid_ang = (a0 + a2 + 2 * math.pi) / 2.0

        c_outer = (ctrl_r * math.cos(mid_ang), ctrl_r * math.sin(mid_ang))
        c_inner = (ctrl_r_inner * math.cos(mid_ang), ctrl_r_inner * math.sin(mid_ang))

        # sample two bezier curves (outer and inner) and close polygon
        samples = 40
        poly = []
        for s in range(samples + 1):
            t = s / samples
            x, y = _quad_bezier(p0, c_outer, p2, t)
            poly.append((x, y))
        for s in range(samples, -1, -1):
            t = s / samples
            x, y = _quad_bezier(p2, c_inner, p0, t)
            poly.append((x, y))

        # convert to screen coords and draw filled petal
        screen = []
        for x, y in poly:
            sx, sy = to_screen(x, y)
            screen.extend((sx, sy))
        canvas.create_polygon(*screen, fill=petal_color, outline='')
        # subtle outline for definition
        # draw thin midline stroke along outer bezier
        midline = []
        for s in range(samples + 1):
            t = s / samples
            midline.append(_quad_bezier(p0, ((c_outer[0] + c_inner[0]) / 2, (c_outer[1] + c_inner[1]) / 2), p2, t))
        draw_polyline(canvas, midline, color=stroke, width=1.2, delay=0)

    canvas.update()


def draw_mandala(canvas):
    draw_center(canvas)
    draw_main_petals(canvas)
    draw_outer_decor(canvas)
    draw_outer_dots(canvas)
    # connect outer dots into a flower-like ring
    draw_outer_connections(canvas, outer_count=20, outer_R=5.05)
    # tiny extra sparkle dots between layers
    for r in [2.7, 3.45, 4.5]:
        for i in range(36):
            th = 2 * math.pi * i / 36 + (0.12 * (i % 3))
            x = r * math.cos(th)
            y = r * math.sin(th)
            sx, sy = to_screen(x, y)
            canvas.create_oval(sx - 2.8, sy - 2.8, sx + 2.8, sy + 2.8, fill='#00d1b8' if r < 4 else '#ff7a00', outline='')
    canvas.update()


def main():
    root = tk.Tk()
    root.title('Mandala Kolam Generator')
    root.configure(bg='#ffffff')
    try:
        root.state('zoomed')
    except Exception:
        pass

    global WIDTH, HEIGHT, CX, CY, SCALE
    screen_w = root.winfo_screenwidth()
    screen_h = root.winfo_screenheight()
    WIDTH = int(screen_w * 0.92)
    HEIGHT = int(screen_h * 0.86)
    CX, CY = WIDTH // 2, HEIGHT // 2
    max_unit_radius = 5.4
    SCALE = min(WIDTH, HEIGHT) * 0.45 / max_unit_radius

    canvas = tk.Canvas(root, width=WIDTH, height=HEIGHT, bg='#ffffff', highlightthickness=0)
    canvas.pack(expand=True, fill=tk.BOTH)

    # status text
    status = canvas.create_text(CX, 40, text='Generating Mandala...', fill='#333333', font=('Helvetica', 14, 'bold'))
    canvas.update()

    # save button
    def on_save():
        ok, info = save_canvas_as_png(canvas, path='mandala_output.png')
        msg = 'Saved: ' + str(info) if ok else 'Save failed: ' + str(info)
        canvas.itemconfig(status, text=msg)

    btn = tk.Button(root, text='Save PNG (s)', command=on_save)
    btn.pack(anchor='ne', padx=12, pady=6)

    # key binding for quick save
    root.bind('s', lambda e: on_save())

    root.after(200, lambda: draw_mandala(canvas))
    root.mainloop()


if __name__ == '__main__':
    main()
