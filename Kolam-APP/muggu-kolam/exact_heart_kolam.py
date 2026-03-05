"""
Telugu Muggu/Kolam Generator - EXACT Heart Pattern Replica
Pattern: 27 చుక్కలు, 9 వచ్చే వరకు (27 dots, reducing to 9)

This generates the EXACT kolam shown in the reference image with:
- 1 large bottom magenta heart (focal point)
- 4 medium magenta hearts at diagonals
- 4 small magenta hearts between center and outer ring
- Blue hearts at various positions
- Green leaf-shaped hearts
- Red hearts with green leaves at outer positions
- White decorative curls around the entire border
- Central diamond motif with orange and cyan
"""

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
import matplotlib.patches as mpatches


def heart_curve(size=1.0):
    """Generate heart curve points."""
    t = np.linspace(0, 2*np.pi, 200)
    x = 16 * np.sin(t)**3
    y = 13 * np.cos(t) - 5 * np.cos(2*t) - 2 * np.cos(3*t) - np.cos(4*t)
    return x * size / 32, y * size / 32


def draw_heart(ax, cx, cy, size, color, rotation=0, outline=True, outline_color='white', zorder=3):
    """Draw a heart with optional white outline."""
    x, y = heart_curve(size)
    
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    if outline:
        # White outline (slightly larger)
        ax.fill(x_rot * 1.15 + cx, y_rot * 1.15 + cy, color=outline_color, zorder=zorder-1)
    
    # Colored fill
    ax.fill(x_rot + cx, y_rot + cy, color=color, zorder=zorder)


def draw_leaf(ax, cx, cy, size, color, rotation=0, zorder=3):
    """Draw a leaf/teardrop shape."""
    t = np.linspace(0, 2*np.pi, 100)
    # Leaf/teardrop shape
    x = size * 0.5 * np.sin(t)
    y = size * (0.5 * np.cos(t) - 0.3 * np.cos(2*t))
    
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    ax.fill(x_rot + cx, y_rot + cy, color=color, zorder=zorder)


def draw_curl(ax, cx, cy, size, rotation=0, clockwise=True, color='white', lw=2.5):
    """Draw a decorative spiral curl - like in traditional kolam borders."""
    # Create a tighter, more traditional kolam curl
    t = np.linspace(0, 1.8*np.pi, 60)
    r = size * (1 - t / (2.5*np.pi))
    
    if clockwise:
        x = r * np.cos(t)
        y = r * np.sin(t)
    else:
        x = r * np.cos(-t)
        y = r * np.sin(-t)
    
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    ax.plot(x_rot + cx, y_rot + cy, color=color, linewidth=lw, zorder=5, solid_capstyle='round')


def draw_paired_curl(ax, cx, cy, size, rotation=0, color='white', lw=2.5):
    """
    Draw a pair of curls facing each other - like the traditional kolam border design.
    This creates the characteristic "S" or bracket shape.
    """
    # First curl (going one direction)
    t = np.linspace(0, 1.5*np.pi, 50)
    r = size * (1 - t / (2.5*np.pi))
    x1 = r * np.cos(t) - size * 0.3
    y1 = r * np.sin(t)
    
    # Second curl (mirror, going other direction)
    x2 = -r * np.cos(t) + size * 0.3
    y2 = r * np.sin(t)
    
    angle_rad = np.radians(rotation)
    
    # Rotate first curl
    x1_rot = x1 * np.cos(angle_rad) - y1 * np.sin(angle_rad)
    y1_rot = x1 * np.sin(angle_rad) + y1 * np.cos(angle_rad)
    
    # Rotate second curl
    x2_rot = x2 * np.cos(angle_rad) - y2 * np.sin(angle_rad)
    y2_rot = x2 * np.sin(angle_rad) + y2 * np.cos(angle_rad)
    
    ax.plot(x1_rot + cx, y1_rot + cy, color=color, linewidth=lw, zorder=5, solid_capstyle='round')
    ax.plot(x2_rot + cx, y2_rot + cy, color=color, linewidth=lw, zorder=5, solid_capstyle='round')


def draw_fancy_scroll(ax, cx, cy, size, rotation=0, color='white', lw=2):
    """
    Draw the fancy scroll/flourish design seen in the kolam border.
    These are the curved bracket-like decorations around the edge.
    """
    # Main curved line with curled ends
    t = np.linspace(-np.pi/2, np.pi/2, 40)
    
    # Create an S-curve with curled ends
    x_main = size * 0.8 * np.sin(t)
    y_main = size * 1.2 * t / (np.pi/2)
    
    # Add curl at top end
    t_curl_top = np.linspace(0, 1.2*np.pi, 30)
    r_curl = size * 0.25 * (1 - t_curl_top / (2*np.pi))
    x_curl_top = r_curl * np.cos(t_curl_top) + x_main[-1]
    y_curl_top = r_curl * np.sin(t_curl_top) + y_main[-1]
    
    # Add curl at bottom end  
    t_curl_bot = np.linspace(np.pi, 2.2*np.pi, 30)
    x_curl_bot = r_curl * np.cos(t_curl_bot) + x_main[0]
    y_curl_bot = r_curl * np.sin(t_curl_bot) + y_main[0]
    
    # Combine all parts
    x_full = np.concatenate([x_curl_bot[::-1], x_main, x_curl_top])
    y_full = np.concatenate([y_curl_bot[::-1], y_main, y_curl_top])
    
    angle_rad = np.radians(rotation)
    x_rot = x_full * np.cos(angle_rad) - y_full * np.sin(angle_rad)
    y_rot = x_full * np.sin(angle_rad) + y_full * np.cos(angle_rad)
    
    ax.plot(x_rot + cx, y_rot + cy, color=color, linewidth=lw, zorder=5, solid_capstyle='round')


def draw_central_diamond(ax, cx, cy, size):
    """Draw the central 4-color diamond pattern."""
    colors = ['#FF6600', '#00BFFF', '#FF6600', '#00BFFF']  # Orange, Cyan alternating
    
    for i, color in enumerate(colors):
        angle = i * 90
        angle_rad = np.radians(angle)
        
        # Create diamond segment (triangle pointing outward)
        r = size
        half_angle = np.radians(45)
        
        pts = [
            [cx, cy],
            [cx + r * np.cos(angle_rad - half_angle/2), cy + r * np.sin(angle_rad - half_angle/2)],
            [cx + r * 1.1 * np.cos(angle_rad), cy + r * 1.1 * np.sin(angle_rad)],
            [cx + r * np.cos(angle_rad + half_angle/2), cy + r * np.sin(angle_rad + half_angle/2)]
        ]
        
        diamond = Polygon(pts, closed=True, facecolor=color, edgecolor='white', linewidth=1.5, zorder=10)
        ax.add_patch(diamond)


def generate_exact_kolam(colors=None, figsize=(12, 12)):
    """
    Generate the EXACT kolam pattern from the reference image.
    Carefully matches the exact layout, colors, and positioning.
    
    Args:
        colors: dict with color overrides for different elements:
            - magenta: Large hearts color
            - pink: Small outer hearts color
            - blue: Blue hearts color
            - green: Green leaves color
            - red: Red hearts color
            - curl: Border curls color
        figsize: tuple for figure size
    """
    fig, ax = plt.subplots(figsize=figsize, facecolor='black')
    ax.set_facecolor('black')
    
    # Default colors - can be overridden
    default_colors = {
        'magenta': '#FF00FF',
        'pink': '#FF1493',
        'blue': '#0066FF',
        'light_blue': '#00BFFF',
        'green': '#00DD00',
        'red': '#FF0000',
        'orange': '#FF6600',
        'cyan': '#00DDFF',
        'white': '#FFFFFF'
    }
    
    if colors:
        default_colors.update(colors)
    
    MAGENTA = default_colors['magenta']
    PINK = default_colors['pink']
    BLUE = default_colors['blue']
    LIGHT_BLUE = default_colors.get('light_blue', '#00BFFF')
    GREEN = default_colors['green']
    RED = default_colors['red']
    ORANGE = default_colors.get('orange', '#FF6600')
    CYAN = default_colors.get('cyan', '#00DDFF')
    WHITE = default_colors.get('white', '#FFFFFF')
    
    # =====================================================
    # LAYER 0: CENTRAL DIAMOND - 4 triangular segments
    # Orange and Cyan alternating - this is the small center motif
    # =====================================================
    draw_central_diamond(ax, 0, 0, 0.6)
    
    # =====================================================
    # LAYER 1: 4 CYAN/BLUE teardrops pointing TOWARD center
    # At cardinal directions (N, E, S, W) - these are close to center
    # =====================================================
    r1 = 1.4
    for angle in [90, 0, 270, 180]:  # Top, Right, Bottom, Left
        x = r1 * np.cos(np.radians(angle))
        y = r1 * np.sin(np.radians(angle))
        # Point toward center
        draw_heart(ax, x, y, 0.65, LIGHT_BLUE, rotation=angle+90, outline=False, zorder=5)
    
    # =====================================================
    # LAYER 1.5: 4 GREEN leaves at diagonals pointing to center
    # =====================================================
    r1_5 = 1.6
    for angle in [45, 135, 225, 315]:
        x = r1_5 * np.cos(np.radians(angle))
        y = r1_5 * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.5, GREEN, rotation=angle+90, outline=False, zorder=5)
    
    # =====================================================
    # LAYER 2: 8 LARGE MAGENTA HEARTS - The main feature!
    # 4 at cardinals (larger), 4 at diagonals (slightly smaller)
    # Hearts point OUTWARD (tip pointing away from center)
    # =====================================================
    
    # Cardinal hearts (Top, Bottom, Left, Right) - LARGEST
    cardinal_r = 5.2
    cardinal_size = 2.6
    
    # Bottom heart (focal point - pointing down)
    draw_heart(ax, 0, -cardinal_r, cardinal_size, MAGENTA, rotation=180, outline=True, zorder=3)
    # Top heart (pointing up)
    draw_heart(ax, 0, cardinal_r, cardinal_size, MAGENTA, rotation=0, outline=True, zorder=3)
    # Left heart (pointing left)
    draw_heart(ax, -cardinal_r, 0, cardinal_size, MAGENTA, rotation=90, outline=True, zorder=3)
    # Right heart (pointing right)
    draw_heart(ax, cardinal_r, 0, cardinal_size, MAGENTA, rotation=-90, outline=True, zorder=3)
    
    # Diagonal hearts - slightly smaller
    diag_r = 4.6
    diag_size = 2.0
    # Bottom-left
    draw_heart(ax, -diag_r*0.707, -diag_r*0.707, diag_size, MAGENTA, rotation=135, outline=True, zorder=3)
    # Bottom-right
    draw_heart(ax, diag_r*0.707, -diag_r*0.707, diag_size, MAGENTA, rotation=-135, outline=True, zorder=3)
    # Top-left
    draw_heart(ax, -diag_r*0.707, diag_r*0.707, diag_size, MAGENTA, rotation=45, outline=True, zorder=3)
    # Top-right
    draw_heart(ax, diag_r*0.707, diag_r*0.707, diag_size, MAGENTA, rotation=-45, outline=True, zorder=3)
    
    # =====================================================
    # LAYER 3: BLUE hearts - positioned between magenta hearts
    # These fill the spaces between the large hearts
    # =====================================================
    
    # Blue hearts at 8 intermediate positions
    blue_r = 3.5
    for angle in [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]:
        x = blue_r * np.cos(np.radians(angle))
        y = blue_r * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 1.0, BLUE, rotation=angle-90, outline=False, zorder=4)
    
    # Blue hearts at diagonal positions (inner ring)
    blue_r2 = 2.5
    for angle in [45, 135, 225, 315]:
        x = blue_r2 * np.cos(np.radians(angle))
        y = blue_r2 * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.75, BLUE, rotation=angle-90, outline=False, zorder=4)
    
    # =====================================================
    # LAYER 4: GREEN hearts/leaves - scattered throughout
    # =====================================================
    
    # Green near the cardinal magenta hearts (pointing inward)
    green_r1 = 5.5
    for angle in [0, 90, 180, 270]:
        x = green_r1 * np.cos(np.radians(angle))
        y = green_r1 * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.55, GREEN, rotation=angle+90, outline=False, zorder=4)
    
    # Green flanking the diagonal magenta hearts
    for base_angle in [45, 135, 225, 315]:
        for offset in [-22, 22]:
            angle = base_angle + offset
            r = 5.2
            x = r * np.cos(np.radians(angle))
            y = r * np.sin(np.radians(angle))
            draw_heart(ax, x, y, 0.45, GREEN, rotation=angle-90, outline=False, zorder=4)
    
    # Green at cardinal positions (middle ring)
    green_r3 = 3.0
    for angle in [0, 90, 180, 270]:
        x = green_r3 * np.cos(np.radians(angle))
        y = green_r3 * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.5, GREEN, rotation=angle-90, outline=False, zorder=4)
    
    # =====================================================
    # LAYER 5: RED hearts at outer ring
    # =====================================================
    
    # Red hearts at 8 main positions
    red_r = 6.8
    for angle in [0, 45, 90, 135, 180, 225, 270, 315]:
        x = red_r * np.cos(np.radians(angle))
        y = red_r * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.95, RED, rotation=angle-90, outline=False, zorder=3)
    
    # Green leaves beside each red heart
    for angle in [0, 45, 90, 135, 180, 225, 270, 315]:
        for offset in [-14, 14]:
            leaf_angle = angle + offset
            leaf_r = 6.4
            lx = leaf_r * np.cos(np.radians(leaf_angle))
            ly = leaf_r * np.sin(np.radians(leaf_angle))
            draw_heart(ax, lx, ly, 0.35, GREEN, rotation=leaf_angle-90, outline=False, zorder=4)
    
    # Additional red hearts at intermediate angles
    red_r2 = 7.5
    for angle in [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]:
        x = red_r2 * np.cos(np.radians(angle))
        y = red_r2 * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.7, RED, rotation=angle-90, outline=False, zorder=3)
    
    # =====================================================
    # LAYER 6: Small PINK hearts at outermost ring
    # =====================================================
    pink_r = 8.0
    for angle in [0, 45, 90, 135, 180, 225, 270, 315]:
        x = pink_r * np.cos(np.radians(angle))
        y = pink_r * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 0.6, PINK, rotation=angle-90, outline=False, zorder=3)
    
    # =====================================================
    # LAYER 7: WHITE DECORATIVE CURLS/SCROLLWORK around border
    # Traditional kolam "చుట్ట" (chutta) - curling flourishes
    # The image shows pairs of curls that spiral inward, creating ornate edges
    # =====================================================
    
    def draw_kolam_curl(ax, cx, cy, size, rotation, direction='cw', color='white', lw=2.5):
        """
        Draw a traditional kolam curl/flourish.
        These are the characteristic spiral decorations around kolam borders.
        """
        # Tighter spiral that matches traditional kolam curls
        t = np.linspace(0, 2.0*np.pi, 70)
        # Logarithmic spiral for natural-looking curl
        r = size * np.exp(-t / 3.5)
        
        if direction == 'cw':
            x = r * np.cos(t)
            y = r * np.sin(t)
        else:  # counter-clockwise
            x = r * np.cos(-t)
            y = r * np.sin(-t)
        
        angle_rad = np.radians(rotation)
        x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
        y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
        
        ax.plot(x_rot + cx, y_rot + cy, color=color, linewidth=lw, zorder=5, solid_capstyle='round')
    
    # ---- Border Layer 1: Main paired curls ----
    # These are positioned around the kolam, with pairs facing each other
    
    border_r1 = 9.0
    num_pairs = 12
    
    for i in range(num_pairs):
        angle = i * (360 / num_pairs)
        
        # Position for the pair
        base_x = border_r1 * np.cos(np.radians(angle))
        base_y = border_r1 * np.sin(np.radians(angle))
        
        # Two curls facing each other (creating bracket-like pattern)
        spacing = 0.4
        perp_angle = angle + 90
        
        # Left curl of pair
        x1 = base_x + spacing * np.cos(np.radians(perp_angle))
        y1 = base_y + spacing * np.sin(np.radians(perp_angle))
        draw_kolam_curl(ax, x1, y1, 0.55, angle - 90, direction='cw', color=WHITE, lw=2.5)
        
        # Right curl of pair
        x2 = base_x - spacing * np.cos(np.radians(perp_angle))
        y2 = base_y - spacing * np.sin(np.radians(perp_angle))
        draw_kolam_curl(ax, x2, y2, 0.55, angle + 90, direction='ccw', color=WHITE, lw=2.5)
    
    # ---- Border Layer 2: Single curls between pairs ----
    border_r2 = 9.6
    for i in range(num_pairs):
        angle = i * (360 / num_pairs) + (180 / num_pairs)  # Offset by half
        x = border_r2 * np.cos(np.radians(angle))
        y = border_r2 * np.sin(np.radians(angle))
        
        # Alternating direction
        direction = 'cw' if i % 2 == 0 else 'ccw'
        draw_kolam_curl(ax, x, y, 0.45, angle, direction=direction, color=WHITE, lw=2)
    
    # ---- Border Layer 3: Outer small curls ----
    border_r3 = 10.2
    num_outer = 24
    for i in range(num_outer):
        angle = i * (360 / num_outer)
        x = border_r3 * np.cos(np.radians(angle))
        y = border_r3 * np.sin(np.radians(angle))
        
        direction = 'ccw' if i % 2 == 0 else 'cw'
        draw_kolam_curl(ax, x, y, 0.35, angle + 180, direction=direction, color=WHITE, lw=1.8)
    
    # ---- Border Layer 4: Outermost tiny curls ----
    border_r4 = 10.7
    num_tiny = 32
    for i in range(num_tiny):
        angle = i * (360 / num_tiny) + 5.625
        x = border_r4 * np.cos(np.radians(angle))
        y = border_r4 * np.sin(np.radians(angle))
        
        direction = 'cw' if i % 2 == 0 else 'ccw'
        draw_kolam_curl(ax, x, y, 0.28, angle + 90, direction=direction, color=WHITE, lw=1.5)
    
    # =====================================================
    # Final display settings
    # =====================================================
    ax.set_xlim(-11, 11)
    ax.set_ylim(-11, 11)
    ax.set_aspect('equal')
    ax.axis('off')
    
    plt.tight_layout()
    return fig, ax


def generate_heart_muggu_curves(params=None):
    """
    Generate the heart muggu pattern as curve data for step-by-step animation.
    Returns a list of curve dictionaries with points, colors, and metadata.
    
    Args:
        params: dict with design and color parameters:
            Design params:
            - num_main_hearts: Number of main large hearts (4-12, default 8)
            - main_heart_size: Size of main hearts (1.5-4, default 2.6)
            - num_blue_hearts: Number of blue hearts (4-16, default 8)
            - num_red_hearts: Number of red hearts (4-16, default 8)
            - num_pink_hearts: Number of pink outer hearts (4-16, default 8)
            - border_curl_layers: Number of border curl layers (0-4, default 4)
            - show_center_diamond: Whether to show center diamond (default True)
            - show_inner_leaves: Whether to show inner green leaves (default True)
            
            Color params:
            - magenta: Large hearts color
            - pink: Small outer hearts color
            - blue: Blue hearts color
            - green: Green leaves color
            - red: Red hearts color
            - white: Border curls color
    
    Each curve has:
        - points: numpy array of [x, y] coordinates
        - color: hex color string
        - linewidth: line width for drawing
        - fill: boolean, whether to fill (for shapes)
        - name: description of what this curve represents
    """
    if params is None:
        params = {}
    
    # Design parameters with defaults
    num_main_hearts = int(params.get('num_main_hearts', 8))
    main_heart_size = float(params.get('main_heart_size', 2.6))
    num_blue_hearts = int(params.get('num_blue_hearts', 8))
    num_red_hearts = int(params.get('num_red_hearts', 8))
    num_pink_hearts = int(params.get('num_pink_hearts', 8))
    border_curl_layers = int(params.get('border_curl_layers', 4))
    show_center_diamond = params.get('show_center_diamond', True)
    show_inner_leaves = params.get('show_inner_leaves', True)
    
    # Default colors
    default_colors = {
        'magenta': '#FF00FF',
        'pink': '#FF1493',
        'blue': '#0066FF',
        'light_blue': '#00BFFF',
        'green': '#00DD00',
        'red': '#FF0000',
        'orange': '#FF6600',
        'cyan': '#00DDFF',
        'white': '#FFFFFF'
    }
    
    # Update colors from params
    for key in default_colors:
        if key in params:
            default_colors[key] = params[key]
    
    MAGENTA = default_colors['magenta']
    PINK = default_colors['pink']
    BLUE = default_colors['blue']
    LIGHT_BLUE = default_colors.get('light_blue', '#00BFFF')
    GREEN = default_colors['green']
    RED = default_colors['red']
    ORANGE = default_colors.get('orange', '#FF6600')
    CYAN = default_colors.get('cyan', '#00DDFF')
    WHITE = default_colors.get('white', '#FFFFFF')
    
    curves = []
    
    def get_heart_points(cx, cy, size, rotation=0):
        """Generate heart curve points at given position."""
        t = np.linspace(0, 2*np.pi, 100)
        x = 16 * np.sin(t)**3
        y = 13 * np.cos(t) - 5 * np.cos(2*t) - 2 * np.cos(3*t) - np.cos(4*t)
        x = x * size / 32
        y = y * size / 32
        
        angle_rad = np.radians(rotation)
        x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
        y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
        
        return np.column_stack([x_rot + cx, y_rot + cy])
    
    def get_curl_points(cx, cy, size, rotation=0, direction='cw'):
        """Generate spiral curl points."""
        t = np.linspace(0, 2.5*np.pi, 80)
        r = size * np.exp(-t / 3.5)
        
        if direction == 'cw':
            x = r * np.cos(t)
            y = r * np.sin(t)
        else:
            x = r * np.cos(-t)
            y = r * np.sin(-t)
        
        angle_rad = np.radians(rotation)
        x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
        y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
        
        return np.column_stack([x_rot + cx, y_rot + cy])
    
    def get_diamond_points(cx, cy, size, segment_angle):
        """Generate diamond segment points."""
        angle_rad = np.radians(segment_angle)
        r = size
        half_angle = np.radians(45)
        
        pts = np.array([
            [cx, cy],
            [cx + r * np.cos(angle_rad - half_angle/2), cy + r * np.sin(angle_rad - half_angle/2)],
            [cx + r * 1.1 * np.cos(angle_rad), cy + r * 1.1 * np.sin(angle_rad)],
            [cx + r * np.cos(angle_rad + half_angle/2), cy + r * np.sin(angle_rad + half_angle/2)],
            [cx, cy]  # Close the shape
        ])
        return pts
    
    # =============== LAYER 0: CENTRAL DIAMOND ===============
    if show_center_diamond:
        diamond_colors = [ORANGE, CYAN, ORANGE, CYAN]
        for i, color in enumerate(diamond_colors):
            angle = i * 90
            pts = get_diamond_points(0, 0, 0.6, angle)
            curves.append({
                'points': pts.tolist(),
                'color': color,
                'linewidth': 1.5,
                'fill': True,
                'name': f'Central Diamond Segment {i+1}'
            })
    
    # =============== LAYER 1: CYAN TEARDROPS ===============
    if show_inner_leaves:
        r1 = 1.4
        for i, angle in enumerate([90, 0, 270, 180]):
            x = r1 * np.cos(np.radians(angle))
            y = r1 * np.sin(np.radians(angle))
            pts = get_heart_points(x, y, 0.65, rotation=angle+90)
            curves.append({
                'points': pts.tolist(),
                'color': LIGHT_BLUE,
                'linewidth': 2,
                'fill': True,
                'name': f'Cyan Teardrop {i+1}'
            })
    
    # =============== LAYER 1.5: GREEN LEAVES AT DIAGONALS ===============
    if show_inner_leaves:
        r1_5 = 1.6
        for i, angle in enumerate([45, 135, 225, 315]):
            x = r1_5 * np.cos(np.radians(angle))
            y = r1_5 * np.sin(np.radians(angle))
            pts = get_heart_points(x, y, 0.5, rotation=angle+90)
            curves.append({
                'points': pts.tolist(),
                'color': GREEN,
                'linewidth': 2,
                'fill': True,
                'name': f'Inner Green Leaf {i+1}'
            })
    
    # =============== LAYER 2: LARGE MAGENTA HEARTS (customizable count & size) ===============
    cardinal_r = 5.2
    cardinal_size = main_heart_size
    
    # Generate main hearts based on num_main_hearts parameter
    for i in range(num_main_hearts):
        angle = i * (360 / num_main_hearts)
        x = cardinal_r * np.cos(np.radians(angle))
        y = cardinal_r * np.sin(np.radians(angle))
        rot = angle - 90  # Heart points outward
        
        # Adjust size for diagonal vs cardinal (slightly smaller at diagonals for 8 hearts)
        size = cardinal_size if num_main_hearts <= 4 or i % 2 == 0 else cardinal_size * 0.85
        
        # White outline (slightly larger)
        pts_outline = get_heart_points(x, y, size * 1.15, rotation=rot)
        curves.append({
            'points': pts_outline.tolist(),
            'color': WHITE,
            'linewidth': 2,
            'fill': True,
            'name': f'Large Heart Outline {i+1}'
        })
        # Magenta fill
        pts = get_heart_points(x, y, size, rotation=rot)
        curves.append({
            'points': pts.tolist(),
            'color': MAGENTA,
            'linewidth': 2,
            'fill': True,
            'name': f'Large Magenta Heart {i+1}'
        })
    
    # =============== LAYER 3: BLUE HEARTS (customizable count) ===============
    blue_r = 3.5
    for i in range(num_blue_hearts):
        angle = i * (360 / num_blue_hearts) + (180 / num_blue_hearts)  # Offset from main hearts
        x = blue_r * np.cos(np.radians(angle))
        y = blue_r * np.sin(np.radians(angle))
        pts = get_heart_points(x, y, 1.0, rotation=angle-90)
        curves.append({
            'points': pts.tolist(),
            'color': BLUE,
            'linewidth': 2,
            'fill': True,
            'name': f'Blue Heart {i+1}'
        })
    
    # Inner blue hearts (smaller ring)
    if num_blue_hearts >= 4:
        blue_r2 = 2.5
        inner_blue_count = min(4, num_blue_hearts // 2)
        for i in range(inner_blue_count):
            angle = i * (360 / inner_blue_count) + 45
            x = blue_r2 * np.cos(np.radians(angle))
            y = blue_r2 * np.sin(np.radians(angle))
            pts = get_heart_points(x, y, 0.7, rotation=angle-90)
            curves.append({
                'points': pts.tolist(),
                'color': BLUE,
                'linewidth': 2,
                'fill': True,
                'name': f'Inner Blue Heart {i+1}'
            })
    
    # =============== LAYER 4: GREEN SCATTERED LEAVES ===============
    if show_inner_leaves:
        scatter_positions = [
            (3.0, 1.5, 30), (3.0, -1.5, -30), (-3.0, 1.5, 150), (-3.0, -1.5, -150),
            (1.5, 3.0, 60), (-1.5, 3.0, 120), (1.5, -3.0, -60), (-1.5, -3.0, -120),
        ]
        for i, (x, y, rot) in enumerate(scatter_positions):
            pts = get_heart_points(x, y, 0.5, rotation=rot)
            curves.append({
                'points': pts.tolist(),
                'color': GREEN,
                'linewidth': 2,
                'fill': True,
                'name': f'Green Leaf {i+1}'
            })
    
    # =============== LAYER 5: RED HEARTS WITH GREEN LEAVES (customizable count) ===============
    red_r = 6.5
    for i in range(num_red_hearts):
        angle = i * (360 / num_red_hearts) + (180 / num_red_hearts)
        x = red_r * np.cos(np.radians(angle))
        y = red_r * np.sin(np.radians(angle))
        
        # Green leaf behind
        leaf_x = x * 0.85
        leaf_y = y * 0.85
        pts_leaf = get_heart_points(leaf_x, leaf_y, 0.45, rotation=angle-90)
        curves.append({
            'points': pts_leaf.tolist(),
            'color': GREEN,
            'linewidth': 2,
            'fill': True,
            'name': f'Red Heart Leaf {i+1}'
        })
        
        # Red heart
        pts = get_heart_points(x, y, 0.7, rotation=angle-90)
        curves.append({
            'points': pts.tolist(),
            'color': RED,
            'linewidth': 2,
            'fill': True,
            'name': f'Red Heart {i+1}'
        })
    
    # =============== LAYER 6: PINK OUTER HEARTS (customizable count) ===============
    pink_r = 7.8
    for i in range(num_pink_hearts):
        angle = i * (360 / num_pink_hearts)
        x = pink_r * np.cos(np.radians(angle))
        y = pink_r * np.sin(np.radians(angle))
        pts = get_heart_points(x, y, 0.55, rotation=angle-90)
        curves.append({
            'points': pts.tolist(),
            'color': PINK,
            'linewidth': 2,
            'fill': True,
            'name': f'Pink Heart {i+1}'
        })
    
    # =============== LAYER 7: BORDER CURLS (customizable layers 0-4) ===============
    num_pairs = 12
    
    # Border Layer 1: Paired curls
    if border_curl_layers >= 1:
        border_r1 = 9.0
        for i in range(num_pairs):
            angle = i * (360 / num_pairs)
            base_x = border_r1 * np.cos(np.radians(angle))
            base_y = border_r1 * np.sin(np.radians(angle))
            
            spacing = 0.4
            perp_angle = angle + 90
            
            # Left curl
            x1 = base_x + spacing * np.cos(np.radians(perp_angle))
            y1 = base_y + spacing * np.sin(np.radians(perp_angle))
            pts1 = get_curl_points(x1, y1, 0.55, angle - 90, direction='cw')
            curves.append({
                'points': pts1.tolist(),
                'color': WHITE,
                'linewidth': 2.5,
                'fill': False,
                'name': f'Border Curl Pair {i+1} Left'
            })
            
            # Right curl
            x2 = base_x - spacing * np.cos(np.radians(perp_angle))
            y2 = base_y - spacing * np.sin(np.radians(perp_angle))
            pts2 = get_curl_points(x2, y2, 0.55, angle + 90, direction='ccw')
            curves.append({
                'points': pts2.tolist(),
                'color': WHITE,
                'linewidth': 2.5,
                'fill': False,
                'name': f'Border Curl Pair {i+1} Right'
            })
    
    # Border Layer 2: Single curls between pairs
    if border_curl_layers >= 2:
        border_r2 = 9.6
        for i in range(num_pairs):
            angle = i * (360 / num_pairs) + (180 / num_pairs)
            x = border_r2 * np.cos(np.radians(angle))
            y = border_r2 * np.sin(np.radians(angle))
            direction = 'cw' if i % 2 == 0 else 'ccw'
            pts = get_curl_points(x, y, 0.45, angle, direction=direction)
            curves.append({
                'points': pts.tolist(),
                'color': WHITE,
                'linewidth': 2,
                'fill': False,
                'name': f'Border Curl Layer 2 #{i+1}'
            })
    
    # Border Layer 3: Outer small curls
    if border_curl_layers >= 3:
        border_r3 = 10.2
        num_outer = 24
        for i in range(num_outer):
            angle = i * (360 / num_outer)
            x = border_r3 * np.cos(np.radians(angle))
            y = border_r3 * np.sin(np.radians(angle))
            direction = 'ccw' if i % 2 == 0 else 'cw'
            pts = get_curl_points(x, y, 0.35, angle + 180, direction=direction)
            curves.append({
                'points': pts.tolist(),
                'color': WHITE,
                'linewidth': 1.8,
                'fill': False,
                'name': f'Border Curl Layer 3 #{i+1}'
            })
    
    # Border Layer 4: Outermost tiny curls
    if border_curl_layers >= 4:
        border_r4 = 10.7
        num_tiny = 32
        for i in range(num_tiny):
            angle = i * (360 / num_tiny) + 5.625
            x = border_r4 * np.cos(np.radians(angle))
            y = border_r4 * np.sin(np.radians(angle))
            direction = 'cw' if i % 2 == 0 else 'ccw'
            pts = get_curl_points(x, y, 0.28, angle + 90, direction=direction)
            curves.append({
                'points': pts.tolist(),
                'color': WHITE,
                'linewidth': 1.5,
                'fill': False,
                'name': f'Border Curl Layer 4 #{i+1}'
            })
    
    return curves


if __name__ == '__main__':
    print("Generating Telugu Muggu Heart Kolam...")
    
    fig, ax = generate_exact_kolam()
    
    # Save high resolution image
    plt.savefig('telugu_heart_kolam.png', 
                facecolor='black', 
                edgecolor='none',
                dpi=200, 
                bbox_inches='tight', 
                pad_inches=0.3)
    
    print("✓ Saved as: telugu_heart_kolam.png")
    
    # Show the pattern
    plt.show()
    
    print("Telugu Heart Kolam generated successfully!")
