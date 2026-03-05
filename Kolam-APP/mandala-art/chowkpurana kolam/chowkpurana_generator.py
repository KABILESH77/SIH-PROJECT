"""
Interactive Chowkpurana Rangoli Generator
Uses L-Systems, Lindenmayer Systems, IFS, and Parametric Curves
Dynamic generation based on user inputs
"""

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Circle, Wedge, Ellipse, PathPatch
from matplotlib.path import Path
from matplotlib.collections import PatchCollection, LineCollection
from dataclasses import dataclass
from typing import List, Tuple, Dict, Optional, Generator
from enum import Enum
import argparse
import os
import json
import time


# ============== L-SYSTEM ENGINE ==============

class LSystem:
    """Lindenmayer System for generating fractal patterns"""
    
    # Predefined rule sets for different patterns
    PRESETS = {
        'vine': {
            'axiom': 'X',
            'rules': {'X': 'F+[[X]-X]-F[-FX]+X', 'F': 'FF'},
            'angle': 25,
            'description': 'Organic vine/creeper pattern'
        },
        'koch_snowflake': {
            'axiom': 'F--F--F',
            'rules': {'F': 'F+F--F+F'},
            'angle': 60,
            'description': 'Koch snowflake border'
        },
        'sierpinski': {
            'axiom': 'F-G-G',
            'rules': {'F': 'F-G+F+G-F', 'G': 'GG'},
            'angle': 120,
            'description': 'Sierpinski triangle pattern'
        },
        'dragon': {
            'axiom': 'FX',
            'rules': {'X': 'X+YF+', 'Y': '-FX-Y'},
            'angle': 90,
            'description': 'Dragon curve'
        },
        'hilbert': {
            'axiom': 'A',
            'rules': {'A': '-BF+AFA+FB-', 'B': '+AF-BFB-FA+'},
            'angle': 90,
            'description': 'Space-filling Hilbert curve'
        },
        'plant': {
            'axiom': 'X',
            'rules': {'X': 'F-[[X]+X]+F[+FX]-X', 'F': 'FF'},
            'angle': 22.5,
            'description': 'Realistic plant branching'
        },
        'kolam_square': {
            'axiom': 'F+F+F+F',
            'rules': {'F': 'FF+F+F+F+FF'},
            'angle': 90,
            'description': 'Square kolam pattern'
        },
        'lotus_fractal': {
            'axiom': 'F+F+F+F+F+F',
            'rules': {'F': 'F+F--F+F'},
            'angle': 60,
            'description': '6-fold lotus-like pattern'
        },
        'rangoli_border': {
            'axiom': 'F+F+F+F+F+F+F+F',
            'rules': {'F': 'F+F-F-F+F'},
            'angle': 45,
            'description': '8-fold rangoli border'
        }
    }
    
    def __init__(self, axiom: str, rules: Dict[str, str], angle: float = 90):
        self.axiom = axiom
        self.rules = rules
        self.angle = np.radians(angle)
    
    @classmethod
    def from_preset(cls, preset_name: str) -> 'LSystem':
        """Create L-System from preset"""
        if preset_name not in cls.PRESETS:
            raise ValueError(f"Unknown preset: {preset_name}. Available: {list(cls.PRESETS.keys())}")
        preset = cls.PRESETS[preset_name]
        return cls(preset['axiom'], preset['rules'], preset['angle'])
    
    def generate(self, iterations: int) -> str:
        """Generate L-System string after n iterations"""
        current = self.axiom
        for _ in range(iterations):
            next_str = ""
            for char in current:
                next_str += self.rules.get(char, char)
            current = next_str
        return current
    
    def to_points(self, lstring: str, start_pos: Tuple[float, float] = (0, 0),
                  start_angle: float = 0, step_size: float = 1.0) -> List[List[Tuple[float, float]]]:
        """Convert L-System string to drawable line segments"""
        x, y = start_pos
        angle = start_angle
        stack = []
        segments = []
        current_segment = [(x, y)]
        
        for char in lstring:
            if char == 'F' or char == 'G':  # Move forward and draw
                x += step_size * np.cos(angle)
                y += step_size * np.sin(angle)
                current_segment.append((x, y))
            elif char == 'f':  # Move forward without drawing
                if len(current_segment) > 1:
                    segments.append(current_segment)
                x += step_size * np.cos(angle)
                y += step_size * np.sin(angle)
                current_segment = [(x, y)]
            elif char == '+':  # Turn left
                angle += self.angle
            elif char == '-':  # Turn right
                angle -= self.angle
            elif char == '[':  # Push state
                stack.append((x, y, angle, current_segment.copy()))
                current_segment = [(x, y)]
            elif char == ']':  # Pop state
                if len(current_segment) > 1:
                    segments.append(current_segment)
                x, y, angle, current_segment = stack.pop()
        
        if len(current_segment) > 1:
            segments.append(current_segment)
        
        return segments


# ============== PARAMETRIC CURVE SYSTEMS ==============

class ParametricCurves:
    """Mathematical parametric curves for rangoli elements"""
    
    @staticmethod
    def rose_curve(n_petals: int, a: float = 1.0, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Rose curve: r = a * cos(n * theta)"""
        t = np.linspace(0, 2 * np.pi, points)
        if n_petals % 2 == 0:
            t = np.linspace(0, 2 * np.pi, points)
        else:
            t = np.linspace(0, np.pi, points)
        r = a * np.cos(n_petals * t)
        x = r * np.cos(t)
        y = r * np.sin(t)
        return x, y
    
    @staticmethod
    def maurer_rose(n: int, d: int, a: float = 1.0, points: int = 361) -> Tuple[np.ndarray, np.ndarray]:
        """Maurer rose - connected rose curve points"""
        k = np.arange(0, points)
        theta = np.radians(d * k)
        r = a * np.sin(n * theta)
        x = r * np.cos(theta)
        y = r * np.sin(theta)
        return x, y
    
    @staticmethod
    def epicycloid(R: float, r: float, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Epicycloid curve"""
        t = np.linspace(0, 2 * np.pi * r / np.gcd(int(R*100), int(r*100)) * 100, points)
        x = (R + r) * np.cos(t) - r * np.cos((R + r) / r * t)
        y = (R + r) * np.sin(t) - r * np.sin((R + r) / r * t)
        return x, y
    
    @staticmethod
    def hypocycloid(R: float, r: float, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Hypocycloid curve"""
        t = np.linspace(0, 2 * np.pi * r / np.gcd(int(R*100), int(r*100)) * 100, points)
        x = (R - r) * np.cos(t) + r * np.cos((R - r) / r * t)
        y = (R - r) * np.sin(t) - r * np.sin((R - r) / r * t)
        return x, y
    
    @staticmethod
    def spirograph(R: float, r: float, d: float, points: int = 1000) -> Tuple[np.ndarray, np.ndarray]:
        """Spirograph/Hypotrochoid curve"""
        t = np.linspace(0, 2 * np.pi * 50, points)
        x = (R - r) * np.cos(t) + d * np.cos((R - r) / r * t)
        y = (R - r) * np.sin(t) - d * np.sin((R - r) / r * t)
        return x, y
    
    @staticmethod
    def lissajous(a: int, b: int, delta: float = np.pi/2, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Lissajous curve"""
        t = np.linspace(0, 2 * np.pi, points)
        x = np.sin(a * t + delta)
        y = np.sin(b * t)
        return x, y
    
    @staticmethod
    def superellipse(n: float, a: float = 1, b: float = 1, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Superellipse (Lamé curve)"""
        t = np.linspace(0, 2 * np.pi, points)
        x = a * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2/n)
        y = b * np.sign(np.sin(t)) * np.abs(np.sin(t)) ** (2/n)
        return x, y
    
    @staticmethod
    def logarithmic_spiral(a: float, b: float, rotations: float = 3, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Logarithmic spiral: r = a * e^(b * theta)"""
        t = np.linspace(0, 2 * np.pi * rotations, points)
        r = a * np.exp(b * t)
        x = r * np.cos(t)
        y = r * np.sin(t)
        return x, y
    
    @staticmethod
    def fermat_spiral(a: float, rotations: float = 5, points: int = 500) -> Tuple[np.ndarray, np.ndarray]:
        """Fermat spiral: r = a * sqrt(theta)"""
        t = np.linspace(0.1, 2 * np.pi * rotations, points)
        r = a * np.sqrt(t)
        x = np.concatenate([r * np.cos(t), -r * np.cos(t)])
        y = np.concatenate([r * np.sin(t), -r * np.sin(t)])
        return x, y


# ============== DOT GRID SYSTEMS ==============

class DotGridSystem:
    """Mathematical dot grid patterns - foundation of traditional rangoli"""
    
    @staticmethod
    def square_grid(n: int, spacing: float = 1.0) -> List[Tuple[float, float]]:
        """Square dot grid"""
        dots = []
        offset = (n - 1) * spacing / 2
        for i in range(n):
            for j in range(n):
                dots.append((i * spacing - offset, j * spacing - offset))
        return dots
    
    @staticmethod
    def triangular_grid(n: int, spacing: float = 1.0) -> List[Tuple[float, float]]:
        """Triangular/hexagonal dot grid"""
        dots = []
        for i in range(n):
            for j in range(n):
                x = (j + 0.5 * (i % 2)) * spacing - n * spacing / 2
                y = i * spacing * np.sqrt(3) / 2 - n * spacing * np.sqrt(3) / 4
                dots.append((x, y))
        return dots
    
    @staticmethod
    def circular_grid(n_rings: int, dots_per_ring: int = None) -> List[Tuple[float, float]]:
        """Concentric circular dot grid"""
        dots = [(0, 0)]  # Center dot
        for ring in range(1, n_rings + 1):
            n_dots = dots_per_ring if dots_per_ring else ring * 6
            for i in range(n_dots):
                angle = 2 * np.pi * i / n_dots
                r = ring / n_rings
                dots.append((r * np.cos(angle), r * np.sin(angle)))
        return dots
    
    @staticmethod
    def fibonacci_spiral_grid(n_dots: int) -> List[Tuple[float, float]]:
        """Fibonacci/Golden spiral dot arrangement"""
        golden_angle = np.pi * (3 - np.sqrt(5))
        dots = []
        for i in range(1, n_dots + 1):
            r = np.sqrt(i / n_dots)
            theta = i * golden_angle
            dots.append((r * np.cos(theta), r * np.sin(theta)))
        return dots
    
    @staticmethod
    def pulli_kolam_grid(rows: List[int]) -> List[Tuple[float, float]]:
        """Traditional pulli (dot) kolam grid with variable dots per row"""
        dots = []
        n_rows = len(rows)
        for i, n_dots in enumerate(rows):
            y = (n_rows - 1) / 2 - i
            offset = (n_dots - 1) / 2
            for j in range(n_dots):
                x = j - offset
                dots.append((x * 0.5, y * 0.5))
        return dots


# ============== SYMMETRY OPERATIONS ==============

class SymmetryEngine:
    """Apply various symmetry operations to patterns"""
    
    @staticmethod
    def rotate_points(points: np.ndarray, angle: float, center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """Rotate points around center"""
        cos_a, sin_a = np.cos(angle), np.sin(angle)
        centered = points - center
        rotated = np.column_stack([
            centered[:, 0] * cos_a - centered[:, 1] * sin_a,
            centered[:, 0] * sin_a + centered[:, 1] * cos_a
        ])
        return rotated + center
    
    @staticmethod
    def reflect_points(points: np.ndarray, axis: str = 'x') -> np.ndarray:
        """Reflect points across axis"""
        if axis == 'x':
            return np.column_stack([points[:, 0], -points[:, 1]])
        elif axis == 'y':
            return np.column_stack([-points[:, 0], points[:, 1]])
        else:  # Diagonal
            return np.column_stack([points[:, 1], points[:, 0]])
    
    @staticmethod
    def apply_n_fold_symmetry(points: np.ndarray, n: int) -> List[np.ndarray]:
        """Apply n-fold rotational symmetry"""
        result = [points]
        for i in range(1, n):
            angle = 2 * np.pi * i / n
            result.append(SymmetryEngine.rotate_points(points, angle))
        return result
    
    @staticmethod
    def apply_dihedral_symmetry(points: np.ndarray, n: int) -> List[np.ndarray]:
        """Apply dihedral symmetry (rotation + reflection)"""
        result = SymmetryEngine.apply_n_fold_symmetry(points, n)
        reflected = SymmetryEngine.reflect_points(points, 'x')
        result.extend(SymmetryEngine.apply_n_fold_symmetry(reflected, n))
        return result


# ============== COLOR SCHEMES ==============

class ColorSchemes:
    """Traditional and modern color palettes"""
    
    PALETTES = {
        'traditional': {
            'primary': ['#C41E3A', '#FF6F00', '#FFD54F'],
            'secondary': ['#2E7D32', '#1976D2', '#7B1FA2'],
            'accent': ['#FFD700', '#FFFFFF'],
            'background': '#1a0a0a'
        },
        'diwali': {
            'primary': ['#FF5722', '#FFD700', '#E91E63'],
            'secondary': ['#9C27B0', '#00BCD4', '#4CAF50'],
            'accent': ['#FFFFFF', '#FFC107'],
            'background': '#0d0d0d'
        },
        'holi': {
            'primary': ['#E91E63', '#9C27B0', '#2196F3'],
            'secondary': ['#4CAF50', '#FFEB3B', '#FF5722'],
            'accent': ['#FFFFFF', '#F5F5F5'],
            'background': '#1a1a2e'
        },
        'south_indian': {
            'primary': ['#FFFFFF', '#C41E3A', '#FFD54F'],
            'secondary': ['#2E7D32', '#FF6F00'],
            'accent': ['#8D6E63', '#FFAB91'],
            'background': '#3e2723'
        },
        'modern': {
            'primary': ['#6C63FF', '#FF6584', '#43E97B'],
            'secondary': ['#38F9D7', '#FA709A', '#FEE140'],
            'accent': ['#FFFFFF', '#F8F9FA'],
            'background': '#0f0f23'
        },
        'monochrome': {
            'primary': ['#FFFFFF', '#000000'],
            'secondary': ['#FFFFFF', '#000000'],
            'accent': ['#FFFFFF', '#000000'],
            'background': '#000000'
        }
    }
    
    @classmethod
    def get_palette(cls, name: str) -> Dict:
        return cls.PALETTES.get(name, cls.PALETTES['traditional'])


# ============== MAIN GENERATOR CLASS ==============

class ChowkpuranaGenerator:
    """Interactive Chowkpurana Rangoli Generator"""
    
    def __init__(self, config: Dict = None):
        self.config = config or self._default_config()
        self.fig = None
        self.ax = None
        self.phi = (1 + np.sqrt(5)) / 2  # Golden ratio
        
    def _default_config(self) -> Dict:
        return {
            'size': 12,
            'symmetry': 8,
            'layers': 5,
            'color_scheme': 'traditional',
            'dot_grid_type': 'fibonacci',
            'dot_count': 150,
            'l_system_pattern': 'vine',
            'l_system_iterations': 4,
            'central_pattern': 'rose',
            'central_petals': 8,
            'border_pattern': 'kolam_square',
            'border_iterations': 3,
            'include_diyas': True,
            'include_swastika': False,
            'seed': None
        }
    
    def _setup_canvas(self):
        """Initialize matplotlib canvas"""
        palette = ColorSchemes.get_palette(self.config['color_scheme'])
        self.fig, self.ax = plt.subplots(figsize=(self.config['size'], self.config['size']))
        self.ax.set_xlim(-1.15, 1.15)
        self.ax.set_ylim(-1.15, 1.15)
        self.ax.set_aspect('equal')
        self.ax.axis('off')
        self.ax.set_facecolor(palette['background'])
        self.fig.patch.set_facecolor(palette['background'])
        self.palette = palette
    
    def _draw_dot_grid(self):
        """Draw the foundational dot grid"""
        grid_type = self.config['dot_grid_type']
        n = self.config['dot_count']
        
        if grid_type == 'square':
            dots = DotGridSystem.square_grid(int(np.sqrt(n)), spacing=0.15)
        elif grid_type == 'triangular':
            dots = DotGridSystem.triangular_grid(int(np.sqrt(n)), spacing=0.15)
        elif grid_type == 'circular':
            dots = DotGridSystem.circular_grid(int(np.sqrt(n)))
        elif grid_type == 'fibonacci':
            dots = DotGridSystem.fibonacci_spiral_grid(n)
        else:
            dots = DotGridSystem.fibonacci_spiral_grid(n)
        
        for x, y in dots:
            self.ax.plot(x, y, 'o', color=self.palette['accent'][0], 
                        markersize=1.5, alpha=0.3)
    
    def _draw_nested_squares(self):
        """Draw concentric squares with golden ratio"""
        n = self.config['layers']
        colors = self.palette['primary'] + self.palette['secondary']
        
        for i in range(n, 0, -1):
            # Skip the outer square (i == n) - remove it and its corner dots
            if i == n:
                continue
                
            s = 0.95 * (i / n)
            angle = np.pi/4 if i % 2 == 0 else 0
            corners = np.array([[-s, -s], [s, -s], [s, s], [-s, s]])
            rotated = SymmetryEngine.rotate_points(corners, angle)
            color = colors[i % len(colors)]
            poly = Polygon(rotated, fill=False, edgecolor=color, 
                          linewidth=3 - i * 0.4, closed=True)
            self.ax.add_patch(poly)
            
            # Corner dots
            for pt in rotated:
                self.ax.plot(pt[0], pt[1], 'o', color=self.palette['accent'][0], markersize=4)
    
    def _draw_central_pattern(self):
        """Draw central mandala using parametric curves"""
        pattern = self.config['central_pattern']
        n_petals = self.config['central_petals']
        radius = 0.35
        
        if pattern == 'rose':
            x, y = ParametricCurves.rose_curve(n_petals, radius)
        elif pattern == 'maurer':
            x, y = ParametricCurves.maurer_rose(n_petals, 71, radius)
        elif pattern == 'epicycloid':
            x, y = ParametricCurves.epicycloid(radius, radius / n_petals)
            x, y = x / (np.max(np.abs(x)) + 0.01) * radius, y / (np.max(np.abs(y)) + 0.01) * radius
        elif pattern == 'spirograph':
            x, y = ParametricCurves.spirograph(radius, radius * 0.3, radius * 0.2)
            x, y = x / (np.max(np.abs(x)) + 0.01) * radius, y / (np.max(np.abs(y)) + 0.01) * radius
        elif pattern == 'lissajous':
            x, y = ParametricCurves.lissajous(n_petals, n_petals + 1)
            x, y = x * radius, y * radius
        elif pattern == 'superellipse':
            x, y = ParametricCurves.superellipse(n_petals / 2, radius, radius)
        else:
            x, y = ParametricCurves.rose_curve(n_petals, radius)
        
        # Draw with symmetry
        points = np.column_stack([x, y])
        self.ax.fill(x, y, color=self.palette['primary'][0], alpha=0.6, 
                    edgecolor=self.palette['accent'][0], linewidth=2)
        
        # Inner layers
        for i, scale in enumerate([0.6, 0.35, 0.15]):
            color = self.palette['primary'][(i + 1) % len(self.palette['primary'])]
            self.ax.fill(x * scale, y * scale, color=color, alpha=0.8,
                        edgecolor=self.palette['accent'][0], linewidth=1)
        
        # Center dot
        self.ax.plot(0, 0, 'o', color=self.palette['accent'][0], markersize=8)
    
    def _draw_l_system_pattern(self, pattern_name: str, radius: float, 
                                iterations: int, color: str, linewidth: float = 1):
        """Draw L-system pattern with n-fold symmetry"""
        try:
            lsys = LSystem.from_preset(pattern_name)
        except ValueError:
            lsys = LSystem.from_preset('vine')
        
        lstring = lsys.generate(iterations)
        step = radius / (2 ** iterations) * 0.8
        segments = lsys.to_points(lstring, start_pos=(0, radius * 0.7), 
                                  start_angle=-np.pi/2, step_size=step)
        
        # Normalize and scale
        all_points = [pt for seg in segments for pt in seg]
        if all_points:
            all_pts = np.array(all_points)
            max_extent = np.max(np.abs(all_pts))
            if max_extent > 0:
                scale = radius * 0.3 / max_extent
            else:
                scale = 1
            
            # Apply n-fold symmetry
            n = self.config['symmetry']
            for i in range(n):
                angle = 2 * np.pi * i / n
                for segment in segments:
                    pts = np.array(segment) * scale
                    rotated = SymmetryEngine.rotate_points(pts, angle)
                    self.ax.plot(rotated[:, 0], rotated[:, 1], 
                               color=color, linewidth=linewidth, alpha=0.8)
    
    def _draw_border_l_system(self):
        """Draw L-system border pattern"""
        pattern = self.config['border_pattern']
        iterations = self.config['border_iterations']
        
        try:
            lsys = LSystem.from_preset(pattern)
        except ValueError:
            lsys = LSystem.from_preset('kolam_square')
        
        lstring = lsys.generate(iterations)
        step = 0.8 / (2 ** iterations)
        segments = lsys.to_points(lstring, start_pos=(-0.9, -0.9), 
                                  start_angle=0, step_size=step)
        
        for segment in segments:
            pts = np.array(segment)
            # Scale to fit border
            if len(pts) > 1:
                pts = pts - pts.mean(axis=0)
                max_ext = np.max(np.abs(pts))
                if max_ext > 0:
                    pts = pts / max_ext * 0.95
                self.ax.plot(pts[:, 0], pts[:, 1], 
                           color=self.palette['accent'][0], linewidth=1.5, alpha=0.6)
    
    def _draw_cardinal_elements(self):
        """Draw elements at cardinal directions"""
        radius = 0.55
        n = self.config['symmetry']
        
        for i in range(n):
            angle = 2 * np.pi * i / n
            x, y = radius * np.cos(angle), radius * np.sin(angle)
            
            # Draw small lotus/rose at each position
            petals = 6
            size = 0.08
            px, py = ParametricCurves.rose_curve(petals, size)
            color = self.palette['secondary'][i % len(self.palette['secondary'])]
            self.ax.fill(px + x, py + y, color=color, alpha=0.7,
                        edgecolor=self.palette['accent'][0], linewidth=1)
    
    def _draw_diyas(self):
        """Draw oil lamps at corners"""
        if not self.config['include_diyas']:
            return
        
        positions = [(0.7, 0.7), (-0.7, 0.7), (-0.7, -0.7), (0.7, -0.7)]
        
        for cx, cy in positions:
            # Base ellipse
            ellipse = Ellipse((cx, cy - 0.02), 0.1, 0.04, 
                             color=self.palette['primary'][0],
                             ec=self.palette['accent'][0], lw=1)
            self.ax.add_patch(ellipse)
            
            # Flame (parabolic)
            t = np.linspace(-1, 1, 50)
            flame_h, flame_w = 0.1, 0.02
            fx = cx + flame_w * t * (1 - t**2)
            fy = cy + 0.02 + flame_h * (1 - t**2)
            self.ax.fill(fx, fy, color='#FF6F00', alpha=0.9)
            
            # Inner flame
            fx_in = cx + flame_w * 0.5 * t * (1 - t**2)
            fy_in = cy + 0.03 + flame_h * 0.6 * (1 - t**2)
            self.ax.fill(fx_in, fy_in, color='#FFD54F', alpha=0.95)
    
    def _draw_swastika(self, cx: float, cy: float, size: float):
        """Draw sacred swastika symbol"""
        if not self.config['include_swastika']:
            return
        
        arm_length = size
        bend_length = size / self.phi
        color = self.palette['accent'][0]
        
        for i in range(4):
            angle = i * np.pi / 2
            x2 = cx + arm_length * np.cos(angle)
            y2 = cy + arm_length * np.sin(angle)
            self.ax.plot([cx, x2], [cy, y2], color=color, linewidth=3, solid_capstyle='round')
            
            bend_angle = angle + np.pi / 2
            x3 = x2 + bend_length * np.cos(bend_angle)
            y3 = y2 + bend_length * np.sin(bend_angle)
            self.ax.plot([x2, x3], [y2, y3], color=color, linewidth=2.5, solid_capstyle='round')
    
    def _draw_outer_ring(self):
        """Draw decorative outer ring with dots"""
        n_dots = self.config['symmetry'] * 4
        for i in range(n_dots):
            angle = 2 * np.pi * i / n_dots
            x, y = 1.02 * np.cos(angle), 1.02 * np.sin(angle)
            color = self.palette['primary'][i % len(self.palette['primary'])]
            self.ax.plot(x, y, 'o', color=color, markersize=6)
        
        # Connecting arcs
        t = np.linspace(0, 2 * np.pi, 200)
        r = 0.98 + 0.02 * np.sin(n_dots * t)
        self.ax.plot(r * np.cos(t), r * np.sin(t), 
                    color=self.palette['accent'][0], linewidth=1.5, alpha=0.7)
    
    def _draw_vine_decorations(self):
        """Draw L-system vine patterns between elements"""
        self._draw_l_system_pattern(
            self.config['l_system_pattern'],
            radius=0.85,
            iterations=self.config['l_system_iterations'],
            color=self.palette['secondary'][0],
            linewidth=1.2
        )
    
    def generate(self) -> Tuple[plt.Figure, plt.Axes]:
        """Generate the complete rangoli"""
        # Validate and sanitize configuration first
        self.validate_config()

        if self.config.get('seed'):
            np.random.seed(self.config['seed'])
        
        self._setup_canvas()
        
        # Layer 1: Dot grid foundation
        self._draw_dot_grid()
        
        # Layer 2: Nested squares (Chowk structure)
        self._draw_nested_squares()
        
        # Layer 3: L-system border pattern
        self._draw_border_l_system()
        
        # Layer 4: Vine/creeper decorations
        self._draw_vine_decorations()
        
        # Layer 5: Cardinal direction elements
        self._draw_cardinal_elements()
        
        # Layer 6: Central mandala pattern
        self._draw_central_pattern()
        
        # Layer 7: Swastika (optional)
        if self.config['include_swastika']:
            self._draw_swastika(0, 0, 0.06)
        
        # Layer 8: Corner diyas
        self._draw_diyas()
        
        # Layer 9: Outer decorative ring
        self._draw_outer_ring()
        
        return self.fig, self.ax

    def _get_dot_grid_math(self, grid_type: str, n: int) -> Dict:
        """Generate mathematical information for dot grid"""
        math_info = {
            'title': f'Dot Grid: {grid_type.title()}',
            'description': f'Total dots: {n}',
            'equations': []
        }
        
        if grid_type == 'square':
            side_len = int(np.sqrt(n))
            actual_dots = side_len * side_len
            math_info['nodes'] = actual_dots
            math_info['edges'] = 0  # Dots are vertices, no edges yet
            math_info['equations'] = [
                f'<strong>Nodes (Vertices):</strong> {actual_dots} dots',
                f'<strong>Grid Structure:</strong> {side_len} × {side_len} square lattice',
                f'<strong>Formula:</strong> Dot position (i, j)',
                f'  x = i·s - offset, y = j·s - offset',
                f'  where i, j ∈ [0, {side_len-1}], s = 0.15',
                f'  offset = {(side_len-1)*0.15/2:.3f}',
                f'<strong>Graph Type:</strong> Point set (no edges)'
            ]
        elif grid_type == 'fibonacci':
            math_info['nodes'] = n
            math_info['edges'] = 0
            golden_angle_deg = 180 * (3 - np.sqrt(5))
            math_info['equations'] = [
                f'<strong>Nodes (Vertices):</strong> {n} dots',
                f'<strong>Pattern:</strong> Fibonacci/Golden Spiral',
                f'<strong>Golden Angle:</strong> θ = 180°(3-√5) ≈ {golden_angle_deg:.3f}°',
                f'<strong>Formula for dot i:</strong>',
                f'  r = √(i/{n})',
                f'  θ = i × golden_angle',
                f'  x = r·cos(θ), y = r·sin(θ)',
                f'<strong>Graph Type:</strong> Point set (spiral arrangement)'
            ]
        elif grid_type == 'triangular':
            side_len = int(np.sqrt(n))
            actual_dots = side_len * side_len
            math_info['nodes'] = actual_dots
            math_info['edges'] = 0
            math_info['equations'] = [
                f'<strong>Nodes (Vertices):</strong> {actual_dots} dots',
                f'<strong>Grid Structure:</strong> {side_len} × {side_len} triangular/hexagonal lattice',
                f'<strong>Formula:</strong>',
                f'  Row i: x = (j + 0.5·(i mod 2))·s',
                f'  Row i: y = i·s·√3/2',
                f'  Spacing s = 0.15',
                f'<strong>Graph Type:</strong> Hexagonal packing'
            ]
        elif grid_type == 'circular':
            rings = int(np.sqrt(n))
            total_dots = 1 + sum(ring * 6 for ring in range(1, rings + 1))
            math_info['nodes'] = total_dots
            math_info['edges'] = 0
            math_info['equations'] = [
                f'<strong>Nodes (Vertices):</strong> {total_dots} dots',
                f'<strong>Structure:</strong> Concentric circular grid with {rings} rings',
                f'<strong>Formula:</strong> Ring r',
                f'  n_dots = r × 6 (for ring r)',
                f'  Position: θ = 2π·i/n_dots, radius = r/{rings}',
                f'<strong>Graph Type:</strong> Concentric circles'
            ]
        else:
            math_info['nodes'] = n
            math_info['edges'] = 0
            math_info['equations'] = [f'Nodes: {n} dots']
        
        return math_info

    def _get_central_pattern_math(self, pattern: str, n_petals: int) -> Dict:
        """Generate mathematical information for central pattern"""
        points = 500  # Typical number of points in parametric curve
        math_info = {
            'title': f'Central Pattern: {pattern.title()}',
            'description': f'{n_petals} petals/lobes',
            'nodes': points,
            'edges': points - 1,  # Connected curve segments
            'approach': 'Parametric Curve Generation',
            'equations': []
        }
        
        if pattern == 'rose':
            math_info['equations'] = [
                f'<strong>Parametric Equation:</strong>',
                f'r(θ) = a·cos(n·θ)',
                f'where n = {n_petals}, a = 0.35',
                f'',
                f'<strong>Cartesian Coordinates:</strong>',
                f'x(θ) = r(θ)·cos(θ)',
                f'y(θ) = r(θ)·sin(θ)',
                f'',
                f'<strong>Parameter Range:</strong>',
                f'θ ∈ [0, 2π] (if n even) or [0, π] (if n odd)',
                f'',
                f'<strong>Graph Properties:</strong>',
                f'Nodes: {points} points, Edges: {points-1} segments',
                f'Closed curve: True'
            ]
        elif pattern == 'maurer':
            math_info['equations'] = [
                f'<strong>Maurer Rose Formula:</strong>',
                f'Discrete angle steps: θ(k) = d·k (radians)',
                f'where k ∈ [0, 360], d = 71°',
                f'',
                f'Radius: r = a·sin(n·θ)',
                f'where n = {n_petals}, a = 0.35',
                f'',
                f'<strong>Coordinates:</strong>',
                f'x = r·cos(θ), y = r·sin(θ)',
                f'',
                f'Nodes: 361 points, Edges: 360 segments'
            ]
        elif pattern == 'spirograph':
            math_info['equations'] = [
                f'<strong>Spirograph/Hypotrochoid:</strong>',
                f'Rolling circle on fixed circle',
                f'',
                f'x(t) = (R-r)·cos(t) + d·cos((R-r)/r·t)',
                f'y(t) = (R-r)·sin(t) - d·sin((R-r)/r·t)',
                f'',
                f'<strong>Parameters:</strong>',
                f'R = 0.35 (fixed circle radius)',
                f'r = 0.105 (rolling circle radius)',
                f'd = 0.07 (pen distance from center)',
                f'',
                f'Nodes: {points} points, Edges: {points-1} segments'
            ]
        elif pattern == 'lissajous':
            math_info['equations'] = [
                f'<strong>Lissajous Curve:</strong>',
                f'Parametric equations:',
                f'x(t) = sin(a·t + δ)',
                f'y(t) = sin(b·t)',
                f'',
                f'<strong>Parameters:</strong>',
                f'a = {n_petals}, b = {n_petals + 1}, δ = π/2',
                f't ∈ [0, 2π]',
                f'',
                f'<strong>Properties:</strong>',
                f'Nodes: {points} points, Edges: {points-1} segments',
                f'Frequency ratio: {n_petals}:{n_petals + 1}'
            ]
        elif pattern == 'epicycloid':
            math_info['equations'] = [
                f'<strong>Epicycloid Curve:</strong>',
                f'Point on circle rolling around outside',
                f'',
                f'x(t) = (R+r)·cos(t) - r·cos((R+r)/r·t)',
                f'y(t) = (R+r)·sin(t) - r·sin((R+r)/r·t)',
                f'',
                f'<strong>Parameters:</strong>',
                f'R = 0.35, r = 0.35/{n_petals}',
                f'',
                f'Nodes: {points} points, Edges: {points-1} segments'
            ]
        else:
            math_info['equations'] = [f'Pattern: {pattern}']
        
        return math_info

    def _get_lsystem_math(self, pattern_name: str, iterations: int) -> Dict:
        """Generate mathematical information for L-system"""
        try:
            preset = LSystem.PRESETS[pattern_name]
            # Estimate nodes and edges based on string length
            string_length = len(preset["axiom"]) * (2 ** iterations)
            estimated_nodes = min(string_length, 1000)  # Cap at reasonable number
            estimated_edges = estimated_nodes - 1
            
            math_info = {
                'title': f'L-System: {pattern_name.replace("_", " ").title()}',
                'description': f'{iterations} iterations',
                'nodes': estimated_nodes,
                'edges': estimated_edges,
                'approach': 'Lindenmayer System (Fractal Grammar)',
                'equations': [
                    f'<strong>L-System Grammar:</strong>',
                    f'Axiom (initial string): <code>{preset["axiom"]}</code>',
                    f'',
                    f'<strong>Production Rules:</strong>',
                ]
            }
            
            # Add rules
            for symbol, rule in preset["rules"].items():
                math_info['equations'].append(f'  {symbol} → <code>{rule}</code>')
            
            math_info['equations'].extend([
                f'',
                f'<strong>Parameters:</strong>',
                f'Turn angle: {preset["angle"]}°',
                f'Iterations: {iterations}',
                f'',
                f'<strong>Computation:</strong>',
                f'String length: ~{string_length} characters',
                f'Generated nodes: ~{estimated_nodes}',
                f'Generated edges: ~{estimated_edges}',
                f'',
                f'<strong>Algorithm:</strong>',
                f'1. Start with axiom',
                f'2. For each iteration, replace symbols by rules',
                f'3. Interpret string as drawing commands',
                f'4. F = forward, + = turn left, - = turn right'
            ])
        except KeyError:
            math_info = {
                'title': f'L-System: {pattern_name}',
                'description': f'{iterations} iterations',
                'nodes': 0,
                'edges': 0,
                'approach': 'L-System Pattern Generation',
                'equations': ['L-system pattern generation']
            }
        return math_info

    def generate_steps(self, step_delay: float = 0.05) -> Generator[Dict, None, None]:
        """Generate the rangoli step-by-step, yielding drawing commands as JSON.
        
        Each yielded dictionary contains a 'type' field and drawing parameters.
        Types: 'init', 'dot', 'line', 'polygon', 'circle', 'arc', 'fill'
        """
        # Validate config first
        self.validate_config()
        
        if self.config.get('seed'):
            np.random.seed(self.config['seed'])
        
        # Initialize palette
        palette = ColorSchemes.get_palette(self.config['color_scheme'])
        self.palette = palette
        
        # Send initialization command with math info
        yield {
            'type': 'init',
            'size': self.config['size'],
            'background': palette['background'],
            'palette': palette,
            'xlim': [-1.15, 1.15],
            'ylim': [-1.15, 1.15],
            'math': {
                'title': 'Canvas Initialization',
                'description': f'Canvas size: {self.config["size"]}" × {self.config["size"]}"',
                'equations': [
                    f'Coordinate bounds: x ∈ [-1.15, 1.15], y ∈ [-1.15, 1.15]',
                    f'Golden ratio φ = (1 + √5) / 2 ≈ {self.phi:.4f}'
                ]
            }
        }
        time.sleep(step_delay)
        
        # Layer 1: Dot grid foundation
        grid_type = self.config['dot_grid_type']
        n = self.config['dot_count']
        
        dot_grid_math = self._get_dot_grid_math(grid_type, n)
        yield {
            'type': 'layer', 
            'name': 'Dot Grid Foundation',
            'math': dot_grid_math
        }
        time.sleep(step_delay)
        
        if grid_type == 'square':
            dots = DotGridSystem.square_grid(int(np.sqrt(n)), spacing=0.15)
        elif grid_type == 'triangular':
            dots = DotGridSystem.triangular_grid(int(np.sqrt(n)), spacing=0.15)
        elif grid_type == 'circular':
            dots = DotGridSystem.circular_grid(int(np.sqrt(n)))
        elif grid_type == 'fibonacci':
            dots = DotGridSystem.fibonacci_spiral_grid(n)
        else:
            dots = DotGridSystem.fibonacci_spiral_grid(n)
        
        # Send dots in batches for smoother animation
        batch_size = max(1, len(dots) // 20)
        dots_sent = 0
        for i in range(0, len(dots), batch_size):
            batch = dots[i:i+batch_size]
            dots_sent += len(batch)
            yield {
                'type': 'dots',
                'points': [[float(x), float(y)] for x, y in batch],
                'color': palette['accent'][0],
                'size': 1.5,
                'alpha': 0.3,
                'math': {
                    'nodes_added': len(batch),
                    'total_nodes': dots_sent,
                    'progress': f'{dots_sent}/{len(dots)} dots'
                }
            }
            time.sleep(step_delay * 0.5)
        
        # Layer 2: Nested squares
        n_layers = self.config['layers']
        yield {
            'type': 'layer', 
            'name': 'Nested Squares (Chowk Structure)',
            'math': {
                'title': 'Nested Squares with Golden Ratio',
                'description': f'{n_layers} concentric layers',
                'nodes': n_layers * 4,  # 4 corners per square
                'edges': n_layers * 4,  # 4 edges per square
                'approach': 'Geometric Nested Polygons',
                'equations': [
                    f'<strong>Square Generation:</strong>',
                    f'For layer i ∈ [1, {n_layers}]:',
                    f'  Size: s(i) = 0.95 × (i/{n_layers})',
                    f'  Rotation: θ(i) = π/4 if i even, else 0',
                    f'  Line width: w(i) = 3 - i × 0.4',
                    f'',
                    f'<strong>Corner Coordinates:</strong>',
                    f'Base corners: [(-s, -s), (s, -s), (s, s), (-s, s)]',
                    f'Rotated by: θ(i) using rotation matrix',
                    f'',
                    f'<strong>Graph Structure:</strong>',
                    f'Nodes: {n_layers * 4} vertices',
                    f'Edges: {n_layers * 4} line segments',
                    f'',
                    f'<strong>Mathematical Basis:</strong>',
                    f'Uses golden ratio φ = {self.phi:.4f} for proportions'
                ]
            }
        }
        time.sleep(step_delay)
        
        n_layers = self.config['layers']
        colors = palette['primary'] + palette['secondary']
        
        # Store outer square info for later removal
        outer_square_info = None
        
        for i in range(n_layers, 0, -1):
            s = 0.95 * (i / n_layers)
            angle = np.pi/4 if i % 2 == 0 else 0
            corners = np.array([[-s, -s], [s, -s], [s, s], [-s, s]])
            rotated = SymmetryEngine.rotate_points(corners, angle)
            color = colors[i % len(colors)]
            linewidth = 3 - i * 0.4
            
            # Store outer square info if this is the outermost square
            if i == n_layers:
                outer_square_info = {
                    'points': [[float(p[0]), float(p[1])] for p in rotated] + [[float(rotated[0][0]), float(rotated[0][1])]],
                    'color': color,
                    'lineWidth': linewidth,
                    'corner_points': [[float(pt[0]), float(pt[1])] for pt in rotated]
                }
            
            yield {
                'type': 'polyline',
                'points': [[float(p[0]), float(p[1])] for p in rotated] + [[float(rotated[0][0]), float(rotated[0][1])]],
                'color': color,
                'lineWidth': linewidth,
                'fill': False,
                'isOuterSquare': (i == n_layers)  # Mark outer square for later removal
            }
            time.sleep(step_delay)
            
            # Corner dots
            for pt in rotated:
                yield {
                    'type': 'circle',
                    'center': [float(pt[0]), float(pt[1])],
                    'radius': 0.04,
                    'color': palette['accent'][0],
                    'fill': True,
                    'isOuterSquareCorner': (i == n_layers)  # Mark outer square corners for later removal
                }
                time.sleep(step_delay * 0.2)
        
        # Layer 3: L-system border pattern
        pattern = self.config['border_pattern']
        iterations = self.config['border_iterations']
        border_math = self._get_lsystem_math(pattern, iterations)
        yield {
            'type': 'layer', 
            'name': 'L-System Border Pattern',
            'math': border_math
        }
        time.sleep(step_delay)
        
        try:
            lsys = LSystem.from_preset(pattern)
        except ValueError:
            lsys = LSystem.from_preset('kolam_square')
        
        lstring = lsys.generate(iterations)
        step = 0.8 / (2 ** iterations)
        segments = lsys.to_points(lstring, start_pos=(-0.9, -0.9), 
                                  start_angle=0, step_size=step)
        
        for segment in segments:
            pts = np.array(segment)
            if len(pts) > 1:
                pts = pts - pts.mean(axis=0)
                max_ext = np.max(np.abs(pts))
                if max_ext > 0:
                    pts = pts / max_ext * 0.95
                
                yield {
                    'type': 'polyline',
                    'points': [[float(p[0]), float(p[1])] for p in pts],
                    'color': palette['accent'][0],
                    'lineWidth': 1.5,
                    'alpha': 0.6
                }
                time.sleep(step_delay * 0.5)
        
        # Layer 4: Vine/creeper decorations
        pattern_name = self.config['l_system_pattern']
        l_iterations = self.config['l_system_iterations']
        vine_math = self._get_lsystem_math(pattern_name, l_iterations)
        vine_math['title'] = f'Vine Decorations: {pattern_name.replace("_", " ").title()}'
        vine_math['equations'].append(f'Applied with {self.config["symmetry"]}-fold rotational symmetry')
        yield {
            'type': 'layer', 
            'name': 'Vine Decorations',
            'math': vine_math
        }
        time.sleep(step_delay)
        radius = 0.85
        
        try:
            lsys = LSystem.from_preset(pattern_name)
        except ValueError:
            lsys = LSystem.from_preset('vine')
        
        lstring = lsys.generate(l_iterations)
        step = radius / (2 ** l_iterations) * 0.8
        segments = lsys.to_points(lstring, start_pos=(0, radius * 0.7), 
                                  start_angle=-np.pi/2, step_size=step)
        
        all_points = [pt for seg in segments for pt in seg]
        if all_points:
            all_pts = np.array(all_points)
            max_extent = np.max(np.abs(all_pts))
            if max_extent > 0:
                scale = radius * 0.3 / max_extent
            else:
                scale = 1
            
            n = self.config['symmetry']
            for i in range(n):
                angle = 2 * np.pi * i / n
                for segment in segments:
                    pts = np.array(segment) * scale
                    rotated = SymmetryEngine.rotate_points(pts, angle)
                    
                    yield {
                        'type': 'polyline',
                        'points': [[float(p[0]), float(p[1])] for p in rotated],
                        'color': palette['secondary'][0],
                        'lineWidth': 1.2,
                        'alpha': 0.8
                    }
                    time.sleep(step_delay * 0.3)
        
        # Layer 5: Cardinal direction elements
        radius = 0.55
        n = self.config['symmetry']
        petals_per_element = 6
        points_per_rose = 500
        yield {
            'type': 'layer', 
            'name': 'Cardinal Direction Elements',
            'math': {
                'title': f'{n}-Fold Symmetric Elements',
                'description': f'{n} elements at cardinal directions',
                'nodes': n * points_per_rose,
                'edges': n * (points_per_rose - 1),
                'approach': f'{n}-Fold Rotational Symmetry',
                'equations': [
                    f'<strong>Symmetry Operation:</strong>',
                    f'Rotational symmetry of order {n}',
                    f'',
                    f'<strong>Element Position:</strong>',
                    f'x(i) = r·cos(2π·i/{n})',
                    f'y(i) = r·sin(2π·i/{n})',
                    f'where r = 0.55, i ∈ [0, {n-1}]',
                    f'',
                    f'<strong>Each Element:</strong>',
                    f'6-petal rose curve (r = a·cos(6θ))',
                    f'Size = 0.08, Points = {points_per_rose}',
                    f'',
                    f'<strong>Graph Structure:</strong>',
                    f'Total nodes: {n * points_per_rose}',
                    f'Total edges: {n * (points_per_rose - 1)}',
                    f'',
                    f'<strong>Transformation:</strong>',
                    f'Apply rotation matrix R(θ) for each copy'
                ]
            }
        }
        time.sleep(step_delay)
        
        for i in range(n):
            angle = 2 * np.pi * i / n
            x, y = radius * np.cos(angle), radius * np.sin(angle)
            
            petals = 6
            size = 0.08
            px, py = ParametricCurves.rose_curve(petals, size)
            color = palette['secondary'][i % len(palette['secondary'])]
            
            # Convert rose curve to points with offset
            points = [[float(px[j] + x), float(py[j] + y)] for j in range(len(px))]
            
            yield {
                'type': 'polygon',
                'points': points,
                'fillColor': color,
                'strokeColor': palette['accent'][0],
                'lineWidth': 1,
                'alpha': 0.7
            }
            time.sleep(step_delay)
        
        # Layer 6: Central mandala pattern
        pattern = self.config['central_pattern']
        n_petals = self.config['central_petals']
        radius_val = 0.35
        central_math = self._get_central_pattern_math(pattern, n_petals)
        yield {
            'type': 'layer', 
            'name': 'Central Mandala Pattern',
            'math': central_math
        }
        time.sleep(step_delay)
        
        if pattern == 'rose':
            x, y = ParametricCurves.rose_curve(n_petals, radius_val)
        elif pattern == 'maurer':
            x, y = ParametricCurves.maurer_rose(n_petals, 71, radius_val)
        elif pattern == 'epicycloid':
            x, y = ParametricCurves.epicycloid(radius_val, radius_val / n_petals)
            x, y = x / (np.max(np.abs(x)) + 0.01) * radius_val, y / (np.max(np.abs(y)) + 0.01) * radius_val
        elif pattern == 'spirograph':
            x, y = ParametricCurves.spirograph(radius_val, radius_val * 0.3, radius_val * 0.2)
            x, y = x / (np.max(np.abs(x)) + 0.01) * radius_val, y / (np.max(np.abs(y)) + 0.01) * radius_val
        elif pattern == 'lissajous':
            x, y = ParametricCurves.lissajous(n_petals, n_petals + 1)
            x, y = x * radius_val, y * radius_val
        elif pattern == 'superellipse':
            x, y = ParametricCurves.superellipse(n_petals / 2, radius_val, radius_val)
        else:
            x, y = ParametricCurves.rose_curve(n_petals, radius_val)
        
        points = [[float(x[i]), float(y[i])] for i in range(len(x))]
        
        yield {
            'type': 'polygon',
            'points': points,
            'fillColor': palette['primary'][0],
            'strokeColor': palette['accent'][0],
            'lineWidth': 2,
            'alpha': 0.6
        }
        time.sleep(step_delay)
        
        # Inner layers
        for i, scale in enumerate([0.6, 0.35, 0.15]):
            color = palette['primary'][(i + 1) % len(palette['primary'])]
            scaled_points = [[p[0] * scale, p[1] * scale] for p in points]
            
            yield {
                'type': 'polygon',
                'points': scaled_points,
                'fillColor': color,
                'strokeColor': palette['accent'][0] if palette.get('accent') else palette['primary'][0],
                'lineWidth': 1,
                'alpha': 0.8
            }
            time.sleep(step_delay)
        
        # Layer 7: Swastika (optional) - Draw before center dot so it's visible
        if self.config['include_swastika']:
            yield {'type': 'layer', 'name': 'Central Swastika'}
            time.sleep(step_delay)
            
            size = 0.15  # Increased size for better visibility
            arm_length = size
            bend_length = size / self.phi
            # Use white or accent color, fallback to primary
            if palette.get('accent') and len(palette['accent']) > 0:
                color = palette['accent'][0]
            elif palette.get('primary') and len(palette['primary']) > 0:
                color = palette['primary'][0]
            else:
                color = '#FFFFFF'
            
            # Draw all arms of swastika
            for i in range(4):
                angle = i * np.pi / 2
                x2 = arm_length * np.cos(angle)
                y2 = arm_length * np.sin(angle)
                
                # Main arm from center
                yield {
                    'type': 'line',
                    'from': [0.0, 0.0],
                    'to': [float(x2), float(y2)],
                    'color': color,
                    'lineWidth': 5
                }
                time.sleep(step_delay * 0.3)
                
                bend_angle = angle + np.pi / 2
                x3 = x2 + bend_length * np.cos(bend_angle)
                y3 = y2 + bend_length * np.sin(bend_angle)
                
                # Bent section
                yield {
                    'type': 'line',
                    'from': [float(x2), float(y2)],
                    'to': [float(x3), float(y3)],
                    'color': color,
                    'lineWidth': 5
                }
                time.sleep(step_delay * 0.3)
        
        # Center dot (drawn after swastika so swastika is visible)
        yield {
            'type': 'circle',
            'center': [0.0, 0.0],
            'radius': 0.08,
            'color': palette['accent'][0] if palette.get('accent') else palette['primary'][0],
            'fill': True
        }
        time.sleep(step_delay)
        
        # Layer 8: Corner diyas
        if self.config['include_diyas']:
            yield {'type': 'layer', 'name': 'Corner Diyas (Oil Lamps)'}
            time.sleep(step_delay)
            
            positions = [(0.7, 0.7), (-0.7, 0.7), (-0.7, -0.7), (0.7, -0.7)]
            
            for cx, cy in positions:
                # Base ellipse
                yield {
                    'type': 'ellipse',
                    'center': [float(cx), float(cy - 0.02)],
                    'width': 0.1,
                    'height': 0.04,
                    'fillColor': palette['primary'][0],
                    'strokeColor': palette['accent'][0],
                    'lineWidth': 1
                }
                time.sleep(step_delay * 0.5)
                
                # Flame (parabolic)
                t = np.linspace(-1, 1, 50)
                flame_h, flame_w = 0.1, 0.02
                fx = cx + flame_w * t * (1 - t**2)
                fy = cy + 0.02 + flame_h * (1 - t**2)
                flame_points = [[float(fx[i]), float(fy[i])] for i in range(len(fx))]
                
                yield {
                    'type': 'polygon',
                    'points': flame_points,
                    'fillColor': '#FF6F00',
                    'alpha': 0.9
                }
                time.sleep(step_delay * 0.3)
                
                # Inner flame
                fx_in = cx + flame_w * 0.5 * t * (1 - t**2)
                fy_in = cy + 0.03 + flame_h * 0.6 * (1 - t**2)
                flame_inner_points = [[float(fx_in[i]), float(fy_in[i])] for i in range(len(fx_in))]
                
                yield {
                    'type': 'polygon',
                    'points': flame_inner_points,
                    'fillColor': '#FFD54F',
                    'alpha': 0.95
                }
                time.sleep(step_delay * 0.3)
        
        # Layer 9: Outer decorative ring
        yield {'type': 'layer', 'name': 'Outer Decorative Ring'}
        time.sleep(step_delay)
        
        n_dots = self.config['symmetry'] * 4
        for i in range(n_dots):
            angle = 2 * np.pi * i / n_dots
            x, y = 1.02 * np.cos(angle), 1.02 * np.sin(angle)
            color = palette['primary'][i % len(palette['primary'])]
            
            yield {
                'type': 'circle',
                'center': [float(x), float(y)],
                'radius': 0.06,
                'color': color,
                'fill': True
            }
            time.sleep(step_delay * 0.2)
        
        # Connecting arcs
        t = np.linspace(0, 2 * np.pi, 200)
        r = 0.98 + 0.02 * np.sin(n_dots * t)
        arc_points = [[float(r[i] * np.cos(t[i])), float(r[i] * np.sin(t[i]))] for i in range(len(t))]
        
        yield {
            'type': 'polyline',
            'points': arc_points,
            'color': palette['accent'][0],
            'lineWidth': 1.5,
            'alpha': 0.7
        }
        time.sleep(step_delay)
        
        # Remove outer square and its corner dots after generation completes
        if outer_square_info:
            bg_color = palette['background']
            
            # Erase outer square by drawing over it with background color (thicker line to cover)
            yield {
                'type': 'polyline',
                'points': outer_square_info['points'],
                'color': bg_color,
                'lineWidth': outer_square_info['lineWidth'] + 2,  # Thicker to ensure coverage
                'fill': False,
                'erase': True  # Mark as erase operation
            }
            time.sleep(step_delay * 0.1)
            
            # Erase corner dots by drawing over them with background color
            for corner_pt in outer_square_info['corner_points']:
                yield {
                    'type': 'circle',
                    'center': corner_pt,
                    'radius': 0.05,  # Slightly larger to ensure coverage
                    'color': bg_color,
                    'fill': True,
                    'erase': True  # Mark as erase operation
                }
                time.sleep(step_delay * 0.1)
        
        # Send completion signal
        yield {'type': 'complete'}

    def validate_config(self):
        """Validate and clamp configuration values to safe ranges."""
        c = self.config
        # Basic clamps
        c['size'] = int(max(4, min(32, c.get('size', 12))))
        c['symmetry'] = int(c.get('symmetry', 8))
        if c['symmetry'] not in [4, 6, 8, 12, 16]:
            c['symmetry'] = 8
        c['layers'] = int(max(1, min(12, c.get('layers', 5))))
        c['dot_count'] = int(max(10, min(1000, c.get('dot_count', 150))))
        c['l_system_iterations'] = int(max(1, min(6, c.get('l_system_iterations', 4))))
        c['border_iterations'] = int(max(1, min(6, c.get('border_iterations', 3))))
        c['central_petals'] = int(max(2, min(64, c.get('central_petals', 8))))
        # Ensure keys exist
        c.setdefault('color_scheme', 'traditional')
        c.setdefault('dot_grid_type', 'fibonacci')
        c.setdefault('central_pattern', 'rose')
        c.setdefault('l_system_pattern', 'vine')
        c.setdefault('border_pattern', 'kolam_square')
        c.setdefault('include_diyas', True)
        c.setdefault('include_swastika', False)
        c.setdefault('seed', None)

    def generate_and_save(self, png_path: str, svg_path: Optional[str] = None,
                          dpi: int = 300, preview: bool = False, close_fig: bool = True) -> Tuple[str, Optional[str]]:
        """Generate the rangoli and save PNG (and optional SVG).

        If preview=True, reduces detail for faster rendering.
        Returns tuple of saved paths (png_path, svg_path)
        """
        import os

        # Backup original config
        orig = self.config.copy()

        try:
            if preview:
                # Reduce some parameters for a quick preview
                self.config['dot_count'] = min(80, int(self.config.get('dot_count', 150)))
                self.config['l_system_iterations'] = min(3, int(self.config.get('l_system_iterations', 4)))
                self.config['border_iterations'] = min(2, int(self.config.get('border_iterations', 3)))

            fig, ax = self.generate()

            # Add title if not present
            try:
                ax.set_title('Chowkpurana Rangoli', color=self.palette['accent'][0])
            except Exception:
                pass

            # Ensure directories exist
            png_dir = os.path.dirname(png_path)
            if png_dir and not os.path.exists(png_dir):
                os.makedirs(png_dir, exist_ok=True)

            self.save(png_path, dpi=dpi)

            if svg_path:
                svg_dir = os.path.dirname(svg_path)
                if svg_dir and not os.path.exists(svg_dir):
                    os.makedirs(svg_dir, exist_ok=True)
                self.save(svg_path, dpi=dpi)

            return png_path, svg_path
        finally:
            # Close figure to free memory
            try:
                import matplotlib.pyplot as _plt
                _plt.close(self.fig)
            except Exception:
                pass
            # Restore config
            self.config = orig
    
    def save(self, filename: str, dpi: int = 300):
        """Save rangoli to file"""
        if self.fig:
            # ensure directory exists
            d = os.path.dirname(filename)
            if d and not os.path.exists(d):
                os.makedirs(d, exist_ok=True)
            self.fig.savefig(filename, dpi=dpi, bbox_inches='tight',
                           facecolor=self.fig.get_facecolor(), edgecolor='none')
            print(f"✓ Saved: {filename}")
    
    def show(self):
        """Display the rangoli"""
        plt.tight_layout()
        plt.show()


# ============== INTERACTIVE CLI ==============

def get_user_input() -> Dict:
    """Interactive menu to get user configuration"""
    print("\n" + "="*60)
    print("   🪷 CHOWKPURANA RANGOLI GENERATOR 🪷")
    print("   Mathematical Folk Art Generator")
    print("="*60 + "\n")
    
    config = {}
    
    # Canvas size
    print("1. Canvas Size")
    print("   [1] Small (8 inches)  [2] Medium (12 inches)  [3] Large (16 inches)")
    choice = input("   Enter choice [1-3, default=2]: ").strip() or '2'
    config['size'] = {1: 8, 2: 12, 3: 16}.get(int(choice), 12)
    
    # Symmetry
    print("\n2. Symmetry Fold")
    print("   [4] 4-fold  [6] 6-fold  [8] 8-fold  [12] 12-fold  [16] 16-fold")
    choice = input("   Enter choice [4/6/8/12/16, default=8]: ").strip() or '8'
    config['symmetry'] = int(choice) if choice in ['4', '6', '8', '12', '16'] else 8
    
    # Layers
    print("\n3. Number of Nested Square Layers")
    choice = input("   Enter number [3-7, default=5]: ").strip() or '5'
    config['layers'] = max(3, min(7, int(choice)))
    
    # Color scheme
    print("\n4. Color Scheme")
    schemes = list(ColorSchemes.PALETTES.keys())
    for i, scheme in enumerate(schemes, 1):
        print(f"   [{i}] {scheme}")
    choice = input(f"   Enter choice [1-{len(schemes)}, default=1]: ").strip() or '1'
    config['color_scheme'] = schemes[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(schemes) else 'traditional'
    
    # Dot grid
    print("\n5. Dot Grid Pattern")
    grids = ['fibonacci', 'square', 'triangular', 'circular']
    for i, grid in enumerate(grids, 1):
        print(f"   [{i}] {grid}")
    choice = input("   Enter choice [1-4, default=1]: ").strip() or '1'
    config['dot_grid_type'] = grids[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= 4 else 'fibonacci'
    
    # Dot count
    choice = input("\n6. Number of Dots [50-300, default=150]: ").strip() or '150'
    config['dot_count'] = max(50, min(300, int(choice)))
    
    # Central pattern
    print("\n7. Central Mandala Pattern")
    patterns = ['rose', 'maurer', 'epicycloid', 'spirograph', 'lissajous', 'superellipse']
    for i, pattern in enumerate(patterns, 1):
        print(f"   [{i}] {pattern}")
    choice = input("   Enter choice [1-6, default=1]: ").strip() or '1'
    config['central_pattern'] = patterns[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= 6 else 'rose'
    
    # Central petals
    choice = input("\n8. Number of Petals/Lobes in Center [4-16, default=8]: ").strip() or '8'
    config['central_petals'] = max(4, min(16, int(choice)))
    
    # L-system for vines
    print("\n9. L-System Pattern for Decorations")
    lsys_patterns = list(LSystem.PRESETS.keys())
    for i, pattern in enumerate(lsys_patterns, 1):
        desc = LSystem.PRESETS[pattern]['description']
        print(f"   [{i}] {pattern}: {desc}")
    choice = input(f"   Enter choice [1-{len(lsys_patterns)}, default=1]: ").strip() or '1'
    config['l_system_pattern'] = lsys_patterns[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(lsys_patterns) else 'vine'
    
    # L-system iterations
    choice = input("\n10. L-System Iterations (complexity) [2-5, default=4]: ").strip() or '4'
    config['l_system_iterations'] = max(2, min(5, int(choice)))
    
    # Border pattern
    print("\n11. Border L-System Pattern")
    for i, pattern in enumerate(lsys_patterns, 1):
        print(f"   [{i}] {pattern}")
    choice = input(f"   Enter choice [1-{len(lsys_patterns)}, default=7]: ").strip() or '7'
    config['border_pattern'] = lsys_patterns[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(lsys_patterns) else 'kolam_square'
    
    # Border iterations
    choice = input("\n12. Border Pattern Iterations [2-4, default=3]: ").strip() or '3'
    config['border_iterations'] = max(2, min(4, int(choice)))
    
    # Diyas
    choice = input("\n13. Include Diyas (oil lamps)? [y/n, default=y]: ").strip().lower() or 'y'
    config['include_diyas'] = choice == 'y'
    
    # Swastika
    choice = input("\n14. Include central Swastika symbol? [y/n, default=n]: ").strip().lower() or 'n'
    config['include_swastika'] = choice == 'y'
    
    # Seed
    choice = input("\n15. Random Seed (for reproducibility, leave empty for random): ").strip()
    config['seed'] = int(choice) if choice.isdigit() else None
    
    return config


def run_cli_args():
    """Parse command line arguments"""
    parser = argparse.ArgumentParser(description='Chowkpurana Rangoli Generator')
    parser.add_argument('--size', type=int, default=12, help='Canvas size in inches')
    parser.add_argument('--symmetry', type=int, default=8, choices=[4, 6, 8, 12, 16], help='Symmetry fold')
    parser.add_argument('--layers', type=int, default=5, help='Number of nested square layers')
    parser.add_argument('--color-scheme', type=str, default='traditional', 
                       choices=list(ColorSchemes.PALETTES.keys()), help='Color scheme')
    parser.add_argument('--dot-grid', type=str, default='fibonacci',
                       choices=['fibonacci', 'square', 'triangular', 'circular'], help='Dot grid type')
    parser.add_argument('--dots', type=int, default=150, help='Number of dots')
    parser.add_argument('--central-pattern', type=str, default='rose',
                       choices=['rose', 'maurer', 'epicycloid', 'spirograph', 'lissajous', 'superellipse'])
    parser.add_argument('--petals', type=int, default=8, help='Number of petals/lobes in center')
    parser.add_argument('--l-system', type=str, default='vine',
                       choices=list(LSystem.PRESETS.keys()), help='L-system pattern for decorations')
    parser.add_argument('--l-iterations', type=int, default=4, help='L-system iterations')
    parser.add_argument('--border-pattern', type=str, default='kolam_square',
                       choices=list(LSystem.PRESETS.keys()), help='Border L-system pattern')
    parser.add_argument('--border-iterations', type=int, default=3, help='Border pattern iterations')
    parser.add_argument('--diyas', action='store_true', default=True, help='Include diyas')
    parser.add_argument('--no-diyas', action='store_false', dest='diyas', help='Exclude diyas')
    parser.add_argument('--swastika', action='store_true', default=False, help='Include swastika')
    parser.add_argument('--seed', type=int, default=None, help='Random seed')
    parser.add_argument('--output', type=str, default='chowkpurana_rangoli.png', help='Output filename')
    parser.add_argument('--interactive', '-i', action='store_true', help='Run interactive mode')
    parser.add_argument('--list-presets', action='store_true', help='List all L-system presets')
    
    return parser.parse_args()


def main():
    """Main entry point"""
    args = run_cli_args()
    
    if args.list_presets:
        print("\n📜 Available L-System Presets:\n")
        for name, preset in LSystem.PRESETS.items():
            print(f"  • {name}: {preset['description']}")
            print(f"    Axiom: {preset['axiom']}, Angle: {preset['angle']}°\n")
        return
    
    if args.interactive:
        config = get_user_input()
    else:
        config = {
            'size': args.size,
            'symmetry': args.symmetry,
            'layers': args.layers,
            'color_scheme': args.color_scheme,
            'dot_grid_type': args.dot_grid,
            'dot_count': args.dots,
            'central_pattern': args.central_pattern,
            'central_petals': args.petals,
            'l_system_pattern': args.l_system,
            'l_system_iterations': args.l_iterations,
            'border_pattern': args.border_pattern,
            'border_iterations': args.border_iterations,
            'include_diyas': args.diyas,
            'include_swastika': args.swastika,
            'seed': args.seed
        }
    
    print("\n🎨 Generating Chowkpurana Rangoli...")
    print(f"   Configuration: {config}\n")
    
    generator = ChowkpuranaGenerator(config)
    fig, ax = generator.generate()
    
    # Add title
    ax.set_title('Chowkpurana Rangoli\nMathematically Generated', 
                color=generator.palette['accent'][0], fontsize=14, fontweight='bold', pad=15)
    
    # Save
    output = args.output if not args.interactive else input("\nEnter output filename [chowkpurana_rangoli.png]: ").strip() or 'chowkpurana_rangoli.png'
    generator.save(output, dpi=300)
    
    # Also save SVG
    svg_output = output.rsplit('.', 1)[0] + '.svg'
    generator.save(svg_output)
    
    print("\n✨ Rangoli generation complete!")
    generator.show()


if __name__ == "__main__":
    main()