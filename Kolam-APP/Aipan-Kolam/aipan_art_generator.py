"""
Aipan Art Generator - Mathematical Approach
============================================
Aipan is a traditional folk art from Kumaon region of Uttarakhand, India.
This program generates authentic Aipan art patterns using mathematical formulas.

Key Elements:
- Concentric circles with decorative rings
- Radial symmetry (6, 8, 12-fold)
- Sacred geometry (hexagrams, lotus petals)
- Traditional motifs (footprints, Om, Ganesha)
- Geometric border patterns
- Red background with white patterns

Author: Mathematical Aipan Art Generator
"""

import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import Polygon, Circle, Wedge, PathPatch, FancyBboxPatch
from matplotlib.path import Path
from matplotlib.collections import PatchCollection
import matplotlib.transforms as transforms
from typing import List, Tuple, Optional
import random

# Traditional Aipan Colors
AIPAN_RED = '#8B0000'  # Dark red / Maroon
AIPAN_DEEP_RED = '#6B0F1A'  # Deeper red
AIPAN_WHITE = '#FFFEF0'  # Cream white
AIPAN_YELLOW = '#DAA520'  # Golden yellow for accents
AIPAN_ORANGE = '#FF8C00'  # Orange accents


class AipanArtGenerator:
    """
    Mathematical generator for authentic Aipan art patterns.
    Uses polar coordinates, trigonometry, and geometric transformations.
    """
    
    def __init__(self, size: int = 1000, background_color: str = AIPAN_RED):
        self.size = size
        self.background_color = background_color
        self.fig = None
        self.ax = None
        self.center = (0, 0)
        
    def setup_canvas(self, figsize: Tuple[int, int] = (12, 12)):
        """Initialize the matplotlib canvas with Aipan background."""
        self.fig, self.ax = plt.subplots(figsize=figsize)
        self.ax.set_xlim(-1.2, 1.2)
        self.ax.set_ylim(-1.2, 1.2)
        self.ax.set_aspect('equal')
        self.ax.set_facecolor(self.background_color)
        self.fig.patch.set_facecolor(self.background_color)
        self.ax.axis('off')
        return self.ax
    
    # ==================== BASIC GEOMETRIC PRIMITIVES ====================
    
    def draw_circle(self, center: Tuple[float, float], radius: float, 
                    color: str = AIPAN_WHITE, fill: bool = False, 
                    linewidth: float = 2):
        """Draw a circle at given center with specified radius."""
        circle = Circle(center, radius, fill=fill, 
                       facecolor=color if fill else 'none',
                       edgecolor=color, linewidth=linewidth)
        self.ax.add_patch(circle)
        
    def draw_dot(self, center: Tuple[float, float], radius: float = 0.015,
                 color: str = AIPAN_WHITE):
        """Draw a filled dot."""
        self.draw_circle(center, radius, color, fill=True)
        
    def draw_concentric_circles(self, center: Tuple[float, float], 
                                 radii: List[float], color: str = AIPAN_WHITE,
                                 linewidth: float = 1.5):
        """Draw multiple concentric circles."""
        for r in radii:
            self.draw_circle(center, r, color, linewidth=linewidth)
    
    # ==================== DOT PATTERNS ====================
    
    def draw_dot_ring(self, center: Tuple[float, float], radius: float,
                      num_dots: int, dot_radius: float = 0.012,
                      color: str = AIPAN_WHITE, start_angle: float = 0):
        """
        Draw dots arranged in a circle.
        Mathematical formula: (x, y) = (r*cos(θ), r*sin(θ)) for θ in [0, 2π]
        """
        for i in range(num_dots):
            angle = start_angle + 2 * np.pi * i / num_dots
            x = center[0] + radius * np.cos(angle)
            y = center[1] + radius * np.sin(angle)
            self.draw_dot((x, y), dot_radius, color)
    
    def draw_dot_line(self, start: Tuple[float, float], end: Tuple[float, float],
                      num_dots: int, dot_radius: float = 0.01,
                      color: str = AIPAN_WHITE):
        """Draw dots along a line."""
        for i in range(num_dots):
            t = i / (num_dots - 1) if num_dots > 1 else 0
            x = start[0] + t * (end[0] - start[0])
            y = start[1] + t * (end[1] - start[1])
            self.draw_dot((x, y), dot_radius, color)
    
    # ==================== PETAL AND LEAF PATTERNS ====================
    
    def draw_petal(self, center: Tuple[float, float], angle: float,
                   length: float, width: float, color: str = AIPAN_WHITE,
                   fill: bool = True):
        """
        Draw a single petal using Bezier curves.
        Petals are teardrop/leaf shaped elements.
        """
        # Create petal path using quadratic Bezier
        t = np.linspace(0, 1, 50)
        
        # Petal shape using parametric equations
        # Width varies sinusoidally along length
        petal_x = length * t
        petal_y = width * np.sin(np.pi * t) * (1 - 0.3 * t)  # Taper towards tip
        
        # Rotate and translate
        cos_a, sin_a = np.cos(angle), np.sin(angle)
        rot_x = petal_x * cos_a - petal_y * sin_a + center[0]
        rot_y = petal_x * sin_a + petal_y * cos_a + center[1]
        
        # Create symmetric petal (top and bottom)
        petal_y_neg = -petal_y
        rot_x_neg = petal_x * cos_a - petal_y_neg * sin_a + center[0]
        rot_y_neg = petal_x * sin_a + petal_y_neg * cos_a + center[1]
        
        # Combine paths
        vertices = np.column_stack([
            np.concatenate([rot_x, rot_x_neg[::-1]]),
            np.concatenate([rot_y, rot_y_neg[::-1]])
        ])
        
        polygon = Polygon(vertices, closed=True, fill=fill,
                         facecolor=color if fill else 'none',
                         edgecolor=color, linewidth=1.5)
        self.ax.add_patch(polygon)
    
    def draw_petal_ring(self, center: Tuple[float, float], radius: float,
                        num_petals: int, petal_length: float, petal_width: float,
                        color: str = AIPAN_WHITE, fill: bool = True,
                        start_angle: float = 0):
        """Draw petals arranged radially around a center."""
        for i in range(num_petals):
            angle = start_angle + 2 * np.pi * i / num_petals
            petal_center = (center[0] + radius * np.cos(angle),
                          center[1] + radius * np.sin(angle))
            self.draw_petal(petal_center, angle, petal_length, petal_width, color, fill)
    
    def draw_lotus_petal(self, center: Tuple[float, float], angle: float,
                         inner_radius: float, outer_radius: float,
                         color: str = AIPAN_WHITE, fill: bool = False):
        """
        Draw a lotus petal with characteristic pointed tip and rounded base.
        Uses polar equation for petal shape.
        """
        # Petal angular width
        petal_width = np.pi / 8
        
        # Create petal outline
        t = np.linspace(-petal_width, petal_width, 50)
        
        # Radius varies to create petal shape
        # r(θ) = a + b*cos(n*θ) - rose curve inspired
        r = inner_radius + (outer_radius - inner_radius) * np.cos(t * np.pi / (2 * petal_width)) ** 2
        
        # Convert to Cartesian
        x = r * np.cos(angle + t) + center[0]
        y = r * np.sin(angle + t) + center[1]
        
        # Close the petal at inner radius
        inner_t = np.linspace(petal_width, -petal_width, 20)
        inner_x = inner_radius * np.cos(angle + inner_t) + center[0]
        inner_y = inner_radius * np.sin(angle + inner_t) + center[1]
        
        vertices = np.column_stack([
            np.concatenate([x, inner_x]),
            np.concatenate([y, inner_y])
        ])
        
        polygon = Polygon(vertices, closed=True, fill=fill,
                         facecolor=color if fill else 'none',
                         edgecolor=color, linewidth=1.5)
        self.ax.add_patch(polygon)
    
    def draw_lotus_ring(self, center: Tuple[float, float], inner_radius: float,
                        outer_radius: float, num_petals: int,
                        color: str = AIPAN_WHITE, fill: bool = False,
                        start_angle: float = 0):
        """Draw a ring of lotus petals."""
        for i in range(num_petals):
            angle = start_angle + 2 * np.pi * i / num_petals
            self.draw_lotus_petal(center, angle, inner_radius, outer_radius, color, fill)
    
    # ==================== GEOMETRIC PATTERNS ====================
    
    def draw_hexagram(self, center: Tuple[float, float], radius: float,
                      color: str = AIPAN_WHITE, linewidth: float = 2):
        """
        Draw a hexagram (Star of David) - common in Aipan art.
        Two overlapping equilateral triangles.
        """
        # First triangle (pointing up)
        for start_angle in [np.pi/2, np.pi/2 + np.pi]:
            vertices = []
            for i in range(3):
                angle = start_angle + 2 * np.pi * i / 3
                vertices.append([
                    center[0] + radius * np.cos(angle),
                    center[1] + radius * np.sin(angle)
                ])
            triangle = Polygon(vertices, closed=True, fill=False,
                             edgecolor=color, linewidth=linewidth)
            self.ax.add_patch(triangle)
    
    def draw_triangle(self, center: Tuple[float, float], radius: float,
                      angle: float = np.pi/2, color: str = AIPAN_WHITE,
                      fill: bool = False, linewidth: float = 2):
        """Draw an equilateral triangle."""
        vertices = []
        for i in range(3):
            a = angle + 2 * np.pi * i / 3
            vertices.append([
                center[0] + radius * np.cos(a),
                center[1] + radius * np.sin(a)
            ])
        triangle = Polygon(vertices, closed=True, fill=fill,
                          facecolor=color if fill else 'none',
                          edgecolor=color, linewidth=linewidth)
        self.ax.add_patch(triangle)
    
    def draw_spiral(self, center: Tuple[float, float], start_radius: float,
                    end_radius: float, num_turns: float = 2,
                    color: str = AIPAN_WHITE, linewidth: float = 2):
        """
        Draw a spiral using Archimedean spiral equation.
        r = a + b*θ
        """
        theta = np.linspace(0, num_turns * 2 * np.pi, 200)
        r = start_radius + (end_radius - start_radius) * theta / (num_turns * 2 * np.pi)
        x = center[0] + r * np.cos(theta)
        y = center[1] + r * np.sin(theta)
        self.ax.plot(x, y, color=color, linewidth=linewidth)
    
    def draw_spiral_ring(self, center: Tuple[float, float], radius: float,
                         num_spirals: int, spiral_size: float = 0.05,
                         color: str = AIPAN_WHITE, outward: bool = True):
        """Draw spirals arranged in a ring."""
        for i in range(num_spirals):
            angle = 2 * np.pi * i / num_spirals
            spiral_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            if outward:
                self.draw_spiral(spiral_center, 0.005, spiral_size, 1.5, color, 1.5)
            else:
                self.draw_spiral(spiral_center, spiral_size, 0.005, 1.5, color, 1.5)
    
    # ==================== BORDER PATTERNS ====================
    
    def draw_zigzag_border(self, inner_radius: float, outer_radius: float,
                           num_zigs: int, color: str = AIPAN_WHITE,
                           linewidth: float = 2):
        """
        Draw a zigzag border pattern.
        Common in Aipan art borders.
        """
        mid_radius = (inner_radius + outer_radius) / 2
        amplitude = (outer_radius - inner_radius) / 2
        
        angles = np.linspace(0, 2 * np.pi, num_zigs * 2 + 1)
        radii = [mid_radius + amplitude * (1 if i % 2 == 0 else -1) for i in range(len(angles))]
        
        x = [r * np.cos(a) for r, a in zip(radii, angles)]
        y = [r * np.sin(a) for r, a in zip(radii, angles)]
        
        self.ax.plot(x, y, color=color, linewidth=linewidth)
    
    def draw_diamond_border(self, radius: float, num_diamonds: int,
                            diamond_size: float, color: str = AIPAN_WHITE,
                            fill: bool = False):
        """Draw diamonds arranged in a circular border."""
        for i in range(num_diamonds):
            angle = 2 * np.pi * i / num_diamonds
            center = (radius * np.cos(angle), radius * np.sin(angle))
            
            # Diamond vertices
            vertices = [
                [center[0] + diamond_size * np.cos(angle), 
                 center[1] + diamond_size * np.sin(angle)],
                [center[0] + diamond_size * 0.5 * np.cos(angle + np.pi/2),
                 center[1] + diamond_size * 0.5 * np.sin(angle + np.pi/2)],
                [center[0] + diamond_size * np.cos(angle + np.pi),
                 center[1] + diamond_size * np.sin(angle + np.pi)],
                [center[0] + diamond_size * 0.5 * np.cos(angle - np.pi/2),
                 center[1] + diamond_size * 0.5 * np.sin(angle - np.pi/2)]
            ]
            
            diamond = Polygon(vertices, closed=True, fill=fill,
                            facecolor=color if fill else 'none',
                            edgecolor=color, linewidth=1.5)
            self.ax.add_patch(diamond)
    
    def draw_square_border(self, size: float, border_width: float,
                           color: str = AIPAN_WHITE, pattern: str = 'dots'):
        """Draw a decorative square border."""
        # Outer and inner squares
        outer = size
        inner = size - border_width
        
        # Draw border rectangles
        for s, lw in [(outer, 2), (inner, 2)]:
            rect = plt.Rectangle((-s, -s), 2*s, 2*s, fill=False,
                                edgecolor=color, linewidth=lw)
            self.ax.add_patch(rect)
        
        if pattern == 'dots':
            # Add dots along the border
            num_dots_per_side = int(20 * size)
            for side in range(4):
                angle = side * np.pi / 2
                mid_radius = (outer + inner) / 2
                for i in range(num_dots_per_side):
                    t = -size + 2 * size * i / (num_dots_per_side - 1)
                    if side == 0:  # Top
                        self.draw_dot((t, mid_radius), 0.01, color)
                    elif side == 1:  # Right
                        self.draw_dot((mid_radius, t), 0.01, color)
                    elif side == 2:  # Bottom
                        self.draw_dot((t, -mid_radius), 0.01, color)
                    else:  # Left
                        self.draw_dot((-mid_radius, t), 0.01, color)
    
    def draw_floral_border(self, size: float, num_flowers: int,
                           color: str = AIPAN_WHITE):
        """Draw floral motifs along a square border."""
        # Four-petal flower at each position
        def draw_four_petal_flower(center, flower_size):
            for i in range(4):
                angle = i * np.pi / 2
                self.draw_petal(center, angle, flower_size, flower_size * 0.4, color, fill=False)
            self.draw_dot(center, flower_size * 0.15, color)
        
        spacing = 2 * size / num_flowers
        for side in range(4):
            for i in range(num_flowers):
                t = -size + spacing * (i + 0.5)
                if side == 0:  # Top
                    draw_four_petal_flower((t, size), 0.04)
                elif side == 1:  # Right
                    draw_four_petal_flower((size, -t), 0.04)
                elif side == 2:  # Bottom
                    draw_four_petal_flower((-t, -size), 0.04)
                else:  # Left
                    draw_four_petal_flower((-size, t), 0.04)
    
    # ==================== SACRED SYMBOLS ====================
    
    def draw_om_symbol(self, center: Tuple[float, float], size: float,
                       color: str = AIPAN_WHITE, linewidth: float = 3):
        """
        Draw the Om (ॐ) symbol - sacred Hindu symbol.
        Uses Bezier curves to approximate the shape.
        """
        cx, cy = center
        s = size
        
        # Om is complex - we'll use a simplified artistic version
        # Main body (3-like shape)
        t = np.linspace(0, 2*np.pi, 100)
        
        # Lower loop
        x1 = cx + s * 0.3 * np.cos(t) - s * 0.2
        y1 = cy + s * 0.25 * np.sin(t) - s * 0.3
        self.ax.plot(x1[:50], y1[:50], color=color, linewidth=linewidth)
        
        # Upper loop
        x2 = cx + s * 0.25 * np.cos(t) + s * 0.15
        y2 = cy + s * 0.2 * np.sin(t) + s * 0.1
        self.ax.plot(x2[25:75], y2[25:75], color=color, linewidth=linewidth)
        
        # Top curve with dot
        arc_t = np.linspace(0, np.pi, 50)
        x3 = cx + s * 0.15 * np.cos(arc_t) + s * 0.3
        y3 = cy + s * 0.15 * np.sin(arc_t) + s * 0.35
        self.ax.plot(x3, y3, color=color, linewidth=linewidth)
        
        # Crescent moon
        moon_t = np.linspace(0.2*np.pi, 0.8*np.pi, 30)
        x4 = cx + s * 0.12 * np.cos(moon_t) + s * 0.35
        y4 = cy + s * 0.08 * np.sin(moon_t) + s * 0.55
        self.ax.plot(x4, y4, color=color, linewidth=linewidth)
        
        # Dot (bindu)
        self.draw_dot((cx + s * 0.35, cy + s * 0.7), s * 0.05, color)
    
    def draw_footprints(self, center: Tuple[float, float], size: float,
                        color: str = AIPAN_WHITE, angle: float = 0):
        """
        Draw Laxmi's footprints (Charan Paduka) - auspicious symbol.
        Pair of stylized feet.
        """
        cx, cy = center
        s = size
        
        for side in [-1, 1]:  # Left and right foot
            foot_cx = cx + side * s * 0.25
            
            # Foot outline (oval)
            t = np.linspace(0, 2*np.pi, 50)
            foot_x = foot_cx + s * 0.18 * np.cos(t)
            foot_y = cy + s * 0.35 * np.sin(t)
            
            # Rotate
            cos_a, sin_a = np.cos(angle), np.sin(angle)
            rot_x = cos_a * (foot_x - cx) - sin_a * (foot_y - cy) + cx
            rot_y = sin_a * (foot_x - cx) + cos_a * (foot_y - cy) + cy
            
            self.ax.fill(rot_x, rot_y, color=color)
            
            # Toes (5 small circles)
            for i in range(5):
                toe_angle = np.pi/2 + (i - 2) * 0.25
                toe_x = foot_cx + s * 0.12 * np.cos(toe_angle) * (1 - abs(i-2)*0.1)
                toe_y = cy + s * 0.4 + s * 0.08 * (1 - abs(i-2)*0.15)
                
                # Rotate
                rot_toe_x = cos_a * (toe_x - cx) - sin_a * (toe_y - cy) + cx
                rot_toe_y = sin_a * (toe_x - cx) + cos_a * (toe_y - cy) + cy
                
                toe_size = s * 0.06 * (1 - abs(i-2)*0.15)
                self.draw_dot((rot_toe_x, rot_toe_y), toe_size, color)
    
    def draw_swastik(self, center: Tuple[float, float], size: float,
                     color: str = AIPAN_WHITE, linewidth: float = 3):
        """Draw a Swastik symbol - ancient sacred symbol."""
        cx, cy = center
        s = size
        
        # Main cross
        self.ax.plot([cx - s, cx + s], [cy, cy], color=color, linewidth=linewidth)
        self.ax.plot([cx, cx], [cy - s, cy + s], color=color, linewidth=linewidth)
        
        # Arms (clockwise or anti-clockwise)
        arm_len = s * 0.5
        # Top arm - goes right
        self.ax.plot([cx, cx + arm_len], [cy + s, cy + s], color=color, linewidth=linewidth)
        # Right arm - goes down
        self.ax.plot([cx + s, cx + s], [cy, cy - arm_len], color=color, linewidth=linewidth)
        # Bottom arm - goes left
        self.ax.plot([cx, cx - arm_len], [cy - s, cy - s], color=color, linewidth=linewidth)
        # Left arm - goes up
        self.ax.plot([cx - s, cx - s], [cy, cy + arm_len], color=color, linewidth=linewidth)
    
    # ==================== DECORATIVE ELEMENTS ====================
    
    def draw_teardrop_ring(self, center: Tuple[float, float], radius: float,
                           num_teardrops: int, teardrop_length: float,
                           color: str = AIPAN_WHITE, outward: bool = True):
        """Draw teardrops arranged radially."""
        for i in range(num_teardrops):
            angle = 2 * np.pi * i / num_teardrops
            if outward:
                start = (center[0] + radius * np.cos(angle),
                        center[1] + radius * np.sin(angle))
                self.draw_petal(start, angle, teardrop_length, teardrop_length * 0.3, color)
            else:
                start = (center[0] + (radius + teardrop_length) * np.cos(angle),
                        center[1] + (radius + teardrop_length) * np.sin(angle))
                self.draw_petal(start, angle + np.pi, teardrop_length, teardrop_length * 0.3, color)
    
    def draw_fan_pattern(self, center: Tuple[float, float], angle: float,
                         radius: float, num_lines: int = 7,
                         color: str = AIPAN_WHITE, linewidth: float = 1):
        """Draw a fan/ray pattern emanating from a point."""
        spread = np.pi / 4  # 45-degree spread
        for i in range(num_lines):
            line_angle = angle - spread/2 + spread * i / (num_lines - 1)
            end_x = center[0] + radius * np.cos(line_angle)
            end_y = center[1] + radius * np.sin(line_angle)
            self.ax.plot([center[0], end_x], [center[1], end_y], 
                        color=color, linewidth=linewidth)
    
    def draw_fan_ring(self, center: Tuple[float, float], radius: float,
                      num_fans: int, fan_length: float, color: str = AIPAN_WHITE):
        """Draw fans arranged in a ring."""
        for i in range(num_fans):
            angle = 2 * np.pi * i / num_fans
            fan_center = (center[0] + radius * np.cos(angle),
                         center[1] + radius * np.sin(angle))
            self.draw_fan_pattern(fan_center, angle, fan_length, 7, color, 1)
    
    def draw_scallop_ring(self, center: Tuple[float, float], radius: float,
                          num_scallops: int, scallop_depth: float,
                          color: str = AIPAN_WHITE, linewidth: float = 2):
        """Draw a scalloped (wavy) ring pattern."""
        theta = np.linspace(0, 2 * np.pi, 500)
        r = radius + scallop_depth * np.sin(num_scallops * theta)
        x = center[0] + r * np.cos(theta)
        y = center[1] + r * np.sin(theta)
        self.ax.plot(x, y, color=color, linewidth=linewidth)
    
    # ==================== LINE PATTERNS (Hatching) ====================
    
    def draw_hatched_arc(self, center: Tuple[float, float], 
                         inner_radius: float, outer_radius: float,
                         start_angle: float, end_angle: float,
                         num_lines: int = 10, color: str = AIPAN_WHITE):
        """Draw hatched lines within an arc segment."""
        for i in range(num_lines):
            t = i / (num_lines - 1)
            angle = start_angle + t * (end_angle - start_angle)
            
            x1 = center[0] + inner_radius * np.cos(angle)
            y1 = center[1] + inner_radius * np.sin(angle)
            x2 = center[0] + outer_radius * np.cos(angle)
            y2 = center[1] + outer_radius * np.sin(angle)
            
            self.ax.plot([x1, x2], [y1, y2], color=color, linewidth=1)
    
    def draw_hatched_ring(self, center: Tuple[float, float],
                          inner_radius: float, outer_radius: float,
                          num_lines: int = 60, color: str = AIPAN_WHITE):
        """Draw radial hatching lines in a ring."""
        for i in range(num_lines):
            angle = 2 * np.pi * i / num_lines
            x1 = center[0] + inner_radius * np.cos(angle)
            y1 = center[1] + inner_radius * np.sin(angle)
            x2 = center[0] + outer_radius * np.cos(angle)
            y2 = center[1] + outer_radius * np.sin(angle)
            self.ax.plot([x1, x2], [y1, y2], color=color, linewidth=0.8)

    # ==================== ADVANCED DECORATIVE ELEMENTS ====================
    
    def draw_paisley(self, center: Tuple[float, float], size: float,
                     angle: float = 0, color: str = AIPAN_WHITE,
                     fill: bool = False, linewidth: float = 1.5):
        """
        Draw a paisley (mango/ambi) motif - traditional Indian design.
        Uses parametric curves for the characteristic curved teardrop shape.
        """
        t = np.linspace(0, 2*np.pi, 100)
        
        # Paisley shape using cardioid-like curve
        r = size * (1 - 0.5 * np.cos(t)) * (0.5 + 0.5 * np.sin(t/2))
        x = r * np.cos(t)
        y = r * np.sin(t) * 0.6  # Flatten slightly
        
        # Add the characteristic curl at top
        curl_t = np.linspace(0, np.pi, 30)
        curl_x = size * 0.15 * np.cos(curl_t) + size * 0.3
        curl_y = size * 0.15 * np.sin(curl_t) + size * 0.4
        
        # Rotate and translate
        cos_a, sin_a = np.cos(angle), np.sin(angle)
        rot_x = x * cos_a - y * sin_a + center[0]
        rot_y = x * sin_a + y * cos_a + center[1]
        
        if fill:
            self.ax.fill(rot_x, rot_y, color=color, alpha=0.8)
        self.ax.plot(rot_x, rot_y, color=color, linewidth=linewidth)
        
        # Inner decorative details
        for i in range(3):
            inner_r = size * (0.3 - i * 0.08)
            inner_x = inner_r * np.cos(t) * cos_a - inner_r * np.sin(t) * 0.4 * sin_a + center[0]
            inner_y = inner_r * np.cos(t) * sin_a + inner_r * np.sin(t) * 0.4 * cos_a + center[1]
            self.ax.plot(inner_x[20:80], inner_y[20:80], color=color, linewidth=0.8)

    def draw_paisley_ring(self, center: Tuple[float, float], radius: float,
                          num_paisley: int, paisley_size: float,
                          color: str = AIPAN_WHITE, outward: bool = True):
        """Draw paisleys arranged in a ring."""
        for i in range(num_paisley):
            angle = 2 * np.pi * i / num_paisley
            paisley_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            rotation = angle + (np.pi/2 if outward else -np.pi/2)
            self.draw_paisley(paisley_center, paisley_size, rotation, color)

    def draw_flower(self, center: Tuple[float, float], radius: float,
                    num_petals: int = 8, color: str = AIPAN_WHITE,
                    fill: bool = False, inner_radius: float = None):
        """
        Draw a decorative flower with specified number of petals.
        Uses rose curve mathematics: r = cos(n*θ)
        """
        if inner_radius is None:
            inner_radius = radius * 0.3
            
        theta = np.linspace(0, 2*np.pi, 300)
        r = inner_radius + (radius - inner_radius) * np.abs(np.cos(num_petals/2 * theta))
        
        x = center[0] + r * np.cos(theta)
        y = center[1] + r * np.sin(theta)
        
        if fill:
            self.ax.fill(x, y, color=color, alpha=0.3)
        self.ax.plot(x, y, color=color, linewidth=1.5)
        
        # Center dot
        self.draw_dot(center, inner_radius * 0.5, color)
        
    def draw_flower_ring(self, center: Tuple[float, float], radius: float,
                         num_flowers: int, flower_radius: float,
                         color: str = AIPAN_WHITE, petals_per_flower: int = 6):
        """Draw flowers arranged in a ring."""
        for i in range(num_flowers):
            angle = 2 * np.pi * i / num_flowers
            flower_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            self.draw_flower(flower_center, flower_radius, petals_per_flower, color)

    def draw_chain_pattern(self, center: Tuple[float, float], radius: float,
                           num_links: int, link_size: float,
                           color: str = AIPAN_WHITE, linewidth: float = 1.5):
        """Draw interlocking circles forming a chain around a ring."""
        for i in range(num_links):
            angle = 2 * np.pi * i / num_links
            link_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            self.draw_circle(link_center, link_size, color, linewidth=linewidth)

    def draw_rice_grain_ring(self, center: Tuple[float, float], radius: float,
                             num_grains: int, grain_length: float,
                             color: str = AIPAN_WHITE, radial: bool = True):
        """
        Draw rice grain (akshat) patterns - auspicious in Hindu rituals.
        Grains are small elongated ovals.
        """
        for i in range(num_grains):
            angle = 2 * np.pi * i / num_grains
            grain_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            
            # Draw elongated ellipse (rice grain)
            t = np.linspace(0, 2*np.pi, 30)
            grain_angle = angle if radial else angle + np.pi/2
            
            # Ellipse parameters
            a = grain_length  # major axis
            b = grain_length * 0.25  # minor axis
            
            x = a * np.cos(t)
            y = b * np.sin(t)
            
            # Rotate grain
            cos_g, sin_g = np.cos(grain_angle), np.sin(grain_angle)
            rot_x = x * cos_g - y * sin_g + grain_center[0]
            rot_y = x * sin_g + y * cos_g + grain_center[1]
            
            self.ax.fill(rot_x, rot_y, color=color)

    def draw_bell_pattern(self, center: Tuple[float, float], size: float,
                          angle: float = -np.pi/2, color: str = AIPAN_WHITE):
        """Draw a decorative temple bell shape."""
        t = np.linspace(0, np.pi, 50)
        
        # Bell curve (cosine based)
        x = size * 0.5 * np.sin(t)
        y = size * (np.cos(t) * 0.3 - 0.5)
        
        # Rotate
        cos_a, sin_a = np.cos(angle), np.sin(angle)
        rot_x = x * cos_a - y * sin_a + center[0]
        rot_y = x * sin_a + y * cos_a + center[1]
        
        self.ax.plot(rot_x, rot_y, color=color, linewidth=2)
        
        # Bell bottom curve
        bottom_x = np.array([-size*0.5, 0, size*0.5])
        bottom_y = np.array([-size*0.5, -size*0.65, -size*0.5])
        rot_bx = bottom_x * cos_a - bottom_y * sin_a + center[0]
        rot_by = bottom_x * sin_a + bottom_y * cos_a + center[1]
        self.ax.plot(rot_bx, rot_by, color=color, linewidth=2)
        
        # Clapper
        clapper_y = -size * 0.55
        rot_clapper_x = 0 * cos_a - clapper_y * sin_a + center[0]
        rot_clapper_y = 0 * sin_a + clapper_y * cos_a + center[1]
        self.draw_dot((rot_clapper_x, rot_clapper_y), size * 0.08, color)

    def draw_bell_ring(self, center: Tuple[float, float], radius: float,
                       num_bells: int, bell_size: float, color: str = AIPAN_WHITE):
        """Draw bells arranged in a ring pointing outward."""
        for i in range(num_bells):
            angle = 2 * np.pi * i / num_bells
            bell_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            self.draw_bell_pattern(bell_center, bell_size, angle - np.pi/2, color)

    def draw_diya_lamp(self, center: Tuple[float, float], size: float,
                       angle: float = 0, color: str = AIPAN_WHITE):
        """Draw a traditional oil lamp (diya) shape."""
        # Lamp base (bowl shape)
        t = np.linspace(0, np.pi, 50)
        x = size * np.sin(t)
        y = -size * 0.3 * np.cos(t) - size * 0.1
        
        cos_a, sin_a = np.cos(angle), np.sin(angle)
        rot_x = x * cos_a - y * sin_a + center[0]
        rot_y = x * sin_a + y * cos_a + center[1]
        
        self.ax.plot(rot_x, rot_y, color=color, linewidth=2)
        
        # Flame
        flame_t = np.linspace(0, 2*np.pi, 30)
        flame_x = size * 0.15 * np.sin(flame_t)
        flame_y = size * 0.4 * (1 + np.cos(flame_t)) * 0.5 + size * 0.2
        
        rot_fx = flame_x * cos_a - flame_y * sin_a + center[0]
        rot_fy = flame_x * sin_a + flame_y * cos_a + center[1]
        self.ax.fill(rot_fx, rot_fy, color=color, alpha=0.8)

    def draw_diya_ring(self, center: Tuple[float, float], radius: float,
                       num_diyas: int, diya_size: float, color: str = AIPAN_WHITE):
        """Draw diyas arranged in a ring."""
        for i in range(num_diyas):
            angle = 2 * np.pi * i / num_diyas
            diya_center = (
                center[0] + radius * np.cos(angle),
                center[1] + radius * np.sin(angle)
            )
            self.draw_diya_lamp(diya_center, diya_size, angle, color)

    def draw_conch_shell(self, center: Tuple[float, float], size: float,
                         angle: float = 0, color: str = AIPAN_WHITE):
        """Draw a conch shell (shankh) - sacred symbol."""
        # Spiral shell shape
        t = np.linspace(0, 3*np.pi, 100)
        r = size * 0.1 * (1 + t/np.pi)
        x = r * np.cos(t)
        y = r * np.sin(t) * 0.7
        
        cos_a, sin_a = np.cos(angle), np.sin(angle)
        rot_x = x * cos_a - y * sin_a + center[0]
        rot_y = x * sin_a + y * cos_a + center[1]
        
        self.ax.plot(rot_x, rot_y, color=color, linewidth=2)
        
        # Shell opening
        opening_t = np.linspace(-np.pi/2, np.pi/2, 30)
        opening_x = size * 0.35 * np.cos(opening_t) + size * 0.3
        opening_y = size * 0.5 * np.sin(opening_t)
        
        rot_ox = opening_x * cos_a - opening_y * sin_a + center[0]
        rot_oy = opening_x * sin_a + opening_y * cos_a + center[1]
        self.ax.plot(rot_ox, rot_oy, color=color, linewidth=2)

    def draw_kalash(self, center: Tuple[float, float], size: float,
                    color: str = AIPAN_WHITE, linewidth: float = 2):
        """Draw a sacred pot (kalash) - symbol of abundance."""
        # Pot body - full rounded pot shape
        t = np.linspace(0, 2*np.pi, 100)
        
        # Create pot shape using parametric equations
        # Wide at bottom, narrow at top (neck)
        pot_width = size * 0.4
        pot_height = size * 0.5
        
        # Use a modified ellipse that's wider at bottom
        x = pot_width * np.sin(t) * (1 + 0.2 * np.cos(t))
        y = pot_height * np.cos(t) - size * 0.1
        
        # Only draw the bottom part of the pot (the bulb)
        # From angle π/6 to 5π/6 for the visible pot body
        body_t = np.linspace(np.pi * 0.15, np.pi * 0.85, 50)
        body_x = pot_width * np.sin(body_t)
        body_y = -pot_height * np.cos(body_t) * 0.6 - size * 0.15
        
        self.ax.plot(body_x + center[0], body_y + center[1], color=color, linewidth=linewidth)
        
        # Close the bottom with a slight curve
        bottom_t = np.linspace(0, np.pi, 30)
        bottom_x = pot_width * 0.15 * np.cos(bottom_t)
        bottom_y = np.full_like(bottom_x, -size * 0.35) - size * 0.02 * np.sin(bottom_t)
        self.ax.plot(bottom_x + center[0], bottom_y + center[1], color=color, linewidth=linewidth)
        
        # Connect sides to bottom
        left_x = body_x[0]
        right_x = body_x[-1]
        self.ax.plot([center[0] + left_x, center[0] - pot_width * 0.15], 
                    [center[1] + body_y[0], center[1] - size * 0.35],
                    color=color, linewidth=linewidth)
        self.ax.plot([center[0] + right_x, center[0] + pot_width * 0.15], 
                    [center[1] + body_y[-1], center[1] - size * 0.35],
                    color=color, linewidth=linewidth)
        
        # Pot neck - vertical sides going up from pot body
        neck_bottom = body_y[len(body_y)//2] + size * 0.02
        self.ax.plot([center[0] - size*0.12, center[0] - size*0.12],
                    [center[1] + neck_bottom, center[1] + size*0.15],
                    color=color, linewidth=linewidth)
        self.ax.plot([center[0] + size*0.12, center[0] + size*0.12],
                    [center[1] + neck_bottom, center[1] + size*0.15],
                    color=color, linewidth=linewidth)
        
        # Pot rim - flared opening
        self.ax.plot([center[0] - size*0.12, center[0] - size*0.18],
                    [center[1] + size*0.15, center[1] + size*0.22],
                    color=color, linewidth=linewidth)
        self.ax.plot([center[0] + size*0.12, center[0] + size*0.18],
                    [center[1] + size*0.15, center[1] + size*0.22],
                    color=color, linewidth=linewidth)
        
        # Top rim line
        self.ax.plot([center[0] - size*0.18, center[0] + size*0.18],
                    [center[1] + size*0.22, center[1] + size*0.22],
                    color=color, linewidth=linewidth)
        
        # Coconut on top (full circle visible)
        coconut_t = np.linspace(0, 2*np.pi, 40)
        coconut_x = size * 0.10 * np.cos(coconut_t) + center[0]
        coconut_y = size * 0.08 * np.sin(coconut_t) + center[1] + size * 0.32
        self.ax.plot(coconut_x, coconut_y, color=color, linewidth=linewidth)
        
        # Coconut tuft on top
        for angle in [-0.3, 0, 0.3]:
            tuft_x = [center[0] + size * 0.02 * angle, center[0] + size * 0.05 * angle]
            tuft_y = [center[1] + size * 0.40, center[1] + size * 0.48]
            self.ax.plot(tuft_x, tuft_y, color=color, linewidth=1.5)
        
        # Mango leaves on sides
        for side in [-1, 1]:
            # Leaf curve
            leaf_t = np.linspace(0, np.pi, 25)
            leaf_x = size * 0.12 * np.sin(leaf_t) * side + center[0] + side * size * 0.08
            leaf_y = size * 0.18 * np.cos(leaf_t) + center[1] + size * 0.28
            self.ax.plot(leaf_x, leaf_y, color=color, linewidth=1.5)
        
        # Decorative bands on pot
        for band_y in [-0.05, 0.05]:
            band_t = np.linspace(np.pi * 0.2, np.pi * 0.8, 30)
            band_x = (pot_width * 0.85) * np.sin(band_t)
            band_y_pos = np.full_like(band_x, center[1] + size * band_y)
            self.ax.plot(band_x + center[0], band_y_pos, color=color, linewidth=1)

    def draw_rangoli_star(self, center: Tuple[float, float], radius: float,
                          num_points: int = 8, color: str = AIPAN_WHITE,
                          fill: bool = False, linewidth: float = 2):
        """Draw a multi-pointed star pattern common in rangoli."""
        # Outer points and inner valleys
        angles = np.linspace(0, 2*np.pi, num_points * 2 + 1)
        radii = [radius if i % 2 == 0 else radius * 0.5 for i in range(len(angles))]
        
        x = [center[0] + r * np.cos(a) for r, a in zip(radii, angles)]
        y = [center[1] + r * np.sin(a) for r, a in zip(radii, angles)]
        
        if fill:
            self.ax.fill(x, y, color=color, alpha=0.3)
        self.ax.plot(x, y, color=color, linewidth=linewidth)

    def draw_double_lotus(self, center: Tuple[float, float],
                          inner_radius: float, outer_radius: float,
                          num_petals: int = 12, color: str = AIPAN_WHITE):
        """Draw overlapping lotus petal layers for richness."""
        # Outer layer
        self.draw_lotus_ring(center, inner_radius, outer_radius, num_petals, color)
        # Inner layer (rotated)
        mid_radius = (inner_radius + outer_radius) / 2
        self.draw_lotus_ring(center, inner_radius * 0.8, mid_radius, 
                            num_petals, color, start_angle=np.pi/num_petals)

    def draw_wave_border(self, radius: float, num_waves: int,
                         wave_height: float, color: str = AIPAN_WHITE,
                         linewidth: float = 2):
        """Draw a sine wave border pattern."""
        theta = np.linspace(0, 2*np.pi, 500)
        r = radius + wave_height * np.sin(num_waves * theta)
        x = r * np.cos(theta)
        y = r * np.sin(theta)
        self.ax.plot(x, y, color=color, linewidth=linewidth)

    def draw_petal_burst(self, center: Tuple[float, float], radius: float,
                         num_petals: int, color: str = AIPAN_WHITE):
        """Draw elongated petals radiating from center."""
        for i in range(num_petals):
            angle = 2 * np.pi * i / num_petals
            self.draw_petal(center, angle, radius, radius * 0.15, color, fill=False)

    # ==================== COMPLETE AIPAN PATTERNS ====================
    
    def generate_mandala_aipan(self, style: str = 'classic'):
        """
        Generate a complete mandala-style Aipan art.
        This is the main pattern seen in traditional Aipan.
        """
        self.setup_canvas()
        center = (0, 0)
        
        if style == 'classic':
            # Outer decorative border
            self.draw_circle(center, 0.95, AIPAN_WHITE, linewidth=2)
            self.draw_dot_ring(center, 0.92, 40, 0.012)
            self.draw_zigzag_border(0.82, 0.88, 24)
            self.draw_dot_ring(center, 0.78, 36, 0.01)
            
            # Middle decorative rings
            self.draw_circle(center, 0.72, AIPAN_WHITE, linewidth=1.5)
            self.draw_teardrop_ring(center, 0.72, 16, 0.12)
            self.draw_dot_ring(center, 0.58, 24, 0.012)
            
            # Lotus petal ring
            self.draw_lotus_ring(center, 0.35, 0.55, 12)
            self.draw_circle(center, 0.35, AIPAN_WHITE, linewidth=1.5)
            self.draw_dot_ring(center, 0.32, 16, 0.01)
            
            # Inner hexagram with footprints
            self.draw_circle(center, 0.28, AIPAN_WHITE, linewidth=1.5)
            self.draw_hexagram(center, 0.22)
            
            # Central footprints
            self.draw_footprints(center, 0.12)
            
        elif style == 'om':
            # Border patterns
            self.draw_circle(center, 0.95, AIPAN_WHITE, linewidth=2)
            self.draw_scallop_ring(center, 0.88, 24, 0.03)
            self.draw_hatched_ring(center, 0.78, 0.85, 48)
            self.draw_circle(center, 0.75, AIPAN_WHITE, linewidth=1.5)
            
            # Decorative elements
            self.draw_fan_ring(center, 0.65, 12, 0.08)
            self.draw_dot_ring(center, 0.55, 24, 0.015)
            
            # Lotus ring
            self.draw_lotus_ring(center, 0.35, 0.52, 8)
            self.draw_circle(center, 0.35, AIPAN_WHITE, linewidth=1.5)
            self.draw_dot_ring(center, 0.30, 12, 0.012)
            
            # Central Om
            self.draw_circle(center, 0.25, AIPAN_WHITE, linewidth=2)
            self.draw_om_symbol(center, 0.15)
            
        elif style == 'ganesha':
            # Elaborate border
            self.draw_spiral_ring(center, 0.92, 20, 0.04)
            self.draw_circle(center, 0.88, AIPAN_WHITE, linewidth=2)
            self.draw_dot_ring(center, 0.84, 32, 0.012)
            
            # Multiple lotus rings
            self.draw_lotus_ring(center, 0.65, 0.80, 16, fill=False)
            self.draw_teardrop_ring(center, 0.55, 12, 0.08, AIPAN_YELLOW, outward=True)
            self.draw_dot_ring(center, 0.52, 24, 0.01, AIPAN_WHITE)
            
            # Inner patterns
            self.draw_lotus_ring(center, 0.35, 0.48, 10, AIPAN_WHITE)
            self.draw_circle(center, 0.35, AIPAN_WHITE, linewidth=1.5)
            self.draw_dot_ring(center, 0.30, 16, 0.012, AIPAN_YELLOW)
            
            # Center - simplified Ganesha representation (circular with trunk)
            self.draw_circle(center, 0.22, AIPAN_YELLOW, fill=True)
            self.draw_circle(center, 0.22, AIPAN_WHITE, linewidth=2)
        
        return self.fig
    
    def generate_square_aipan(self, motif: str = 'footprints'):
        """
        Generate a square Aipan art with decorative borders.
        Traditional style often seen in floor decorations.
        """
        self.setup_canvas()
        center = (0, 0)
        
        # Outer square border
        self.draw_square_border(0.95, 0.08, AIPAN_WHITE, 'dots')
        self.draw_floral_border(0.82, 10)
        
        # Inner square
        rect = plt.Rectangle((-0.75, -0.75), 1.5, 1.5, fill=False,
                            edgecolor=AIPAN_WHITE, linewidth=2)
        self.ax.add_patch(rect)
        
        # Zigzag inside the inner square
        for offset in [-0.7, 0.7]:
            # Horizontal zigzags
            x = np.linspace(-0.7, 0.7, 30)
            y = offset + 0.03 * np.sin(15 * np.pi * (x + 0.7) / 1.4)
            self.ax.plot(x, y, color=AIPAN_WHITE, linewidth=1.5)
            # Vertical zigzags
            self.ax.plot(y, x, color=AIPAN_WHITE, linewidth=1.5)
        
        # Central mandala
        self.draw_circle(center, 0.55, AIPAN_WHITE, linewidth=2)
        self.draw_dot_ring(center, 0.52, 24, 0.012)
        self.draw_lotus_ring(center, 0.35, 0.48, 12)
        self.draw_circle(center, 0.35, AIPAN_WHITE, linewidth=1.5)
        self.draw_dot_ring(center, 0.30, 16, 0.01)
        
        # Central motif
        if motif == 'footprints':
            self.draw_hexagram(center, 0.22)
            self.draw_footprints(center, 0.10)
        elif motif == 'om':
            self.draw_circle(center, 0.20, AIPAN_WHITE, linewidth=2)
            self.draw_om_symbol(center, 0.12)
        elif motif == 'swastik':
            self.draw_swastik(center, 0.15)
        
        # Corner decorations - footprints in corners
        if motif == 'footprints':
            corners = [(-0.6, -0.6), (0.6, -0.6), (-0.6, 0.6), (0.6, 0.6)]
            angles = [np.pi/4, -np.pi/4, 3*np.pi/4, -3*np.pi/4]
            for corner, angle in zip(corners, angles):
                self.draw_footprints(corner, 0.06, AIPAN_WHITE, angle)
        
        return self.fig
    
    def generate_circular_plate_aipan(self):
        """
        Generate Aipan art suitable for a circular plate/thali.
        Concentric ring design.
        """
        self.setup_canvas()
        center = (0, 0)
        
        # Outer scalloped edge
        self.draw_scallop_ring(center, 0.95, 32, 0.025)
        
        # Hatched border ring
        self.draw_circle(center, 0.90, AIPAN_WHITE, linewidth=1.5)
        self.draw_hatched_ring(center, 0.82, 0.90, 60)
        self.draw_circle(center, 0.82, AIPAN_WHITE, linewidth=1.5)
        
        # Decorative ring with fans
        self.draw_fan_ring(center, 0.72, 16, 0.08)
        self.draw_dot_ring(center, 0.65, 32, 0.01)
        
        # Lotus ring
        self.draw_circle(center, 0.60, AIPAN_WHITE, linewidth=1.5)
        self.draw_lotus_ring(center, 0.42, 0.58, 12)
        
        # Inner decorative ring
        self.draw_circle(center, 0.40, AIPAN_WHITE, linewidth=1.5)
        self.draw_dot_ring(center, 0.36, 16, 0.012)
        self.draw_hatched_ring(center, 0.28, 0.34, 24)
        self.draw_circle(center, 0.28, AIPAN_WHITE, linewidth=1.5)
        
        # Central Om
        self.draw_om_symbol(center, 0.18)
        
        return self.fig
    
    def save(self, filename: str, dpi: int = 300):
        """Save the generated Aipan art to a file."""
        if self.fig:
            self.fig.savefig(filename, dpi=dpi, facecolor=self.background_color,
                           bbox_inches='tight', pad_inches=0.1)
            print(f"Saved: {filename}")
    
    def show(self):
        """Display the generated Aipan art."""
        if self.fig:
            plt.show()


def generate_all_styles():
    """Generate multiple Aipan art variations."""
    
    # Style 1: Classic Mandala with footprints
    print("Generating Classic Mandala Aipan...")
    gen1 = AipanArtGenerator(background_color=AIPAN_RED)
    gen1.generate_mandala_aipan('classic')
    gen1.save('aipan_mandala_classic.png')
    
    # Style 2: Om-centered Mandala
    print("Generating Om Mandala Aipan...")
    gen2 = AipanArtGenerator(background_color=AIPAN_DEEP_RED)
    gen2.generate_mandala_aipan('om')
    gen2.save('aipan_mandala_om.png')
    
    # Style 3: Square Aipan with footprints
    print("Generating Square Aipan with Footprints...")
    gen3 = AipanArtGenerator(background_color=AIPAN_RED)
    gen3.generate_square_aipan('footprints')
    gen3.save('aipan_square_footprints.png')
    
    # Style 4: Square Aipan with Om
    print("Generating Square Aipan with Om...")
    gen4 = AipanArtGenerator(background_color=AIPAN_RED)
    gen4.generate_square_aipan('om')
    gen4.save('aipan_square_om.png')
    
    # Style 5: Circular Plate style
    print("Generating Circular Plate Aipan...")
    gen5 = AipanArtGenerator(background_color=AIPAN_RED)
    gen5.generate_circular_plate_aipan()
    gen5.save('aipan_circular_plate.png')
    
    # Style 6: Ganesha style
    print("Generating Ganesha Mandala Aipan...")
    gen6 = AipanArtGenerator(background_color=AIPAN_DEEP_RED)
    gen6.generate_mandala_aipan('ganesha')
    gen6.save('aipan_mandala_ganesha.png')
    
    print("\nAll Aipan art variations generated successfully!")


def interactive_demo():
    """Interactive demonstration of individual elements."""
    gen = AipanArtGenerator()
    gen.setup_canvas()
    
    # Demonstrate various elements
    gen.draw_hexagram((0, 0), 0.3)
    gen.draw_dot_ring((0, 0), 0.5, 16, 0.02)
    gen.draw_lotus_ring((0, 0), 0.55, 0.75, 8)
    gen.draw_footprints((0, 0), 0.15)
    
    gen.show()


if __name__ == "__main__":
    # Generate all Aipan art styles
    generate_all_styles()
    
    # Uncomment to show interactive demo
    # interactive_demo()
