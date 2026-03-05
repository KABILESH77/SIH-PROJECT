"""
ther_kolam_generator.py

Generates a Ther (Chariot) Kolam base using a 15->1 pyramid dot grid.

Outputs `ther_kolam.svg` in the working directory.

Usage:
    python ther_kolam_generator.py

This script implements:
- a 15->1 pulli (dot) lattice (rows: 15,13,...,1)
- a smooth-ish chariot hull built from the lattice
- two wheels appended below the base
- interior curved loop decorations (Sikku-like) built from bezier segments

No external dependencies; output is plain SVG.
"""
import math
import os
from typing import List, Tuple

Point = Tuple[float, float]


def generate_pyramid_grid(base: int = 15, rows: int = 8, spacing: float = 36.0) -> List[Point]:
    """Generate coordinates for the 15->1 pyramid grid (row 0 is bottom).

    Formula used: x(r,c) = (r + c) * spacing, y(r,c) = r * spacing
    where Nr = base - 2*r and c in [0..Nr-1].
    Returns flat list of (x,y) points.
    """
    pts: List[Point] = []
    for r in range(rows):
        Nr = base - 2 * r
        offset_r = r * spacing
        for c in range(Nr):
            x = (r + c) * spacing
            y = r * spacing
            pts.append((x, y))
    return pts


def grid_rows_coords(base: int = 15, rows: int = 8, spacing: float = 36.0) -> List[List[Point]]:
    """Return grid as list of rows (each row is list of Points), row 0 bottom."""
    rows_list: List[List[Point]] = []
    for r in range(rows):
        Nr = base - 2 * r
        row_pts: List[Point] = []
        for c in range(Nr):
            x = (r + c) * spacing
            y = r * spacing
            row_pts.append((x, y))
        rows_list.append(row_pts)
    return rows_list


def compute_hull_polygon(rows_coords: List[List[Point]], spacing: float) -> List[Point]:
    """Compute a polygon approximating the chariot hull using left/right outer dots.

    The polygon will include a small horizontal base extension and a smooth tiered look.
    """
    left_pts: List[Point] = []
    right_pts: List[Point] = []
    # leftmost and rightmost dots per row
    for r, row in enumerate(rows_coords):
        if not row:
            continue
        left_x, left_y = row[0]
        right_x, right_y = row[-1]
        # offset outward slightly to create a hull
        left_pts.append((left_x - spacing * 0.5, left_y - spacing * 0.2))
        right_pts.append((right_x + spacing * 0.5, right_y - spacing * 0.2))

    # base corners from left to right
    base_y = rows_coords[0][0][1] if rows_coords and rows_coords[0] else 0
    base_left_x = left_pts[0][0] if left_pts else 0
    base_right_x = right_pts[0][0] if right_pts else 0

    # build polygon: left side from base up to apex, then right side back down
    hull: List[Point] = []
    for p in left_pts:
        hull.append(p)
    # apex tweak: add top center slightly above apex
    apex_row = rows_coords[-1][-1] if rows_coords and rows_coords[-1] else (0, 0)
    apex_x = apex_row[0]
    apex_y = apex_row[1]
    hull.append((apex_x, apex_y + spacing * 0.4))
    for p in reversed(right_pts):
        hull.append(p)
    # close back to base
    hull.append((base_left_x, base_y - spacing * 0.6))
    hull.append((base_right_x, base_y - spacing * 0.6))
    return hull


def point_in_polygon(pt: Point, poly: List[Point]) -> bool:
    """Ray-casting point-in-polygon test (non-zero winding not needed here)."""
    x, y = pt
    inside = False
    n = len(poly)
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[(i + 1) % n]
        intersect = ((yi > y) != (yj > y)) and (
            x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi
        )
        if intersect:
            inside = not inside
    return inside


def svg_circle(cx: float, cy: float, r: float, stroke: str = '#000', fill: str = 'none', stroke_width: float = 2.0) -> str:
    return f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{r:.3f}" stroke="{stroke}" fill="{fill}" stroke-width="{stroke_width}" />\n'


def svg_path(d: str, stroke: str = '#000', fill: str = 'none', stroke_width: float = 2.0) -> str:
    return f'<path d="{d}" stroke="{stroke}" fill="{fill}" stroke-width="{stroke_width}" stroke-linejoin="round" stroke-linecap="round" />\n'


def path_from_polygon(poly: List[Point]) -> str:
    if not poly:
        return ''
    d = []
    for i, (x, y) in enumerate(poly):
        cmd = 'M' if i == 0 else 'L'
        d.append(f"{cmd} {x:.3f} {y:.3f}")
    d.append('Z')
    return ' '.join(d)


def generate_interior_loops(rows_coords: List[List[Point]], hull_poly: List[Point], spacing: float) -> List[str]:
    """Generate a set of small curved loops (bezier path strings) inside hull.

    For each cell formed by four adjacent grid dots, we add a rounded diamond loop
    (4 cubic Bezier segments) centered on the cell center. Only cells whose centers
    fall inside the hull are rendered.
    """
    paths: List[str] = []
    # iterate rows and columns to identify quad cells
    for r in range(len(rows_coords) - 1):
        row_top = rows_coords[r + 1]
        row_bot = rows_coords[r]
        # row_top has two fewer points than row_bot typically, so align cells by index
        cells = min(len(row_top), len(row_bot) - 1)
        for c in range(cells):
            # identify four corner dots of the cell (clockwise)
            try:
                p_bl = row_bot[c]
                p_br = row_bot[c + 1]
                # top row aligned: top point corresponds to bot c or c-1 depending
                # find nearest two top points by x
                t0 = row_top[c]
                t1 = row_top[c + 1] if c + 1 < len(row_top) else row_top[c]
                # approximate cell center as average of these points
                cx = (p_bl[0] + p_br[0] + t0[0] + t1[0]) / 4.0
                cy = (p_bl[1] + p_br[1] + t0[1] + t1[1]) / 4.0
            except Exception:
                continue
            if not point_in_polygon((cx, cy), hull_poly):
                continue
            # create rounded diamond via cubic beziers connecting midpoints
            mx_left = (p_bl[0] + t0[0]) / 2.0
            my_left = (p_bl[1] + t0[1]) / 2.0
            mx_top = (t0[0] + t1[0]) / 2.0
            my_top = (t0[1] + t1[1]) / 2.0
            mx_right = (p_br[0] + t1[0]) / 2.0
            my_right = (p_br[1] + t1[1]) / 2.0
            mx_bottom = (p_bl[0] + p_br[0]) / 2.0
            my_bottom = (p_bl[1] + p_br[1]) / 2.0

            # control distance
            k = spacing * 0.25
            # build path connecting left->top->right->bottom->left
            d = []
            d.append(f'M {mx_left:.303f} {my_left:.303f}')
            # left to top
            d.append(f'C {mx_left - k:.303f} {my_left:.303f} {mx_top:.303f} {my_top - k:.303f} {mx_top:.303f} {my_top:.303f}')
            # top to right
            d.append(f'C {mx_top:.303f} {my_top - k:.303f} {mx_right + k:.303f} {my_right:.303f} {mx_right:.303f} {my_right:.303f}')
            # right to bottom
            d.append(f'C {mx_right + k:.303f} {my_right:.303f} {mx_bottom:.303f} {my_bottom + k:.303f} {mx_bottom:.303f} {my_bottom:.303f}')
            # bottom to left
            d.append(f'C {mx_bottom:.303f} {my_bottom + k:.303f} {mx_left - k:.303f} {my_left:.303f} {mx_left:.303f} {my_left:.303f}')
            d.append('Z')
            paths.append(' '.join(d))
    return paths


def generate_svg(filename: str = 'ther_kolam.svg', base: int = 15, rows: int = 8, spacing: float = 36.0):
    rows_coords = grid_rows_coords(base=base, rows=rows, spacing=spacing)
    flat_pts = [p for row in rows_coords for p in row]

    # compute hull
    hull_poly = compute_hull_polygon(rows_coords, spacing)

    # wheels centers
    # Align roughly under the left and right masses per analytic spec
    left_wheel_cx = (rows_coords[0][2][0]) if len(rows_coords[0]) > 2 else spacing * 3
    right_wheel_cx = (rows_coords[0][-3][0]) if len(rows_coords[0]) > 2 else spacing * (base - 4)
    wheel_cy = -spacing * 1.8
    wheel_R = spacing * 1.6

    # calculate canvas bounds
    all_x = [x for x, y in flat_pts] + [p[0] for p in hull_poly] + [left_wheel_cx - wheel_R, right_wheel_cx + wheel_R]
    all_y = [y for x, y in flat_pts] + [p[1] for p in hull_poly] + [wheel_cy - wheel_R]
    min_x, max_x = min(all_x) - spacing, max(all_x) + spacing
    min_y, max_y = min(all_y) - spacing * 2.5, max(all_y) + spacing
    width = max_x - min_x
    height = max_y - min_y

    # translate function from cartesian bottom-left to SVG top-left
    def tx(pt: Point) -> Point:
        x, y = pt
        sx = x - min_x
        sy = max_y - y
        return sx, sy

    svg_elems: List[str] = []
    # background
    svg_elems.append(f'<rect x="0" y="0" width="{width:.3f}" height="{height:.3f}" fill="#fff" />')

    # hull path
    hull_trans = [tx(p) for p in hull_poly]
    d_hull = path_from_polygon(hull_trans)
    svg_elems.append(svg_path(d_hull, stroke='#000', fill='none', stroke_width=4.0))

    # tier lines: draw horizontal decks at certain rows for tiered look
    for r in (2, 4):
        if r < len(rows_coords):
            row = rows_coords[r]
            if row:
                p0 = tx(row[0])
                p1 = tx(row[-1])
                d = f'M {p0[0]:.3f} {p0[1]:.3f} L {p1[0]:.3f} {p1[1]:.3f}'
                svg_elems.append(svg_path(d, stroke='#000', fill='none', stroke_width=3.0))

    # interior loops
    interior_paths = generate_interior_loops(rows_coords, hull_poly, spacing)
    for d in interior_paths:
        # transform coordinates in path text: we must replace each numeric pair
        # parse naive: split tokens and convert numbers
        toks = d.split()
        out_toks = []
        i = 0
        while i < len(toks):
            tok = toks[i]
            if tok in ('M', 'C', 'L', 'Z'):
                out_toks.append(tok)
                i += 1
            else:
                # token is number
                # expect pair
                x = float(tok)
                y = float(toks[i + 1])
                sx, sy = tx((x, y))
                out_toks.append(f'{sx:.3f}')
                out_toks.append(f'{sy:.3f}')
                i += 2
        svg_elems.append(svg_path(' '.join(out_toks), stroke='#000', fill='none', stroke_width=1.6))

    # dots
    for x, y in flat_pts:
        sx, sy = tx((x, y))
        svg_elems.append(svg_circle(sx, sy, spacing * 0.08, stroke='none', fill='#000'))

    # wheels
    lc = tx((left_wheel_cx, wheel_cy))
    rc = tx((right_wheel_cx, wheel_cy))
    svg_elems.append(svg_circle(lc[0], lc[1], wheel_R, stroke='#000', fill='none', stroke_width=3.0))
    svg_elems.append(svg_circle(rc[0], rc[1], wheel_R, stroke='#000', fill='none', stroke_width=3.0))
    # spokes
    for k in range(8):
        a = (k * math.pi / 4.0)
        lx = lc[0] + math.cos(a) * wheel_R
        ly = lc[1] - math.sin(a) * wheel_R
        d = f'M {lc[0]:.3f} {lc[1]:.3f} L {lx:.3f} {ly:.3f}'
        svg_elems.append(svg_path(d, stroke='#000', fill='none', stroke_width=1.6))
        rx = rc[0] + math.cos(a) * wheel_R
        ry = rc[1] - math.sin(a) * wheel_R
        d2 = f'M {rc[0]:.3f} {rc[1]:.3f} L {rx:.3f} {ry:.3f}'
        svg_elems.append(svg_path(d2, stroke='#000', fill='none', stroke_width=1.6))

    # write svg
    svg_content = []
    svg_content.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width:.3f}" height="{height:.3f}" viewBox="0 0 {width:.3f} {height:.3f}">')
    svg_content.extend(svg_elems)
    svg_content.append('</svg>')

    with open(filename, 'w', encoding='utf-8') as f:
        f.write('\n'.join(svg_content))

    print(f'Wrote {filename} ({width:.0f}x{height:.0f})')


if __name__ == '__main__':
    out = 'ther_kolam.svg'
    generate_svg(out)
    print('Done. Open', out)
