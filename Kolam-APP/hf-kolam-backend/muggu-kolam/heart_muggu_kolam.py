"""
Telugu Muggu/Kolam Generator - Heart Pattern (27 dots - 9 pattern)
Generates the EXACT kolam pattern with hearts as shown in the reference image.
Pattern: 27 చుక్కలు, 9 వచ్చే వరకు (27 dots, reducing to 9)

Features:
- Large magenta hearts at 8 positions (4 cardinal + 4 diagonal)
- Blue hearts between the large hearts
- Green leaf shapes
- Red hearts with green accents at outer positions
- Small pink hearts at corners
- Central diamond with orange and cyan
- Decorative white curls around edges
- Black background
"""

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, FancyBboxPatch, Circle, PathPatch, Wedge
from matplotlib.path import Path
from matplotlib.collections import PatchCollection
import matplotlib.transforms as transforms


def draw_heart(ax, cx, cy, size, color, rotation=0, outline_color='white', outline_width=3):
    """
    Draw a heart shape with white outline at the specified position.
    """
    t = np.linspace(0, 2*np.pi, 200)
    
    # Parametric heart curve
    x = 16 * np.sin(t)**3
    y = 13 * np.cos(t) - 5 * np.cos(2*t) - 2 * np.cos(3*t) - np.cos(4*t)
    
    # Scale
    x = x * size / 32
    y = y * size / 32
    
    # Rotate
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    # Translate
    x_final = x_rot + cx
    y_final = y_rot + cy
    
    # Draw white outline first
    ax.fill(x_final, y_final, color=outline_color, zorder=2)
    
    # Draw inner colored heart
    x_inner = x * 0.85
    y_inner = y * 0.85
    x_rot_inner = x_inner * np.cos(angle_rad) - y_inner * np.sin(angle_rad)
    y_rot_inner = x_inner * np.sin(angle_rad) + y_inner * np.cos(angle_rad)
    ax.fill(x_rot_inner + cx, y_rot_inner + cy, color=color, zorder=3)


def draw_small_heart(ax, cx, cy, size, color, rotation=0, with_outline=False, outline_color='white'):
    """Draw a smaller heart, optionally with outline."""
    t = np.linspace(0, 2*np.pi, 150)
    x = 16 * np.sin(t)**3
    y = 13 * np.cos(t) - 5 * np.cos(2*t) - 2 * np.cos(3*t) - np.cos(4*t)
    
    x = x * size / 32
    y = y * size / 32
    
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    if with_outline:
        ax.fill(x_rot + cx, y_rot + cy, color=outline_color, zorder=2)
        x_inner = x * 0.82
        y_inner = y * 0.82
        x_rot_inner = x_inner * np.cos(angle_rad) - y_inner * np.sin(angle_rad)
        y_rot_inner = x_inner * np.sin(angle_rad) + y_inner * np.cos(angle_rad)
        ax.fill(x_rot_inner + cx, y_rot_inner + cy, color=color, zorder=3)
    else:
        ax.fill(x_rot + cx, y_rot + cy, color=color, zorder=3)


def draw_curl(ax, cx, cy, size, direction='right', color='white', rotation=0):
    """
    Draw a decorative curl/swirl.
    
    Args:
        ax: matplotlib axes
        cx, cy: starting position
        size: size of the curl
        direction: 'right' or 'left'
        color: line color
        rotation: additional rotation in degrees
    """
    # Spiral curl
    t = np.linspace(0, 2.5*np.pi, 100)
    
    if direction == 'right':
        r = size * (1 - t/(4*np.pi))
        x = r * np.cos(t)
        y = r * np.sin(t)
    else:
        r = size * (1 - t/(4*np.pi))
        x = -r * np.cos(t)
        y = r * np.sin(t)
    
    # Rotate
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    ax.plot(x_rot + cx, y_rot + cy, color=color, linewidth=2, zorder=4)


def draw_leaf(ax, cx, cy, size, color, rotation=0):
    """Draw a leaf/petal shape."""
    t = np.linspace(0, 2*np.pi, 100)
    
    # Leaf shape
    x = size * np.sin(t)
    y = size * np.sin(t) * np.cos(t) * 2
    
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    ax.fill(x_rot + cx, y_rot + cy, color=color, zorder=3)


def draw_teardrop(ax, cx, cy, size, color, rotation=0):
    """Draw a teardrop/paisley shape."""
    t = np.linspace(0, 2*np.pi, 100)
    
    # Teardrop shape
    r = size * (1 - np.sin(t))
    x = r * np.cos(t) * 0.5
    y = r * np.sin(t) * 0.5
    
    angle_rad = np.radians(rotation)
    x_rot = x * np.cos(angle_rad) - y * np.sin(angle_rad)
    y_rot = x * np.sin(angle_rad) + y * np.cos(angle_rad)
    
    ax.fill(x_rot + cx, y_rot + cy, color=color, zorder=3)


def draw_diamond_center(ax, cx, cy, size):
    """Draw the central diamond motif with multiple colors."""
    # Central small diamond with colors
    colors = ['#FF6600', '#00BFFF', '#FF6600', '#00BFFF']  # Orange and blue
    
    for i, color in enumerate(colors):
        angle = i * 90 + 45
        angle_rad = np.radians(angle)
        
        # Small triangle pointing outward
        dx = size * 0.4 * np.cos(angle_rad)
        dy = size * 0.4 * np.sin(angle_rad)
        
        # Triangle vertices
        points = [
            [cx, cy],
            [cx + dx - size*0.15*np.sin(angle_rad), cy + dy + size*0.15*np.cos(angle_rad)],
            [cx + dx + size*0.15*np.sin(angle_rad), cy + dy - size*0.15*np.cos(angle_rad)]
        ]
        
        triangle = Polygon(points, closed=True, facecolor=color, edgecolor='white', linewidth=1, zorder=4)
        ax.add_patch(triangle)


def generate_heart_kolam():
    """Generate the complete heart kolam pattern."""
    
    # Create figure with black background
    fig, ax = plt.subplots(1, 1, figsize=(14, 14), facecolor='black')
    ax.set_facecolor('black')
    
    # Define colors
    PINK = '#FF69B4'      # Hot pink for large hearts
    MAGENTA = '#FF00FF'   # Magenta/pink
    BLUE = '#0066FF'      # Blue
    GREEN = '#00AA00'     # Green
    RED = '#FF0000'       # Red
    ORANGE = '#FF6600'    # Orange
    WHITE = '#FFFFFF'     # White
    LIGHT_BLUE = '#00BFFF'  # Light blue/cyan
    
    center_x, center_y = 0, 0
    
    # ============================================
    # LAYER 1: Large pink hearts at 8 positions (cardinal + diagonal)
    # ============================================
    
    # Bottom large heart (main focal point)
    draw_heart(ax, 0, -6.5, 2.8, MAGENTA, rotation=180)
    
    # Top large heart
    draw_heart(ax, 0, 6.5, 2.8, MAGENTA, rotation=0)
    
    # Left large heart
    draw_heart(ax, -6.5, 0, 2.8, MAGENTA, rotation=90)
    
    # Right large heart
    draw_heart(ax, 6.5, 0, 2.8, MAGENTA, rotation=-90)
    
    # Diagonal large hearts
    draw_heart(ax, -4.6, -4.6, 2.2, MAGENTA, rotation=135)
    draw_heart(ax, 4.6, -4.6, 2.2, MAGENTA, rotation=-135)
    draw_heart(ax, -4.6, 4.6, 2.2, MAGENTA, rotation=45)
    draw_heart(ax, 4.6, 4.6, 2.2, MAGENTA, rotation=-45)
    
    # ============================================
    # LAYER 2: Medium hearts - Second ring
    # ============================================
    
    # Blue hearts - positioned between large hearts
    draw_small_heart(ax, 0, -3.8, 1.3, BLUE, rotation=180)
    draw_small_heart(ax, 0, 3.8, 1.3, BLUE, rotation=0)
    draw_small_heart(ax, -3.8, 0, 1.3, BLUE, rotation=90)
    draw_small_heart(ax, 3.8, 0, 1.3, BLUE, rotation=-90)
    
    # Diagonal blue hearts (closer to center)
    draw_small_heart(ax, -2.7, -2.7, 1.1, BLUE, rotation=135)
    draw_small_heart(ax, 2.7, -2.7, 1.1, BLUE, rotation=-135)
    draw_small_heart(ax, -2.7, 2.7, 1.1, BLUE, rotation=45)
    draw_small_heart(ax, 2.7, 2.7, 1.1, BLUE, rotation=-45)
    
    # ============================================
    # LAYER 3: Green hearts/leaves
    # ============================================
    
    # Green elements at cardinal positions (outer)
    draw_small_heart(ax, 0, -5.2, 0.8, GREEN, rotation=0)
    draw_small_heart(ax, 0, 5.2, 0.8, GREEN, rotation=180)
    draw_small_heart(ax, -5.2, 0, 0.8, GREEN, rotation=-90)
    draw_small_heart(ax, 5.2, 0, 0.8, GREEN, rotation=90)
    
    # Green leaves/hearts in diagonal positions
    for angle in [30, 60, 120, 150, 210, 240, 300, 330]:
        dist = 4.2
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.7, GREEN, rotation=angle-90)
    
    # Inner green elements
    for angle in [45, 135, 225, 315]:
        dist = 1.8
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.6, GREEN, rotation=angle+90)
    
    # ============================================
    # LAYER 4: Red hearts at corners and edges
    # ============================================
    
    # Red hearts in outer positions
    for angle in [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]:
        dist = 7.2
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        rot = angle + 90 if angle < 180 else angle - 90
        draw_small_heart(ax, x, y, 1.0, RED, rotation=angle-90)
    
    # Red hearts at intermediate positions
    for angle in [0, 90, 180, 270]:
        dist = 8.5
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.9, RED, rotation=angle-90)
    
    # ============================================
    # LAYER 5: Small pink hearts around outer edge
    # ============================================
    
    # Small pink hearts at outer corners
    for angle in [45, 135, 225, 315]:
        dist = 8.8
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.9, PINK, rotation=angle-90)
    
    # Additional pink hearts
    for angle in [0, 90, 180, 270]:
        dist = 6.0
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        # Small decorative hearts
    
    # ============================================
    # LAYER 6: Blue accent hearts
    # ============================================
    
    # Outer blue accents
    for angle in [45, 135, 225, 315]:
        dist = 6.8
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.8, BLUE, rotation=angle+90)
    
    # ============================================
    # LAYER 7: Central diamond motif
    # ============================================
    
    draw_diamond_center(ax, 0, 0, 1.2)
    
    # ============================================
    # LAYER 8: Decorative curls/swirls around edges
    # ============================================
    
    # Draw curls at all outer positions
    curl_positions = []
    for angle in range(0, 360, 15):
        dist = 9.5
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        curl_positions.append((x, y, angle))
    
    for x, y, angle in curl_positions:
        # Determine curl direction based on position
        direction = 'right' if (angle // 45) % 2 == 0 else 'left'
        draw_curl(ax, x, y, 0.5, direction, WHITE, angle + 90)
    
    # Additional curls for more detail
    for angle in range(0, 360, 30):
        dist = 10.2
        x = dist * np.cos(np.radians(angle))
        y = dist * np.sin(np.radians(angle))
        draw_curl(ax, x, y, 0.4, 'right', WHITE, angle)
    
    # ============================================
    # Add title in Telugu
    # ============================================
    
    ax.text(0, 11.5, 'తెలుగువాన్ ముగ్గులు', fontsize=28, color='yellow',
            ha='center', va='center', fontweight='bold',
            fontfamily='Nirmala UI')  # Telugu font
    
    # Add pattern info
    ax.text(8, -10.5, '27 చుక్కలు\n9 వచ్చే వరకు', fontsize=14, color='white',
            ha='right', va='center', fontfamily='Nirmala UI')
    
    # ============================================
    # Final setup
    # ============================================
    
    ax.set_xlim(-12, 12)
    ax.set_ylim(-12, 12)
    ax.set_aspect('equal')
    ax.axis('off')
    
    plt.tight_layout()
    return fig, ax


def generate_exact_heart_kolam():
    """
    Generate the exact kolam pattern matching the reference image.
    This version focuses on precise placement matching the original.
    """
    
    fig, ax = plt.subplots(1, 1, figsize=(14, 14), facecolor='black')
    ax.set_facecolor('black')
    
    # Colors matching the image exactly
    MAGENTA = '#FF00FF'     # Bright magenta/pink for large hearts
    BLUE = '#0066FF'        # Bright blue
    GREEN = '#00CC00'       # Bright green
    RED = '#FF0000'         # Bright red
    ORANGE = '#FF6600'      # Orange for center
    CYAN = '#00BFFF'        # Cyan/light blue for center
    WHITE = '#FFFFFF'
    PINK = '#FF69B4'
    
    # Scale factor
    s = 1.0
    
    # ========================================
    # CENTER: Diamond with 4 colored triangles
    # ========================================
    
    # Draw center diamond pattern (orange and cyan alternating)
    center_size = 0.8
    for i, (color, angle) in enumerate([(ORANGE, 0), (CYAN, 90), (ORANGE, 180), (CYAN, 270)]):
        angle_rad = np.radians(angle + 45)
        # Create triangle
        pts = np.array([
            [0, 0],
            [center_size * np.cos(angle_rad - 0.4), center_size * np.sin(angle_rad - 0.4)],
            [center_size * np.cos(angle_rad + 0.4), center_size * np.sin(angle_rad + 0.4)]
        ])
        triangle = Polygon(pts, closed=True, facecolor=color, edgecolor=WHITE, linewidth=1, zorder=10)
        ax.add_patch(triangle)
    
    # ========================================
    # INNER RING: 4 blue hearts pointing outward
    # ========================================
    
    inner_dist = 1.8 * s
    for angle in [0, 90, 180, 270]:
        x = inner_dist * np.cos(np.radians(angle))
        y = inner_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.9*s, CYAN, rotation=angle + 180)
    
    # ========================================
    # 4 GREEN hearts at diagonals (pointing inward to center)
    # ========================================
    
    green_inner_dist = 2.0 * s
    for angle in [45, 135, 225, 315]:
        x = green_inner_dist * np.cos(np.radians(angle))
        y = green_inner_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.7*s, GREEN, rotation=angle + 180)
    
    # ========================================
    # SECOND RING: 4 Large MAGENTA hearts at cardinals
    # ========================================
    
    large_dist = 4.0 * s
    for angle in [0, 90, 180, 270]:
        x = large_dist * np.cos(np.radians(angle))
        y = large_dist * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 2.0*s, MAGENTA, rotation=angle + 180)
    
    # ========================================
    # SECOND RING: 4 Large MAGENTA hearts at diagonals  
    # ========================================
    
    diag_dist = 4.5 * s
    for angle in [45, 135, 225, 315]:
        x = diag_dist * np.cos(np.radians(angle))
        y = diag_dist * np.sin(np.radians(angle))
        draw_heart(ax, x, y, 1.8*s, MAGENTA, rotation=angle + 180)
    
    # ========================================
    # BLUE hearts - between large magenta hearts
    # ========================================
    
    blue_dist = 3.2 * s
    # 8 blue hearts at 22.5, 67.5, etc.
    for angle in [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]:
        x = blue_dist * np.cos(np.radians(angle))
        y = blue_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.9*s, BLUE, rotation=angle + 180)
    
    # ========================================
    # GREEN hearts/leaves - outer ring positions
    # ========================================
    
    green_outer_dist = 5.5 * s
    for angle in [0, 45, 90, 135, 180, 225, 270, 315]:
        x = green_outer_dist * np.cos(np.radians(angle))
        y = green_outer_dist * np.sin(np.radians(angle))
        # Alternate between pointing in and out
        rot = angle if angle % 90 == 0 else angle + 180
        draw_small_heart(ax, x, y, 0.7*s, GREEN, rotation=rot)
    
    # Additional green at intermediate angles
    green_mid_dist = 4.8 * s
    for angle in [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]:
        x = green_mid_dist * np.cos(np.radians(angle))
        y = green_mid_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.5*s, GREEN, rotation=angle)
    
    # ========================================
    # RED hearts - outer decorations
    # ========================================
    
    red_dist = 6.5 * s
    for angle in [0, 45, 90, 135, 180, 225, 270, 315]:
        x = red_dist * np.cos(np.radians(angle))
        y = red_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 1.0*s, RED, rotation=angle + 180)
    
    # More red hearts
    red_outer_dist = 7.5 * s
    for angle in [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]:
        x = red_outer_dist * np.cos(np.radians(angle))
        y = red_outer_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.8*s, RED, rotation=angle + 180)
    
    # ========================================
    # OUTER PINK hearts
    # ========================================
    
    pink_dist = 8.0 * s
    for angle in [0, 90, 180, 270]:
        x = pink_dist * np.cos(np.radians(angle))
        y = pink_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.9*s, PINK, rotation=angle + 180)
    
    # Corner pink hearts
    pink_corner_dist = 8.5 * s
    for angle in [45, 135, 225, 315]:
        x = pink_corner_dist * np.cos(np.radians(angle))
        y = pink_corner_dist * np.sin(np.radians(angle))
        draw_small_heart(ax, x, y, 0.8*s, PINK, rotation=angle + 180)
    
    # ========================================
    # DECORATIVE CURLS around the border
    # ========================================
    
    curl_dist = 9.0 * s
    
    def draw_spiral_curl(ax, cx, cy, size, angle_offset, color='white'):
        """Draw a small spiral curl."""
        t = np.linspace(0, 2*np.pi, 50)
        r = size * np.exp(-t/3)
        x = r * np.cos(t + np.radians(angle_offset))
        y = r * np.sin(t + np.radians(angle_offset))
        ax.plot(x + cx, y + cy, color=color, linewidth=2, zorder=5)
    
    # Add curls around the pattern
    for i in range(24):
        angle = i * 15
        x = curl_dist * np.cos(np.radians(angle))
        y = curl_dist * np.sin(np.radians(angle))
        draw_spiral_curl(ax, x, y, 0.5, angle + 90, WHITE)
    
    # Outer layer of curls
    curl_outer = 9.8 * s
    for i in range(16):
        angle = i * 22.5 + 11.25
        x = curl_outer * np.cos(np.radians(angle))
        y = curl_outer * np.sin(np.radians(angle))
        draw_spiral_curl(ax, x, y, 0.4, angle, WHITE)
    
    # ========================================
    # Title and info
    # ========================================
    
    ax.text(0, 11, 'తెలుగువాన్ ముగ్గులు', fontsize=26, color='yellow',
            ha='center', va='center', fontweight='bold',
            fontfamily='Nirmala UI')
    
    ax.text(8.5, -10, '27 చుక్కలు\n9 వచ్చే వరకు', fontsize=14, color='white',
            ha='right', va='center', fontfamily='Nirmala UI')
    
    # Set limits and display
    ax.set_xlim(-11, 11)
    ax.set_ylim(-11, 12)
    ax.set_aspect('equal')
    ax.axis('off')
    
    plt.tight_layout()
    return fig, ax


if __name__ == '__main__':
    # Generate the exact heart kolam
    fig, ax = generate_exact_heart_kolam()
    
    # Save the image
    plt.savefig('heart_kolam_output.png', facecolor='black', edgecolor='none', 
                dpi=150, bbox_inches='tight', pad_inches=0.5)
    
    # Display
    plt.show()
    
    print("Heart Kolam generated successfully!")
    print("Saved as: heart_kolam_output.png")
