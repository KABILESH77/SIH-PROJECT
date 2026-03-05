"""
Kolam Pattern Generator
Generates mathematically perfect kolam patterns based on constraints
"""

import numpy as np
import cv2
from typing import Dict, List, Tuple, Optional
from scipy import interpolate
from shapely.geometry import Point, LineString, Polygon
from shapely.affinity import rotate, scale
import svgwrite


class KolamGenerator:
    """Generates kolam patterns with mathematical precision"""
    
    def __init__(self, width: int = 1000, height: int = 1000):
        self.width = width
        self.height = height
        self.center = (width // 2, height // 2)
        self.canvas = np.ones((height, width), dtype=np.uint8) * 255
        
    def generate_dot_grid(self, grid_size: str, dot_count: int) -> List[Tuple[int, int]]:
        """Generate precise dot grid"""
        # Parse grid size
        if 'x' in grid_size.lower():
            parts = grid_size.lower().split('x')
            rows = int(parts[0])
            cols = int(parts[1].split('-')[0])  # Handle 8x8-diagonal
        else:
            # Estimate from dot count
            rows = cols = int(np.sqrt(dot_count))
        
        # Calculate spacing
        margin = 100
        x_spacing = (self.width - 2 * margin) / (cols - 1) if cols > 1 else 0
        y_spacing = (self.height - 2 * margin) / (rows - 1) if rows > 1 else 0
        
        # Generate dots
        dots = []
        for i in range(rows):
            for j in range(cols):
                x = margin + j * x_spacing
                y = margin + i * y_spacing
                dots.append((int(x), int(y)))
        
        return dots[:dot_count]  # Limit to exact count
    
    def draw_dots(self, dots: List[Tuple[int, int]], radius: int = 3):
        """Draw dots on canvas"""
        for dot in dots:
            cv2.circle(self.canvas, dot, radius, 0, -1)
    
    def generate_petal_pattern(self, petal_count: int, radius: int = 300) -> List[np.ndarray]:
        """Generate petal curves"""
        petals = []
        angle_step = 2 * np.pi / petal_count
        
        for i in range(petal_count):
            angle = i * angle_step
            
            # Generate petal curve using parametric equations
            t = np.linspace(0, 2 * np.pi, 100)
            
            # Rose curve for petal shape
            r = radius * np.abs(np.cos(petal_count * t / 2))
            
            # Convert to Cartesian with rotation
            x = self.center[0] + r * np.cos(t + angle)
            y = self.center[1] + r * np.sin(t + angle)
            
            petal = np.column_stack((x, y)).astype(np.int32)
            petals.append(petal)
        
        return petals
    
    def draw_smooth_curve(self, points: np.ndarray, thickness: int = 2):
        """Draw smooth Bezier curve through points"""
        if len(points) < 4:
            cv2.polylines(self.canvas, [points], False, 0, thickness)
            return
        
        # Fit spline for smoothness
        tck, u = interpolate.splprep([points[:, 0], points[:, 1]], s=0, per=False)
        u_new = np.linspace(0, 1, 500)
        x_new, y_new = interpolate.splev(u_new, tck)
        
        smooth_points = np.column_stack((x_new, y_new)).astype(np.int32)
        cv2.polylines(self.canvas, [smooth_points], False, 0, thickness)
    
    def draw_closed_loop(self, points: np.ndarray, thickness: int = 2):
        """Draw smooth closed loop"""
        if len(points) < 4:
            cv2.polylines(self.canvas, [points], True, 0, thickness)
            return
        
        # Fit closed spline
        tck, u = interpolate.splprep([points[:, 0], points[:, 1]], s=0, per=True)
        u_new = np.linspace(0, 1, 500)
        x_new, y_new = interpolate.splev(u_new, tck)
        
        smooth_points = np.column_stack((x_new, y_new)).astype(np.int32)
        cv2.polylines(self.canvas, [smooth_points], True, 0, thickness)
    
    def apply_radial_symmetry(self, pattern_segment: np.ndarray, 
                              symmetry_count: int) -> List[np.ndarray]:
        """Apply radial symmetry to a pattern segment"""
        segments = []
        angle_step = 360 / symmetry_count
        
        for i in range(symmetry_count):
            angle = i * angle_step
            rotated = self._rotate_points(pattern_segment, angle, self.center)
            segments.append(rotated)
        
        return segments
    
    def _rotate_points(self, points: np.ndarray, angle: float, 
                       center: Tuple[int, int]) -> np.ndarray:
        """Rotate points around center"""
        angle_rad = np.radians(angle)
        cos_a = np.cos(angle_rad)
        sin_a = np.sin(angle_rad)
        
        # Translate to origin
        translated = points - np.array(center)
        
        # Rotate
        rotation_matrix = np.array([[cos_a, -sin_a], [sin_a, cos_a]])
        rotated = np.dot(translated, rotation_matrix.T)
        
        # Translate back
        result = rotated + np.array(center)
        
        return result.astype(np.int32)
    
    def apply_mirror_symmetry(self, pattern_half: np.ndarray, 
                              axis: str = 'vertical') -> np.ndarray:
        """Apply mirror symmetry"""
        if axis == 'vertical':
            mirrored = pattern_half.copy()
            mirrored[:, 0] = 2 * self.center[0] - mirrored[:, 0]
        else:  # horizontal
            mirrored = pattern_half.copy()
            mirrored[:, 1] = 2 * self.center[1] - mirrored[:, 1]
        
        return mirrored
    
    def generate_sikku_kolam(self, constraints: Dict) -> np.ndarray:
        """Generate Sikku (Tamil) style kolam with continuous loops"""
        # Generate dot grid
        dots = self.generate_dot_grid(
            constraints['grid_size'], 
            constraints['dot_count']
        )
        self.draw_dots(dots)
        
        # Create continuous loop through dots
        if len(dots) > 3:
            # Sort dots in a spiral pattern
            sorted_dots = self._sort_dots_spiral(dots)
            
            # Draw smooth loop
            loop_points = np.array(sorted_dots)
            self.draw_closed_loop(loop_points, thickness=3)
        
        return self.canvas
    
    def generate_mandala_kolam(self, constraints: Dict) -> np.ndarray:
        """Generate Mandala style with radial symmetry"""
        petal_count = constraints['petal_count']
        
        # Generate petals with radial symmetry
        petals = self.generate_petal_pattern(petal_count, radius=300)
        
        for petal in petals:
            self.draw_closed_loop(petal, thickness=2)
        
        # Add concentric circles
        for r in [100, 200, 300, 400]:
            cv2.circle(self.canvas, self.center, r, 0, 2)
        
        # Add center dot
        cv2.circle(self.canvas, self.center, 10, 0, -1)
        
        return self.canvas
    
    def generate_muggu_kolam(self, constraints: Dict) -> np.ndarray:
        """Generate Muggu (Andhra) style with free-flowing patterns"""
        dots = self.generate_dot_grid(
            constraints['grid_size'],
            constraints['dot_count']
        )
        self.draw_dots(dots, radius=4)
        
        # Create flowing curves around dots
        if len(dots) >= 4:
            # Group dots into clusters
            clusters = self._cluster_dots(dots, 4)
            
            for cluster in clusters:
                # Draw flowing curve through cluster
                curve = self._generate_flowing_curve(cluster)
                self.draw_smooth_curve(curve, thickness=3)
        
        return self.canvas
    
    def _sort_dots_spiral(self, dots: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
        """Sort dots in spiral order from center"""
        # Calculate angles from center
        angles = []
        for dot in dots:
            dx = dot[0] - self.center[0]
            dy = dot[1] - self.center[1]
            angle = np.arctan2(dy, dx)
            radius = np.sqrt(dx**2 + dy**2)
            angles.append((angle, radius, dot))
        
        # Sort by angle and radius
        angles.sort(key=lambda x: (x[1], x[0]))  # Sort by radius, then angle
        
        return [dot for _, _, dot in angles]
    
    def _cluster_dots(self, dots: List[Tuple[int, int]], 
                      cluster_size: int) -> List[List[Tuple[int, int]]]:
        """Group dots into clusters"""
        clusters = []
        for i in range(0, len(dots), cluster_size):
            cluster = dots[i:i+cluster_size]
            if len(cluster) >= 3:
                clusters.append(cluster)
        return clusters
    
    def _generate_flowing_curve(self, points: List[Tuple[int, int]]) -> np.ndarray:
        """Generate flowing curve through points with added flourish"""
        if len(points) < 2:
            return np.array(points)
        
        # Add control points for smooth curves
        expanded = []
        for i in range(len(points)):
            expanded.append(points[i])
            if i < len(points) - 1:
                # Add midpoint with offset for curve
                mid_x = (points[i][0] + points[i+1][0]) // 2
                mid_y = (points[i][1] + points[i+1][1]) // 2
                offset = 20
                expanded.append((mid_x + offset, mid_y - offset))
        
        return np.array(expanded)
    
    def generate_from_constraints(self, constraints: Dict, 
                                   kolam_type: str = 'Sikku') -> np.ndarray:
        """Generate kolam based on type and constraints"""
        # Reset canvas
        self.canvas = np.ones((self.height, self.width), dtype=np.uint8) * 255
        
        if kolam_type == 'Sikku':
            return self.generate_sikku_kolam(constraints)
        elif kolam_type == 'Mandala':
            return self.generate_mandala_kolam(constraints)
        elif kolam_type == 'Muggu':
            return self.generate_muggu_kolam(constraints)
        else:
            # Default: generate based on symmetry
            return self._generate_generic_kolam(constraints)
    
    def _generate_generic_kolam(self, constraints: Dict) -> np.ndarray:
        """Generate generic kolam with specified constraints"""
        # Generate dots
        dots = self.generate_dot_grid(
            constraints['grid_size'],
            constraints['dot_count']
        )
        self.draw_dots(dots)
        
        # Generate pattern based on symmetry
        symmetry = constraints['symmetry_type']
        petal_count = constraints['petal_count']
        
        if 'radial' in symmetry or 'fold' in symmetry:
            petals = self.generate_petal_pattern(petal_count)
            for petal in petals:
                self.draw_closed_loop(petal)
        else:
            # Create symmetric pattern
            if len(dots) > 0:
                pattern = np.array(dots[:len(dots)//2])
                self.draw_smooth_curve(pattern)
                
                if 'mirror' in symmetry:
                    mirrored = self.apply_mirror_symmetry(pattern)
                    self.draw_smooth_curve(mirrored)
        
        return self.canvas
    
    def save_image(self, filepath: str):
        """Save generated kolam to file"""
        cv2.imwrite(filepath, self.canvas)
    
    def get_image_base64(self) -> str:
        """Get image as base64 string"""
        import base64
        _, buffer = cv2.imencode('.png', self.canvas)
        img_base64 = base64.b64encode(buffer).decode('utf-8')
        return f"data:image/png;base64,{img_base64}"
