from PIL import Image, ImageDraw
import numpy as np
import math


def bezier_cubic(P0, P1, P2, P3, steps=120):
    t = np.linspace(0, 1, steps)
    P0 = np.array(P0)
    P1 = np.array(P1)
    P2 = np.array(P2)
    P3 = np.array(P3)
    points = ( (1 - t) ** 3)[:, None] * P0 + \
             (3 * (1 - t) ** 2 * t)[:, None] * P1 + \
             (3 * (1 - t) * t ** 2)[:, None] * P2 + \
             (t ** 3)[:, None] * P3
    return [tuple(p) for p in points]


def midpoint(a, b):
    return ((a[0] + b[0]) / 2.0, (a[1] + b[1]) / 2.0)


def draw_curve(draw, pts, width=6, fill=(255, 255, 255)):
    # draw polyline segments between points to approximate thick curve
    for i in range(len(pts) - 1):
        draw.line([pts[i], pts[i + 1]], fill=fill, width=width)


def draw_loop_around_dot(draw, center, r, width=6, fill=(255, 255, 255)):
    cx, cy = center
    # approximate circle with many small segments
    steps = 80
    pts = []
    for k in range(steps + 1):
        theta = 2 * math.pi * (k / steps)
        pts.append((cx + r * math.cos(theta), cy + r * math.sin(theta)))
    draw_curve(draw, pts, width=width, fill=fill)


def draw_diamond_sikku(draw, D1, D2, D3, D4, u, parity=False, width=5, fill=(255, 255, 255)):
    # corners: top D1, right D2, bottom D3, left D4
    M12 = midpoint(D1, D2)
    M23 = midpoint(D2, D3)
    M34 = midpoint(D3, D4)
    M41 = midpoint(D4, D1)

    # Use Bezier curves between midpoints looping around the dots
    # We'll compute control points by pushing toward the corner dots
    def control(a, corner, scale=0.4):
        return (a[0] * (1 - scale) + corner[0] * scale, a[1] * (1 - scale) + corner[1] * scale)

    # Four curves M12->M23 around D2, M23->M34 around D3 etc
    c1 = bezier_cubic(M12, control(M12, D2), control(M23, D2), M23)
    c2 = bezier_cubic(M23, control(M23, D3), control(M34, D3), M34)
    c3 = bezier_cubic(M34, control(M34, D4), control(M41, D4), M41)
    c4 = bezier_cubic(M41, control(M41, D1), control(M12, D1), M12)

    # Weaving: alternate which curves have the small gap based on parity
    def draw_with_optional_gap(curve, do_gap):
        if not do_gap:
            draw_curve(draw, curve, width=width, fill=fill)
        else:
            gap = int(len(curve) * 0.12)
            mid = len(curve) // 2
            if mid - gap > 2:
                draw_curve(draw, curve[: mid - gap], width=width, fill=fill)
                draw_curve(draw, curve[mid + gap :], width=width, fill=fill)
            else:
                # fallback small partial draws
                draw_curve(draw, curve[: mid], width=width, fill=fill)
                draw_curve(draw, curve[mid + 1 :], width=width, fill=fill)

    # Alternate pattern: if parity True, c1+c3 full, c2+c4 gap; else inverse
    if parity:
        draw_with_optional_gap(c1, False)
        draw_with_optional_gap(c2, True)
        draw_with_optional_gap(c3, False)
        draw_with_optional_gap(c4, True)
    else:
        draw_with_optional_gap(c1, True)
        draw_with_optional_gap(c2, False)
        draw_with_optional_gap(c3, True)
        draw_with_optional_gap(c4, False)


def draw_lotus(draw, center, u, fill_petal=(255, 100, 150), sun_fill=(255, 200, 50)):
    cx, cy = center
    inner_r = 0.3 * u
    outer_r = 1.2 * u
    petals = 8
    for k in range(petals):
        theta = k * math.pi / 4.0
        a1 = theta - 0.25
        a2 = theta + 0.25
        # petal approximated as a filled polygon (ellipse-like)
        pts = []
        for t in np.linspace(a1, a2, 12):
            pts.append((cx + outer_r * math.cos(t), cy + outer_r * math.sin(t)))
        for t in np.linspace(a2, a1, 12):
            pts.append((cx + inner_r * math.cos(t), cy + inner_r * math.sin(t)))
        draw.polygon(pts, fill=fill_petal)

    # white outline ring around lotus to resemble sikku border
    outline_r = outer_r + 0.18 * u
    draw.ellipse([cx - outline_r, cy - outline_r, cx + outline_r, cy + outline_r], outline=(255, 255, 255), width=3)

    # Sun center
    sun_r = 0.4 * u
    draw.ellipse([cx - sun_r, cy - sun_r, cx + sun_r, cy + sun_r], fill=sun_fill)


def draw_lantern(draw, top_center, u, colors=(50, 200, 100, 200, 50, 50)):
    # top_center is the attachment point, draw small bell shaped lantern
    if isinstance(top_center, (int, float)):
        # allow passing just x coordinate; make y roughly
        cx = top_center
        cy = 0
    else:
        cx, cy = top_center
    width = 0.9 * u
    height = 1.1 * u
    left = cx - width / 2
    right = cx + width / 2
    bottom = cy + height
    # body
    draw.ellipse([left, cy, right, cy + height * 0.9], outline=(255, 255, 255), fill=(colors[0], colors[1], colors[2]))
    # bands (two horizontal bands)
    band_h = height * 0.12
    draw.rectangle([left, cy + height * 0.25, right, cy + height * 0.25 + band_h], fill=(colors[3], colors[4], colors[5]))
    draw.rectangle([left, cy + height * 0.55, right, cy + height * 0.55 + band_h], fill=(colors[3], colors[4], colors[5]))
    # small tassel
    draw.line([(cx, bottom), (cx, bottom + 0.4 * u)], fill=(255, 255, 255), width=3)


def draw_flag(draw, apex, u):
    ax, ay = apex
    pole_bottom = (ax, ay + 1.5 * u)
    # pole
    draw.line([apex, pole_bottom], fill=(255, 255, 255), width=4)
    # pennant triangle
    p1 = (ax, ay + 1.5 * u)
    p2 = (ax + 0.6 * u, ay + 0.5 * u)
    p3 = (ax, ay)
    draw.polygon([p1, p2, p3], fill=(255, 150, 50))


def draw_wheel(draw, center, u, width=6):
    cx, cy = center
    rim_r = 2.5 * u
    # outer rim
    draw.ellipse([cx - rim_r, cy - rim_r, cx + rim_r, cy + rim_r], outline=(255, 255, 255), width=6)
    # spokes
    for k in range(8):
        theta = k * math.pi / 4.0
        x2 = cx + rim_r * math.cos(theta)
        y2 = cy + rim_r * math.sin(theta)
        draw.line([(cx, cy), (x2, y2)], fill=(255, 255, 255), width=4)

    # inner decorative sikku using a small grid around wheel center
    grid_spacing = 0.8 * u
    # 5x5 grid centered
    offsets = [(-2, -2), (-2, -1), (-2, 0), (-2, 1), (-2, 2),
               (-1, -2), (-1, -1), (-1, 0), (-1, 1), (-1, 2),
               (0, -2), (0, -1), (0, 0), (0, 1), (0, 2),
               (1, -2), (1, -1), (1, 0), (1, 1), (1, 2),
               (2, -2), (2, -1), (2, 0), (2, 1), (2, 2)]
    # create dot matrix
    dots = {}
    for ox, oy in offsets:
        dots[(ox, oy)] = (cx + ox * grid_spacing, cy + oy * grid_spacing)

    # draw diamond sikku for each 2x2 in the 5x5
    for i in range(-2, 2):
        for j in range(-2, 2):
            D1 = dots[(i, j)]
            D2 = dots[(i + 1, j)]
            D3 = dots[(i + 1, j + 1)]
            D4 = dots[(i, j + 1)]
            parity = ((i + j) % 2 == 0)
            draw_diamond_sikku(draw, D1, D2, D3, D4, u, parity=parity, width=4)

    # inner rim and central motif
    inner_rim = 1.1 * u
    draw.ellipse([cx - inner_rim, cy - inner_rim, cx + inner_rim, cy + inner_rim], outline=(255, 255, 255), width=3)
    # central small circle
    draw.ellipse([cx - 0.5 * u, cy - 0.5 * u, cx + 0.5 * u, cy + 0.5 * u], outline=(255, 200, 50), fill=(255, 200, 50))


def main(output='ther_kolam.png'):
    # canvas
    W = 600
    H = 900
    u = 24  # unit length (pixels)
    bg = (40, 30, 20)
    img = Image.new('RGB', (W, H), color=bg)
    draw = ImageDraw.Draw(img)

    cx = W // 2
    cy = H // 2

    # 1) Gopuram - triangular rows i=0..5
    gopuram_dots = []
    for i in range(6):
        yi = (-12 + i) * u
        for j in range(2 * i + 1):
            xj = (j - i) * u
            x = cx + xj
            y = cy + yi
            gopuram_dots.append((x, y))
            # draw small dot marker
            draw.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=(255, 255, 255))

    # 2) Main body - 11x6 grid (rows i 0..5, cols j 0..10)
    body_dots = []
    for i in range(6):
        for j in range(11):
            x = cx + (j - 5) * u
            y = cy + (-5 + i) * u
            body_dots.append((x, y))
            draw.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=(255, 255, 255))

    # 3) Combine a dot map for diamond iteration
    dot_map = {}
    # use a simple integer grid keyed by approx positions
    for (x, y) in gopuram_dots + body_dots:
        key = (round((x - cx) / u), round((y - cy) / u))
        dot_map[key] = (x, y)

    # also add wheel dot grids later, but draw main diamond sikku for body
    # Draw diamond sikku across the main body grid (2x2 diamonds)
    for i in range(-5, 5):
        for j in range(-5, 5):
            k1 = (j, i)
            k2 = (j + 1, i)
            k3 = (j + 1, i + 1)
            k4 = (j, i + 1)
            if k1 in dot_map and k2 in dot_map and k3 in dot_map and k4 in dot_map:
                parity = ((i + j) % 2 == 0)
                draw_diamond_sikku(draw, dot_map[k1], dot_map[k2], dot_map[k3], dot_map[k4], u, parity=parity, width=6)

    # 4) Lotus at (0, -2u) relative to center
    lotus_center = (cx + 0, cy + (-2) * u)
    draw_lotus(draw, lotus_center, u)

    # 5) Sun center drawn over lotus
    # (drawn inside draw_lotus)

    # 6) Lanterns: two pairs hanging from sides of main body
    left_lantern_anchor = (cx - 3.2 * u, cy + (-1.5) * u)
    right_lantern_anchor = (cx + 3.2 * u, cy + (-1.5) * u)
    draw_lantern(draw, left_lantern_anchor, u, colors=(50, 200, 100, 200, 50, 50))
    draw_lantern(draw, (left_lantern_anchor[0] - 1.2 * u, left_lantern_anchor[1]), u, colors=(200, 50, 50, 50, 200, 100))
    draw_lantern(draw, right_lantern_anchor, u, colors=(200, 50, 50, 50, 200, 100))
    draw_lantern(draw, (right_lantern_anchor[0] + 1.2 * u, right_lantern_anchor[1]), u, colors=(50, 200, 100, 200, 50, 50))

    # 7) Flag at apex
    flag_apex = (cx + 0, cy + (-12) * u)
    draw_flag(draw, flag_apex, u)

    # 8) Wheels
    left_wheel_center = (cx - 3 * u, cy + 5 * u)
    right_wheel_center = (cx + 3 * u, cy + 5 * u)
    draw_wheel(draw, left_wheel_center, u)
    draw_wheel(draw, right_wheel_center, u)

    # 9) Wheel ornaments teardrop under each wheel
    def draw_teardrop(draw, center, u, color=(255, 255, 255)):
        cx, cy = center
        pts = []
        steps = 80
        for k in range(steps + 1):
            theta = 2 * math.pi * (k / steps)
            r = 0.6 * u * (1 + 0.5 * math.cos(theta))
            pts.append((cx + r * math.cos(theta), cy + r * math.sin(theta)))
        draw.polygon(pts, fill=color)

    draw_teardrop(draw, (left_wheel_center[0], left_wheel_center[1] + 3 * u), u, color=(255, 255, 255))
    draw_teardrop(draw, (right_wheel_center[0], right_wheel_center[1] + 3 * u), u, color=(255, 255, 255))

    # Save
    img.save(output)
    print(f'Saved kolam image to {output}')


if __name__ == '__main__':
    main()
