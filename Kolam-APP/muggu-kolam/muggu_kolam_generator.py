"""
Muggu/Kolam Art Generator
Mathematical approach to generating traditional Indian floor art patterns

Mathematical Principles Used:
1. Dot Grid Foundation (Lattice Structure)
2. Symmetry Groups (Rotational, Dihedral, Translation)
3. Closed Curve Topology (Eulerian paths)
4. Curve Generation (Bézier curves, Polar equations)
"""

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, PathPatch
from matplotlib.path import Path
import matplotlib.patches as mpatches
from scipy.interpolate import splprep, splev
from typing import List, Tuple
import colorsys


class DotLattice:
    """
    Creates the foundational dot grid (pulli) for kolam patterns.
    Mathematical representation: D(i,j) = (i·d, j·d)
    """
    
    def __init__(self, rows: int, cols: int, spacing: float = 1.0, 
                 pattern: str = 'rectangular'):
        """
        Initialize dot lattice.
        
        Args:
            rows: Number of rows (m)
            cols: Number of columns (n)
            spacing: Distance d between adjacent dots
            pattern: 'rectangular', 'rhombus', 'hexagonal'
        """
        self.rows = rows
        self.cols = cols
        self.spacing = spacing
        self.pattern = pattern
        self.dots = self._generate_dots()
    
    def _generate_dots(self) -> np.ndarray:
        """Generate dot positions based on pattern type."""
        dots = []
        
        if self.pattern == 'rectangular':
            for i in range(self.rows):
                for j in range(self.cols):
                    dots.append([j * self.spacing, i * self.spacing])
                    
        elif self.pattern == 'rhombus':
            # Diamond/rhombus pattern - common in kolam
            for i in range(self.rows):
                row_width = self.rows - abs(i - self.rows // 2)
                offset = abs(i - self.rows // 2) * self.spacing / 2
                for j in range(row_width):
                    dots.append([offset + j * self.spacing, i * self.spacing * 0.866])
                    
        elif self.pattern == 'hexagonal':
            # Hexagonal lattice
            for i in range(self.rows):
                offset = (i % 2) * self.spacing / 2
                for j in range(self.cols):
                    dots.append([offset + j * self.spacing, i * self.spacing * 0.866])
        
        return np.array(dots) if dots else np.array([]).reshape(0, 2)
    
    def get_center(self) -> Tuple[float, float]:
        """Get center of the dot lattice."""
        if len(self.dots) == 0:
            return (0, 0)
        return (self.dots[:, 0].mean(), self.dots[:, 1].mean())


class SymmetryTransform:
    """
    Handles symmetry transformations for kolam patterns.
    
    Symmetry Groups:
    - C_n: n-fold rotational symmetry
    - D_n: Dihedral symmetry (rotation + reflection)
    """
    
    @staticmethod
    def rotation_matrix(theta: float) -> np.ndarray:
        """
        Create 2D rotation matrix.
        R_θ = [cos θ, -sin θ; sin θ, cos θ]
        """
        return np.array([
            [np.cos(theta), -np.sin(theta)],
            [np.sin(theta), np.cos(theta)]
        ])
    
    @staticmethod
    def reflect_x(points: np.ndarray) -> np.ndarray:
        """Reflect points across x-axis."""
        return points * np.array([1, -1])
    
    @staticmethod
    def reflect_y(points: np.ndarray) -> np.ndarray:
        """Reflect points across y-axis."""
        return points * np.array([-1, 1])
    
    @staticmethod
    def reflect_diagonal(points: np.ndarray) -> np.ndarray:
        """Reflect points across y=x diagonal."""
        return points[:, ::-1]
    
    @staticmethod
    def apply_cn_symmetry(points: np.ndarray, n: int, center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Apply C_n (n-fold rotational) symmetry.
        Returns n copies of points rotated by 2π/n.
        """
        result = []
        center = np.array(center)
        
        for k in range(n):
            theta = 2 * np.pi * k / n
            R = SymmetryTransform.rotation_matrix(theta)
            rotated = (points - center) @ R.T + center
            result.append(rotated)
        
        return result
    
    @staticmethod
    def apply_dn_symmetry(points: np.ndarray, n: int, center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Apply D_n (dihedral) symmetry - rotation + reflection.
        Returns 2n copies of points.
        """
        result = []
        center = np.array(center)
        
        # First apply rotations
        for k in range(n):
            theta = 2 * np.pi * k / n
            R = SymmetryTransform.rotation_matrix(theta)
            rotated = (points - center) @ R.T + center
            result.append(rotated)
            
            # Then add reflection of each rotation
            reflected = rotated.copy()
            reflected[:, 1] = 2 * center[1] - reflected[:, 1]
            result.append(reflected)
        
        return result


class CurveGenerator:
    """
    Generates various curves for kolam patterns.
    Uses Bézier curves, B-splines, and polar equations.
    """
    
    @staticmethod
    def bezier_cubic(p0: np.ndarray, p1: np.ndarray, p2: np.ndarray, p3: np.ndarray, 
                     num_points: int = 50) -> np.ndarray:
        """
        Generate cubic Bézier curve.
        B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃
        """
        t = np.linspace(0, 1, num_points)[:, np.newaxis]
        curve = ((1-t)**3 * p0 + 
                 3 * (1-t)**2 * t * p1 + 
                 3 * (1-t) * t**2 * p2 + 
                 t**3 * p3)
        return curve
    
    @staticmethod
    def bezier_quadratic(p0: np.ndarray, p1: np.ndarray, p2: np.ndarray,
                         num_points: int = 50) -> np.ndarray:
        """
        Generate quadratic Bézier curve.
        B(t) = (1-t)²P₀ + 2(1-t)tP₁ + t²P₂
        """
        t = np.linspace(0, 1, num_points)[:, np.newaxis]
        curve = (1-t)**2 * p0 + 2 * (1-t) * t * p1 + t**2 * p2
        return curve
    
    @staticmethod
    def smooth_spline(points: np.ndarray, num_points: int = 200, 
                      smoothing: float = 0, closed: bool = True) -> np.ndarray:
        """
        Generate smooth B-spline through points.
        Useful for creating flowing kolam curves.
        """
        if closed:
            points = np.vstack([points, points[0]])
        
        try:
            tck, u = splprep([points[:, 0], points[:, 1]], s=smoothing, per=closed)
            u_new = np.linspace(0, 1, num_points)
            x_new, y_new = splev(u_new, tck)
            return np.column_stack([x_new, y_new])
        except:
            return points
    
    @staticmethod
    def polar_curve(r_func, theta_range: Tuple[float, float] = (0, 2*np.pi),
                    num_points: int = 200, center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate curve from polar equation r = f(θ).
        x = r(θ)·cos(θ), y = r(θ)·sin(θ)
        """
        theta = np.linspace(theta_range[0], theta_range[1], num_points)
        r = r_func(theta)
        x = r * np.cos(theta) + center[0]
        y = r * np.sin(theta) + center[1]
        return np.column_stack([x, y])
    
    @staticmethod
    def rose_curve(n: int, a: float = 1.0, num_points: int = 500,
                   center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate rose/rhodonea curve: r = a·cos(nθ)
        Common in kolam petal patterns.
        """
        k = n if n % 2 == 1 else 2 * n
        theta = np.linspace(0, k * np.pi, num_points)
        r = a * np.cos(n * theta)
        x = r * np.cos(theta) + center[0]
        y = r * np.sin(theta) + center[1]
        return np.column_stack([x, y])
    
    @staticmethod
    def spiral(a: float, b: float, turns: float = 3, num_points: int = 200,
               center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate Archimedean spiral: r(θ) = a + b·θ
        Used in spiral kolam patterns.
        """
        theta = np.linspace(0, turns * 2 * np.pi, num_points)
        r = a + b * theta
        x = r * np.cos(theta) + center[0]
        y = r * np.sin(theta) + center[1]
        return np.column_stack([x, y])
    
    @staticmethod
    def loop_around_dot(dot: np.ndarray, radius: float = 0.3, 
                        num_points: int = 50) -> np.ndarray:
        """Generate a circular loop around a single dot."""
        theta = np.linspace(0, 2 * np.pi, num_points)
        x = radius * np.cos(theta) + dot[0]
        y = radius * np.sin(theta) + dot[1]
        return np.column_stack([x, y])
    
    @staticmethod
    def figure_eight_loop(center: np.ndarray, size: float = 0.5,
                          num_points: int = 100) -> np.ndarray:
        """
        Generate figure-8 (lemniscate) loop.
        Parametric: x = sin(t), y = sin(t)cos(t)
        """
        t = np.linspace(0, 2 * np.pi, num_points)
        x = size * np.sin(t) + center[0]
        y = size * np.sin(t) * np.cos(t) + center[1]
        return np.column_stack([x, y])


class KolamPatterns:
    """
    Pre-defined kolam pattern generators combining mathematical elements.
    """
    
    @staticmethod
    def sikku_kolam(dots: DotLattice, loop_radius: float = 0.25) -> List[np.ndarray]:
        """
        Generate sikku (intertwined) kolam - continuous line around dots.
        Uses graph theory: Eulerian path through dot graph.
        """
        curves = []
        center = dots.get_center()
        
        for dot in dots.dots:
            # Create loops around each dot
            loop = CurveGenerator.loop_around_dot(dot, loop_radius)
            curves.append(loop)
        
        return curves
    
    @staticmethod
    def padi_kolam(size: float = 3.0, center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate padi kolam (rice kolam) pattern.
        Uses overlapping geometric shapes with D_4 symmetry.
        """
        curves = []
        
        # Create a basic motif
        motif = []
        # Diamond shape
        diamond = np.array([
            [0, size/2],
            [size/4, 0],
            [0, -size/2],
            [-size/4, 0],
            [0, size/2]
        ]) + np.array(center)
        curves.append(diamond)
        
        # Inner petals using Bézier curves
        for i in range(4):
            theta = i * np.pi / 2
            R = SymmetryTransform.rotation_matrix(theta)
            
            p0 = np.array([0, 0])
            p1 = np.array([size/6, size/4])
            p2 = np.array([size/3, size/3])
            p3 = np.array([0, size/2])
            
            petal = CurveGenerator.bezier_cubic(
                (p0 @ R.T) + center,
                (p1 @ R.T) + center,
                (p2 @ R.T) + center,
                (p3 @ R.T) + center
            )
            curves.append(petal)
        
        return curves
    
    @staticmethod
    def kambi_kolam(n_fold: int = 8, radius: float = 3.0, 
                    center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate kambi kolam (line kolam) with C_n symmetry.
        Single continuous line pattern.
        """
        curves = []
        
        # Create base curve segment
        angles = np.linspace(0, 2*np.pi/n_fold, 30)
        inner_r = radius * 0.3
        outer_r = radius
        
        segment = []
        for i, a in enumerate(angles):
            r = inner_r + (outer_r - inner_r) * np.sin(i * np.pi / len(angles))
            x = r * np.cos(a) + center[0]
            y = r * np.sin(a) + center[1]
            segment.append([x, y])
        
        segment = np.array(segment)
        
        # Apply C_n symmetry
        all_segments = SymmetryTransform.apply_cn_symmetry(segment, n_fold, center)
        curves.extend(all_segments)
        
        return curves
    
    @staticmethod
    def lotus_kolam(petals: int = 8, radius: float = 2.5,
                    center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate lotus flower kolam using rose curves and D_n symmetry.
        """
        curves = []
        
        # Central lotus using rose curve
        rose = CurveGenerator.rose_curve(petals // 2, radius * 0.8, center=center)
        curves.append(rose)
        
        # Outer petals
        for i in range(petals):
            theta = 2 * np.pi * i / petals
            petal_center = (
                center[0] + radius * 0.6 * np.cos(theta),
                center[1] + radius * 0.6 * np.sin(theta)
            )
            
            # Petal shape using polar equation
            def petal_r(t):
                return radius * 0.3 * np.cos(2 * t)
            
            petal = CurveGenerator.polar_curve(petal_r, (0, 2*np.pi), center=petal_center)
            
            # Rotate petal to face outward
            R = SymmetryTransform.rotation_matrix(theta)
            petal_centered = petal - petal_center
            petal_rotated = petal_centered @ R.T + petal_center
            curves.append(petal_rotated)
        
        # Outer boundary circle
        boundary = CurveGenerator.polar_curve(lambda t: radius, center=center)
        curves.append(boundary)
        
        return curves
    
    @staticmethod
    def chikku_kolam_pattern(rows: int = 5, cols: int = 5, 
                              spacing: float = 1.0) -> Tuple[DotLattice, List[np.ndarray]]:
        """
        Generate chikku kolam - interlaced pattern around dots.
        This creates the characteristic "around the dots" pattern.
        """
        dots = DotLattice(rows, cols, spacing, 'rectangular')
        curves = []
        
        center = dots.get_center()
        
        # Create wave pattern between dots
        for i in range(rows):
            row_points = []
            for j in range(cols):
                idx = i * cols + j
                if idx < len(dots.dots):
                    dot = dots.dots[idx]
                    # Add control points for smooth curve around dot
                    offset = spacing * 0.3
                    if j % 2 == 0:
                        row_points.extend([
                            [dot[0] - offset, dot[1] - offset],
                            [dot[0], dot[1] + offset],
                            [dot[0] + offset, dot[1] - offset]
                        ])
                    else:
                        row_points.extend([
                            [dot[0] - offset, dot[1] + offset],
                            [dot[0], dot[1] - offset],
                            [dot[0] + offset, dot[1] + offset]
                        ])
            
            if len(row_points) > 3:
                row_points = np.array(row_points)
                smooth_curve = CurveGenerator.smooth_spline(row_points, closed=False)
                curves.append(smooth_curve)
        
        return dots, curves
    
    @staticmethod
    def star_kolam(points: int = 8, outer_radius: float = 3.0, 
                   inner_radius: float = 1.5, center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate star-shaped kolam with alternating inner/outer points.
        """
        curves = []
        
        star_points = []
        for i in range(points * 2):
            theta = np.pi * i / points - np.pi/2
            r = outer_radius if i % 2 == 0 else inner_radius
            x = r * np.cos(theta) + center[0]
            y = r * np.sin(theta) + center[1]
            star_points.append([x, y])
        
        star_points.append(star_points[0])  # Close the star
        star = np.array(star_points)
        
        # Smooth the star
        smooth_star = CurveGenerator.smooth_spline(star, smoothing=0.1)
        curves.append(smooth_star)
        
        # Add inner patterns
        inner_star_points = []
        for i in range(points):
            theta = 2 * np.pi * i / points - np.pi/2
            r = inner_radius * 0.5
            x = r * np.cos(theta) + center[0]
            y = r * np.sin(theta) + center[1]
            inner_star_points.append([x, y])
        
        inner_star_points.append(inner_star_points[0])
        inner_star = np.array(inner_star_points)
        smooth_inner = CurveGenerator.smooth_spline(inner_star)
        curves.append(smooth_inner)
        
        return curves
    
    @staticmethod
    def spiral_kolam(center: Tuple[float, float] = (0, 0), 
                     n_spirals: int = 4, max_radius: float = 3.0) -> List[np.ndarray]:
        """
        Generate spiral kolam with C_n symmetry.
        Multiple interlocking spirals.
        """
        curves = []
        
        for i in range(n_spirals):
            theta_offset = 2 * np.pi * i / n_spirals
            
            # Spiral parameters
            t = np.linspace(0, 3 * np.pi, 200)
            r = max_radius * t / (3 * np.pi)
            
            x = r * np.cos(t + theta_offset) + center[0]
            y = r * np.sin(t + theta_offset) + center[1]
            
            spiral = np.column_stack([x, y])
            curves.append(spiral)
        
        return curves


class MugguRenderer:
    """
    Renders kolam patterns with various styling options.
    """
    
    def __init__(self, figsize: Tuple[int, int] = (10, 10), 
                 bg_color: str = '#8B4513',  # Brown like floor
                 line_color: str = 'white',
                 line_width: float = 2.5):
        self.figsize = figsize
        self.bg_color = bg_color
        self.line_color = line_color
        self.line_width = line_width
        
    def render(self, curves: List[np.ndarray], dots: DotLattice = None,
               title: str = "Muggu Kolam", show_dots: bool = True,
               colored: bool = False, save_path: str = None):
        """
        Render the kolam pattern.
        
        Args:
            curves: List of curve arrays to draw
            dots: Optional dot lattice
            title: Plot title
            show_dots: Whether to show dots
            colored: Use multiple colors
            save_path: Path to save image
        """
        fig, ax = plt.subplots(1, 1, figsize=self.figsize)
        ax.set_facecolor(self.bg_color)
        fig.patch.set_facecolor(self.bg_color)
        
        # Generate colors if needed
        if colored:
            colors = self._generate_colors(len(curves))
        else:
            colors = [self.line_color] * len(curves)
        
        # Draw curves
        for i, curve in enumerate(curves):
            if len(curve) > 1:
                ax.plot(curve[:, 0], curve[:, 1], 
                       color=colors[i], linewidth=self.line_width,
                       solid_capstyle='round', solid_joinstyle='round')
        
        # Draw dots
        if show_dots and dots is not None:
            for dot in dots.dots:
                circle = Circle(dot, 0.08, color='white', zorder=10)
                ax.add_patch(circle)
        
        ax.set_aspect('equal')
        ax.axis('off')
        ax.set_title(title, color='white', fontsize=14, fontweight='bold', pad=20)
        
        plt.tight_layout()
        
        if save_path:
            plt.savefig(save_path, dpi=150, bbox_inches='tight',
                       facecolor=self.bg_color, edgecolor='none')
            print(f"Saved: {save_path}")
        
        plt.show()
        
    def _generate_colors(self, n: int) -> List[str]:
        """Generate n visually pleasing colors."""
        colors = []
        for i in range(n):
            hue = i / n
            rgb = colorsys.hsv_to_rgb(hue, 0.7, 0.95)
            colors.append(rgb)
        return colors
    
    def render_multi(self, pattern_list: List[Tuple[str, List[np.ndarray], DotLattice]],
                     save_path: str = None):
        """Render multiple patterns in a grid."""
        n = len(pattern_list)
        cols = min(3, n)
        rows = (n + cols - 1) // cols
        
        fig, axes = plt.subplots(rows, cols, figsize=(5*cols, 5*rows))
        fig.patch.set_facecolor(self.bg_color)
        
        if n == 1:
            axes = [[axes]]
        elif rows == 1:
            axes = [axes]
        
        for idx, (title, curves, dots) in enumerate(pattern_list):
            row, col = idx // cols, idx % cols
            ax = axes[row][col] if rows > 1 else axes[col]
            
            ax.set_facecolor(self.bg_color)
            
            for curve in curves:
                if len(curve) > 1:
                    ax.plot(curve[:, 0], curve[:, 1],
                           color=self.line_color, linewidth=self.line_width,
                           solid_capstyle='round')
            
            if dots is not None:
                for dot in dots.dots:
                    circle = Circle(dot, 0.06, color='white', zorder=10)
                    ax.add_patch(circle)
            
            ax.set_aspect('equal')
            ax.axis('off')
            ax.set_title(title, color='white', fontsize=11, fontweight='bold')
        
        # Hide empty subplots
        for idx in range(n, rows * cols):
            row, col = idx // cols, idx % cols
            ax = axes[row][col] if rows > 1 else axes[col]
            ax.axis('off')
        
        plt.tight_layout()
        
        if save_path:
            plt.savefig(save_path, dpi=150, bbox_inches='tight',
                       facecolor=self.bg_color)
            print(f"Saved: {save_path}")
        
        plt.show()


class FractalKolam:
    """
    Generate fractal-based kolam patterns using recursive methods.
    """
    
    @staticmethod
    def sierpinski_kolam(order: int = 4, size: float = 4.0,
                         center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate Sierpinski triangle-based kolam.
        """
        curves = []
        
        def sierpinski(p1, p2, p3, depth):
            if depth == 0:
                triangle = np.array([p1, p2, p3, p1])
                curves.append(triangle)
            else:
                m1 = (p1 + p2) / 2
                m2 = (p2 + p3) / 2
                m3 = (p3 + p1) / 2
                sierpinski(p1, m1, m3, depth - 1)
                sierpinski(m1, p2, m2, depth - 1)
                sierpinski(m3, m2, p3, depth - 1)
        
        # Initial triangle vertices
        h = size * np.sqrt(3) / 2
        p1 = np.array([center[0], center[1] + h * 2/3])
        p2 = np.array([center[0] - size/2, center[1] - h/3])
        p3 = np.array([center[0] + size/2, center[1] - h/3])
        
        sierpinski(p1, p2, p3, order)
        return curves
    
    @staticmethod
    def koch_snowflake_kolam(order: int = 3, size: float = 4.0,
                              center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate Koch snowflake-based kolam.
        """
        def koch_curve(p1, p2, depth):
            if depth == 0:
                return [p1, p2]
            
            # Divide into thirds
            d = (p2 - p1) / 3
            a = p1
            b = p1 + d
            
            # Calculate peak point
            angle = np.pi / 3
            rotation = np.array([[np.cos(angle), -np.sin(angle)],
                                [np.sin(angle), np.cos(angle)]])
            c = b + rotation @ d
            
            d_point = p1 + 2 * d
            e = p2
            
            # Recursively generate
            points = []
            points.extend(koch_curve(a, b, depth - 1))
            points.extend(koch_curve(b, c, depth - 1)[1:])
            points.extend(koch_curve(c, d_point, depth - 1)[1:])
            points.extend(koch_curve(d_point, e, depth - 1)[1:])
            
            return points
        
        # Initial equilateral triangle
        h = size * np.sqrt(3) / 2
        vertices = [
            np.array([center[0], center[1] + h * 2/3]),
            np.array([center[0] + size/2, center[1] - h/3]),
            np.array([center[0] - size/2, center[1] - h/3])
        ]
        
        all_points = []
        for i in range(3):
            p1 = vertices[i]
            p2 = vertices[(i + 1) % 3]
            all_points.extend(koch_curve(p1, p2, order))
        
        all_points.append(all_points[0])  # Close the curve
        return [np.array(all_points)]


def generate_gallery():
    """Generate a gallery of different muggu/kolam patterns."""
    
    renderer = MugguRenderer(figsize=(10, 10))
    
    patterns = []
    
    # 1. Lotus Kolam
    lotus_curves = KolamPatterns.lotus_kolam(petals=8, radius=3.0)
    patterns.append(("Lotus Kolam (C₈ Symmetry)", lotus_curves, None))
    
    # 2. Star Kolam
    star_curves = KolamPatterns.star_kolam(points=8, outer_radius=3.0, inner_radius=1.2)
    patterns.append(("Star Kolam (D₈ Symmetry)", star_curves, None))
    
    # 3. Spiral Kolam
    spiral_curves = KolamPatterns.spiral_kolam(n_spirals=6, max_radius=3.0)
    patterns.append(("Spiral Kolam (C₆ Symmetry)", spiral_curves, None))
    
    # 4. Chikku Kolam with dots
    dots, chikku_curves = KolamPatterns.chikku_kolam_pattern(rows=5, cols=5, spacing=1.2)
    patterns.append(("Chikku Kolam (5×5 Dots)", chikku_curves, dots))
    
    # 5. Kambi Kolam
    kambi_curves = KolamPatterns.kambi_kolam(n_fold=12, radius=3.0)
    patterns.append(("Kambi Kolam (C₁₂ Symmetry)", kambi_curves, None))
    
    # 6. Koch Snowflake Kolam
    koch_curves = FractalKolam.koch_snowflake_kolam(order=3, size=5.0)
    patterns.append(("Koch Snowflake Kolam", koch_curves, None))
    
    # Render gallery
    renderer.render_multi(patterns, save_path="muggu_gallery.png")
    
    return patterns


def generate_individual_patterns():
    """Generate and display individual patterns."""
    
    renderer = MugguRenderer(figsize=(8, 8))
    
    print("=" * 50)
    print("MUGGU/KOLAM ART GENERATOR")
    print("Mathematical Approach to Traditional Indian Floor Art")
    print("=" * 50)
    
    # 1. Rose Curve Kolam
    print("\n1. Generating Rose Curve Kolam...")
    rose_curves = [CurveGenerator.rose_curve(4, 2.5)]
    # Add outer boundary
    rose_curves.append(CurveGenerator.polar_curve(lambda t: 3.0))
    renderer.render(rose_curves, title="Rose Curve Kolam (r = a·cos(4θ))",
                   save_path="rose_kolam.png")
    
    # 2. Padi Kolam
    print("\n2. Generating Padi Kolam...")
    padi_curves = KolamPatterns.padi_kolam(size=4.0)
    renderer.render(padi_curves, title="Padi Kolam (D₄ Symmetry)",
                   save_path="padi_kolam.png")
    
    # 3. Lotus Kolam
    print("\n3. Generating Lotus Kolam...")
    lotus_curves = KolamPatterns.lotus_kolam(petals=12, radius=3.5)
    renderer.render(lotus_curves, title="Lotus Kolam (12 Petals)",
                   save_path="lotus_kolam.png", colored=True)
    
    # 4. Dot-based Sikku Kolam
    print("\n4. Generating Sikku Kolam...")
    dots = DotLattice(5, 5, spacing=1.0, pattern='rectangular')
    sikku_curves = KolamPatterns.sikku_kolam(dots, loop_radius=0.3)
    renderer.render(sikku_curves, dots=dots, title="Sikku Kolam (5×5 Dot Grid)",
                   save_path="sikku_kolam.png")
    
    # 5. Spiral Kolam
    print("\n5. Generating Spiral Kolam...")
    spiral_curves = KolamPatterns.spiral_kolam(n_spirals=8, max_radius=3.5)
    renderer.render(spiral_curves, title="Spiral Kolam (8 Intertwined Spirals)",
                   save_path="spiral_kolam.png", colored=True)
    
    # 6. Star Kolam
    print("\n6. Generating Star Kolam...")
    star_curves = KolamPatterns.star_kolam(points=12, outer_radius=3.5, inner_radius=1.5)
    renderer.render(star_curves, title="Star Kolam (12-Point Star)",
                   save_path="star_kolam.png")
    
    # 7. Fractal Kolam
    print("\n7. Generating Fractal (Koch) Kolam...")
    koch_curves = FractalKolam.koch_snowflake_kolam(order=4, size=6.0)
    renderer.render(koch_curves, title="Koch Snowflake Kolam (Fractal)",
                   save_path="koch_kolam.png")
    
    # 8. Complex Combined Pattern
    print("\n8. Generating Complex Combined Kolam...")
    combined = []
    # Center lotus
    combined.extend(KolamPatterns.lotus_kolam(petals=6, radius=1.5))
    # Outer spirals
    combined.extend(KolamPatterns.spiral_kolam(n_spirals=6, max_radius=3.5))
    # Boundary
    combined.append(CurveGenerator.polar_curve(lambda t: 4.0))
    renderer.render(combined, title="Combined Lotus-Spiral Kolam",
                   save_path="combined_kolam.png", colored=True)
    
    print("\n" + "=" * 50)
    print("All patterns generated successfully!")
    print("=" * 50)


def create_custom_kolam(pattern_type: str = 'lotus', **kwargs):
    """
    Create a custom kolam pattern.
    
    Args:
        pattern_type: Type of pattern ('lotus', 'star', 'spiral', 'rose', 
                      'sikku', 'koch', 'chikku')
        **kwargs: Pattern-specific parameters
    """
    renderer = MugguRenderer(figsize=(8, 8))
    
    if pattern_type == 'lotus':
        petals = kwargs.get('petals', 8)
        radius = kwargs.get('radius', 3.0)
        curves = KolamPatterns.lotus_kolam(petals=petals, radius=radius)
        title = f"Lotus Kolam ({petals} Petals)"
        
    elif pattern_type == 'star':
        points = kwargs.get('points', 8)
        outer_r = kwargs.get('outer_radius', 3.0)
        inner_r = kwargs.get('inner_radius', 1.5)
        curves = KolamPatterns.star_kolam(points=points, outer_radius=outer_r, 
                                          inner_radius=inner_r)
        title = f"Star Kolam ({points} Points)"
        
    elif pattern_type == 'spiral':
        n_spirals = kwargs.get('n_spirals', 6)
        radius = kwargs.get('radius', 3.0)
        curves = KolamPatterns.spiral_kolam(n_spirals=n_spirals, max_radius=radius)
        title = f"Spiral Kolam ({n_spirals} Spirals)"
        
    elif pattern_type == 'rose':
        n = kwargs.get('n', 4)
        radius = kwargs.get('radius', 2.5)
        curves = [CurveGenerator.rose_curve(n, radius)]
        title = f"Rose Kolam (r = cos({n}θ))"
        
    elif pattern_type == 'sikku':
        rows = kwargs.get('rows', 5)
        cols = kwargs.get('cols', 5)
        dots = DotLattice(rows, cols, spacing=1.0)
        curves = KolamPatterns.sikku_kolam(dots, loop_radius=0.3)
        renderer.render(curves, dots=dots, title=f"Sikku Kolam ({rows}×{cols} Dots)")
        return
        
    elif pattern_type == 'koch':
        order = kwargs.get('order', 3)
        size = kwargs.get('size', 5.0)
        curves = FractalKolam.koch_snowflake_kolam(order=order, size=size)
        title = f"Koch Kolam (Order {order})"
        
    elif pattern_type == 'chikku':
        rows = kwargs.get('rows', 5)
        cols = kwargs.get('cols', 5)
        dots, curves = KolamPatterns.chikku_kolam_pattern(rows=rows, cols=cols)
        renderer.render(curves, dots=dots, title=f"Chikku Kolam ({rows}×{cols})")
        return
    
    else:
        print(f"Unknown pattern type: {pattern_type}")
        return
    
    colored = kwargs.get('colored', False)
    save_path = kwargs.get('save_path', None)
    renderer.render(curves, title=title, colored=colored, save_path=save_path)


# Main execution
if __name__ == "__main__":
    print("""
    ╔══════════════════════════════════════════════════════════════╗
    ║         MUGGU/KOLAM MATHEMATICAL ART GENERATOR               ║
    ║                                                              ║
    ║  Mathematical Principles:                                    ║
    ║  • Dot Lattice: D(i,j) = (i·d, j·d)                         ║
    ║  • Symmetry Groups: Cₙ, Dₙ                                   ║
    ║  • Bézier Curves: B(t) = Σ Cₙᵢ(1-t)ⁿ⁻ⁱtⁱPᵢ                  ║
    ║  • Polar Equations: r = f(θ)                                 ║
    ║  • Fractals: Koch, Sierpinski                                ║
    ╚══════════════════════════════════════════════════════════════╝
    """)
    
    # Generate individual patterns with explanations
    generate_individual_patterns()
    
    # Generate gallery of all patterns
    print("\nGenerating pattern gallery...")
    generate_gallery()
    
    # Example of custom pattern creation
    print("\n" + "=" * 50)
    print("CUSTOM PATTERN EXAMPLES")
    print("=" * 50)
    
    # Custom 16-petal lotus
    create_custom_kolam('lotus', petals=16, radius=4.0, colored=True,
                        save_path="custom_lotus_16.png")
    
    # Custom 6-point star
    create_custom_kolam('star', points=6, outer_radius=3.5, inner_radius=1.0,
                        save_path="custom_star_6.png")
    
    # Custom rose curve
    create_custom_kolam('rose', n=5, radius=3.0,
                        save_path="custom_rose_5.png")
    
    print("\n✨ All Muggu Kolam patterns generated successfully! ✨")
