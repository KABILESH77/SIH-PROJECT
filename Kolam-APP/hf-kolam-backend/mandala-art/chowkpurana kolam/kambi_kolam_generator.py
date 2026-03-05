"""
Kambi Kolam (Loop Kolam) Generator
Mathematical implementation using:
- N-Line Method (Nagata's approach)
- Eulerian Graph Theory
- Modular Arithmetic for Hridaya Kolam
- L-Systems for fractal patterns
- Bezier curves for smooth loops

Kambi = continuous line/wire that loops around dots (pulli)
"""

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyBboxPatch, PathPatch
from matplotlib.path import Path
from matplotlib.collections import LineCollection
from typing import List, Tuple, Dict, Optional, Set
from dataclasses import dataclass
from enum import Enum
import math
from collections import defaultdict
import argparse


# ============== DOT GRID SYSTEMS ==============

class DotGridType(Enum):
    SQUARE = "square"           # Ner Pulli - square packed dots
    RHOMBUS = "rhombus"         # Woda Pulli - diamond/rhombus packed
    HEXAGONAL = "hexagonal"     # Hexagonally packed dots
    RADIAL = "radial"           # Hridaya Kamalam style - radial arms
    CUSTOM = "custom"           # User-defined dot pattern


@dataclass
class DotGrid:
    """Represents a pulli (dot) grid for kolam"""
    dots: List[Tuple[float, float]]
    grid_type: DotGridType
    rows: int
    cols: int
    
    @classmethod
    def create_square_grid(cls, rows: int, cols: int, spacing: float = 1.0) -> 'DotGrid':
        """Create Ner Pulli (square packed) dot grid"""
        dots = []
        offset_x = (cols - 1) * spacing / 2
        offset_y = (rows - 1) * spacing / 2
        for i in range(rows):
            for j in range(cols):
                x = j * spacing - offset_x
                y = (rows - 1 - i) * spacing - offset_y
                dots.append((x, y))
        return cls(dots, DotGridType.SQUARE, rows, cols)
    
    @classmethod
    def create_rhombus_grid(cls, rows: int, cols: int, spacing: float = 1.0) -> 'DotGrid':
        """Create Woda Pulli (rhombus/diamond packed) dot grid - 45° rotated"""
        dots = []
        # Diamond pattern: offset alternate rows
        for i in range(rows):
            n_dots = cols if i % 2 == 0 else cols - 1
            offset = 0 if i % 2 == 0 else spacing / 2
            for j in range(n_dots):
                x = j * spacing + offset - (cols - 1) * spacing / 2
                y = i * spacing * 0.707 - (rows - 1) * spacing * 0.707 / 2  # sqrt(2)/2
                dots.append((x, y))
        return cls(dots, DotGridType.RHOMBUS, rows, cols)
    
    @classmethod
    def create_hexagonal_grid(cls, rows: int, cols: int, spacing: float = 1.0) -> 'DotGrid':
        """Create hexagonally packed dot grid"""
        dots = []
        hex_height = spacing * np.sqrt(3) / 2
        for i in range(rows):
            offset = spacing / 2 if i % 2 == 1 else 0
            for j in range(cols):
                x = j * spacing + offset - (cols - 1) * spacing / 2
                y = i * hex_height - (rows - 1) * hex_height / 2
                dots.append((x, y))
        return cls(dots, DotGridType.HEXAGONAL, rows, cols)
    
    @classmethod
    def create_radial_grid(cls, n_arms: int, dots_per_arm: int, radius: float = 1.0) -> 'DotGrid':
        """Create Hridaya Kamalam style radial dot grid"""
        dots = [(0, 0)]  # Center dot
        for arm in range(n_arms):
            angle = 2 * np.pi * arm / n_arms - np.pi / 2  # Start from top
            for d in range(1, dots_per_arm + 1):
                r = radius * d / dots_per_arm
                x = r * np.cos(angle)
                y = r * np.sin(angle)
                dots.append((x, y))
        return cls(dots, DotGridType.RADIAL, n_arms, dots_per_arm)
    
    @classmethod
    def create_diamond_matrix(cls, size: int, spacing: float = 1.0) -> 'DotGrid':
        """Create diamond-shaped dot matrix (traditional kolam shape)"""
        dots = []
        # Upper half including middle
        for i in range(size):
            n_dots = i + 1
            for j in range(n_dots):
                x = (j - i / 2) * spacing
                y = (size - 1 - i) * spacing * 0.707
                dots.append((x, y))
        # Lower half
        for i in range(1, size):
            n_dots = size - i
            for j in range(n_dots):
                x = (j - (n_dots - 1) / 2) * spacing
                y = -(i) * spacing * 0.707
                dots.append((x, y))
        return cls(dots, DotGridType.RHOMBUS, size * 2 - 1, size)


# ============== N-LINE METHOD (NAGATA) ==============

class NLineMethod:
    """
    Implementation of Nagata's N-Line method for Kambi Kolam generation.
    Creates navigating lines between dots, then generates loops around them.
    """
    
    def __init__(self, dot_grid: DotGrid):
        self.dots = np.array(dot_grid.dots)
        self.n_dots = len(self.dots)
        self.adjacency = defaultdict(list)
        self.n_lines = []  # Navigating lines between dots
        self.crossings = []  # Crossing points on N-lines
        
    def build_minimum_spanning_tree(self) -> List[Tuple[int, int]]:
        """Build MST connecting all dots - forms basis of N-lines"""
        from scipy.sparse.csgraph import minimum_spanning_tree
        from scipy.spatial.distance import cdist
        
        # Distance matrix
        dist_matrix = cdist(self.dots, self.dots)
        
        # Compute MST
        mst = minimum_spanning_tree(dist_matrix)
        mst = mst.toarray()
        
        edges = []
        for i in range(self.n_dots):
            for j in range(i + 1, self.n_dots):
                if mst[i, j] > 0 or mst[j, i] > 0:
                    edges.append((i, j))
                    self.adjacency[i].append(j)
                    self.adjacency[j].append(i)
        
        self.n_lines = edges
        return edges
    
    def build_grid_connections(self, grid_type: DotGridType, rows: int, cols: int):
        """Build N-lines based on grid connectivity"""
        self.n_lines = []
        self.adjacency = defaultdict(list)
        
        if grid_type == DotGridType.SQUARE:
            # Connect horizontally and vertically
            for i in range(rows):
                for j in range(cols):
                    idx = i * cols + j
                    # Right neighbor
                    if j < cols - 1:
                        self.n_lines.append((idx, idx + 1))
                        self.adjacency[idx].append(idx + 1)
                        self.adjacency[idx + 1].append(idx)
                    # Bottom neighbor
                    if i < rows - 1:
                        self.n_lines.append((idx, idx + cols))
                        self.adjacency[idx].append(idx + cols)
                        self.adjacency[idx + cols].append(idx)
        
        elif grid_type == DotGridType.RHOMBUS:
            # Connect diagonally for rhombus grid
            self.build_minimum_spanning_tree()
    
    def compute_crossings(self) -> List[Tuple[float, float]]:
        """Compute crossing points at midpoints of N-lines"""
        # Vectorized midpoint computation for speed
        if not self.n_lines:
            self.crossings = []
            return self.crossings

        idxs = np.array(self.n_lines)
        p1 = self.dots[idxs[:, 0]]
        p2 = self.dots[idxs[:, 1]]
        mids = (p1 + p2) * 0.5
        self.crossings = [(float(x), float(y)) for x, y in mids]
        return self.crossings
    
    def generate_loop_path(self, spacing: float = 0.15) -> List[List[Tuple[float, float]]]:
        """
        Generate the kambi (loop) path using N-line method.
        The path alternates clockwise/counterclockwise around dots.
        """
        if not self.crossings:
            self.compute_crossings()
        
        loops = []
        visited_crossings = set()
        
        # For each crossing, generate path segments
        for crossing_idx, crossing in enumerate(self.crossings):
            if crossing_idx in visited_crossings:
                continue
            
            loop = self._trace_loop(crossing_idx, spacing, visited_crossings)
            if loop:
                loops.append(loop)
        
        return loops
    
    def _trace_loop(self, start_idx: int, spacing: float, 
                    visited: Set[int]) -> List[Tuple[float, float]]:
        """Trace a single loop starting from a crossing"""
        # Simplified loop generation around the N-line structure
        path = []
        edge = self.n_lines[start_idx]
        p1, p2 = self.dots[edge[0]], self.dots[edge[1]]
        crossing = self.crossings[start_idx]
        
        # Generate curved path around the dots connected by this N-line
        path.extend(self._curve_around_dot(p1, crossing, spacing, clockwise=True))
        path.extend(self._curve_around_dot(p2, crossing, spacing, clockwise=False))
        
        visited.add(start_idx)
        return path
    
    def _curve_around_dot(self, dot: np.ndarray, crossing: Tuple[float, float],
                          spacing: float, clockwise: bool) -> List[Tuple[float, float]]:
        """Generate smooth curve around a dot"""
        # Vectorized arc generation
        dx = crossing[0] - dot[0]
        dy = crossing[1] - dot[1]
        base_angle = np.arctan2(dy, dx)

        n_points = 20
        direction = -1 if clockwise else 1
        angles = base_angle + direction * np.pi * np.linspace(0.0, 1.0, n_points + 1)
        xs = dot[0] + spacing * np.cos(angles)
        ys = dot[1] + spacing * np.sin(angles)
        return [(float(x), float(y)) for x, y in zip(xs, ys)]


# ============== HRIDAYA KAMALAM (MODULAR ARITHMETIC) ==============

class HridayaKamalam:
    """
    Hridaya Kamalam kolam generator using modular arithmetic.
    Creates radial patterns with m arms and n dots per arm.
    Number of loops = GCD(m, n)
    Single loop when GCD(m, n) = 1
    """
    
    def __init__(self, n_arms: int, dots_per_arm: int, radius: float = 1.0):
        self.m = n_arms
        self.n = dots_per_arm
        self.radius = radius
        self.gcd = math.gcd(n_arms, dots_per_arm)
        self.n_loops = self.gcd
        
    def compute_tracing_sequence(self) -> List[int]:
        """
        Compute the sequence of dot indices to trace.
        For coprime (m,n), sequence is: n, 2n, 3n, ... (mod m)
        """
        sequence = []
        if self.gcd == 1:
            # Single loop case
            current = self.n % self.m
            for _ in range(self.m):
                sequence.append(current)
                current = (current + self.n) % self.m
                if current == 0:
                    current = self.m
        else:
            # Multiple loops case - generate sequence for each loop
            current = self.n % self.m if self.n % self.m != 0 else self.m
            for _ in range(self.m // self.gcd):
                sequence.append(current)
                current = (current + self.n) % self.m
                if current == 0:
                    current = self.m
        return sequence
    
    def generate_dot_positions(self) -> Tuple[np.ndarray, List[Tuple[float, float]]]:
        """Generate dot positions in radial arrangement"""
        dots = []
        center = (0, 0)
        dots.append(center)
        
        arm_positions = []  # [(arm_idx, dot_idx, x, y), ...]
        
        for arm in range(self.m):
            angle = 2 * np.pi * arm / self.m - np.pi / 2  # Start from top
            arm_dots = []
            for d in range(1, self.n + 1):
                r = self.radius * d / self.n
                x = r * np.cos(angle)
                y = r * np.sin(angle)
                dots.append((x, y))
                arm_dots.append((arm, d, x, y))
            arm_positions.append(arm_dots)
        
        return np.array(dots), arm_positions
    
    def generate_paths(self, smoothness: int = 50) -> List[List[Tuple[float, float]]]:
        """
        Generate the kolam paths using modular arithmetic sequence.
        Returns list of paths (one for single loop, multiple for GCD > 1)
        """
        dots, arm_positions = self.generate_dot_positions()
        sequence = self.compute_tracing_sequence()
        
        paths = []
        
        # Number of complete loops
        for loop_offset in range(self.gcd):
            path = []
            
            # Start from first dot of first arm in this loop
            for step in range(self.m // self.gcd):
                # Current arm and next arm
                current_arm = (step * self.n + loop_offset) % self.m
                next_arm = ((step + 1) * self.n + loop_offset) % self.m
                
                # Get sequence index for this step
                seq_idx = step % len(sequence)
                dot_level = sequence[seq_idx]
                
                # Trace from current arm to next arm at this dot level
                for level in range(1, self.n + 1):
                    # Point on current arm
                    if level <= len(arm_positions[current_arm]):
                        arm_dot = arm_positions[current_arm][level - 1]
                        p1 = (arm_dot[2], arm_dot[3])
                        
                        # Point on next arm
                        if level <= len(arm_positions[next_arm]):
                            next_dot = arm_positions[next_arm][level - 1]
                            p2 = (next_dot[2], next_dot[3])
                            
                            # Generate smooth curve between points
                            curve = self._bezier_curve(p1, p2, (0, 0), smoothness // 5)
                            path.extend(curve)
            
            # Close the loop
            if path:
                path.append(path[0])
                paths.append(path)
        
        return paths
    
    def generate_proper_hridaya_path(self, curve_factor: float = 0.3) -> List[List[Tuple[float, float]]]:
        """
        Generate proper Hridaya Kamalam path following traditional rules.
        Connects dots on adjacent arms following the modular sequence.
        """
        dots, arm_positions = self.generate_dot_positions()
        
        paths = []
        visited = set()
        
        for loop_start in range(self.gcd):
            path = []
            current_arm = loop_start
            current_level = 1
            
            # Trace the complete loop
            for _ in range(self.m * self.n // self.gcd):
                # Current position
                if current_level <= self.n and current_arm < len(arm_positions):
                    current_dot = arm_positions[current_arm][current_level - 1]
                    p1 = (current_dot[2], current_dot[3])
                    
                    # Next position using sequence
                    next_arm = (current_arm + 1) % self.m
                    next_level = (current_level + self.n - 1) % self.n + 1
                    
                    if next_level <= self.n and next_arm < len(arm_positions):
                        next_dot = arm_positions[next_arm][next_level - 1]
                        p2 = (next_dot[2], next_dot[3])
                        
                        # Curved connection
                        curve = self._curved_line(p1, p2, curve_factor)
                        path.extend(curve)
                    
                    current_arm = next_arm
                    current_level = next_level
            
            if path:
                path.append(path[0])  # Close loop
                paths.append(path)
        
        return paths
    
    def _bezier_curve(self, p1: Tuple[float, float], p2: Tuple[float, float],
                      center: Tuple[float, float], n_points: int) -> List[Tuple[float, float]]:
        """Generate quadratic Bezier curve between two points, curving away from center"""
        # Vectorized quadratic Bezier computation
        mid_x = (p1[0] + p2[0]) * 0.5
        mid_y = (p1[1] + p2[1]) * 0.5

        dx = mid_x - center[0]
        dy = mid_y - center[1]
        dist = np.hypot(dx, dy) + 1e-6

        ctrl_x = mid_x + (dx / dist) * 0.2
        ctrl_y = mid_y + (dy / dist) * 0.2

        t = np.linspace(0.0, 1.0, max(2, n_points + 1))
        one_minus_t = 1 - t
        xs = (one_minus_t**2) * p1[0] + 2 * one_minus_t * t * ctrl_x + (t**2) * p2[0]
        ys = (one_minus_t**2) * p1[1] + 2 * one_minus_t * t * ctrl_y + (t**2) * p2[1]

        return [(float(x), float(y)) for x, y in zip(xs, ys)]
    
    def _curved_line(self, p1: Tuple[float, float], p2: Tuple[float, float],
                     curve_factor: float) -> List[Tuple[float, float]]:
        """Generate curved line between two points"""
        # Vectorized curved line
        n_points = 20
        dx = p2[0] - p1[0]
        dy = p2[1] - p1[1]
        length = np.hypot(dx, dy) + 1e-6

        perp_x = -dy / length * curve_factor
        perp_y = dx / length * curve_factor

        t = np.linspace(0.0, 1.0, n_points + 1)
        curve_offset = 4 * t * (1 - t)
        xs = p1[0] + t * dx + curve_offset * perp_x
        ys = p1[1] + t * dy + curve_offset * perp_y

        return [(float(x), float(y)) for x, y in zip(xs, ys)]


# ============== SIKKU/CHIKKU KOLAM (INTERLACING LOOPS) ==============

class SikkuKolam:
    """
    Sikku/Chikku Kolam generator - creates interlacing loop patterns.
    Uses graph theory to find Eulerian paths around dots.
    """
    
    def __init__(self, dot_grid: DotGrid):
        self.dots = np.array(dot_grid.dots)
        self.n_dots = len(self.dots)
        self.grid_type = dot_grid.grid_type
        self.rows = dot_grid.rows
        self.cols = dot_grid.cols
        
    def generate_interlacing_loops(self, loop_radius: float = 0.2) -> List[List[Tuple[float, float]]]:
        """Generate interlacing loops around all dots"""
        paths = []
        
        for i, dot in enumerate(self.dots):
            # Create loop around each dot
            loop = self._create_loop_around_dot(dot, loop_radius, i)
            paths.append(loop)
        
        # Connect loops with interlacing pattern
        connected_path = self._connect_loops_with_crossings(paths, loop_radius)
        
        return [connected_path] if connected_path else paths
    
    def _create_loop_around_dot(self, dot: np.ndarray, radius: float, 
                                 idx: int) -> List[Tuple[float, float]]:
        """Create a simple loop around a single dot"""
        n_points = 32
        angles = np.linspace(0.0, 2 * np.pi, n_points + 1)
        xs = dot[0] + radius * np.cos(angles)
        ys = dot[1] + radius * np.sin(angles)
        return [(float(x), float(y)) for x, y in zip(xs, ys)]
    
    def _connect_loops_with_crossings(self, loops: List[List[Tuple[float, float]]],
                                       radius: float) -> List[Tuple[float, float]]:
        """Connect individual loops into one continuous path with crossings"""
        if not loops:
            return []
        
        # Simple connection strategy: connect adjacent dots' loops
        connected = list(loops[0])
        
        for i in range(1, len(loops)):
            # Find closest points between current path and next loop
            next_loop = loops[i]
            
            # Connect to next loop
            connected.extend(next_loop)
        
        return connected
    
    def generate_single_stroke_pattern(self, spacing: float = 0.5) -> List[Tuple[float, float]]:
        """
        Generate a single continuous stroke pattern that goes around all dots.
        Uses the crossing/weaving technique.
        """
        if self.n_dots == 0:
            return []
        
        path = []
        visited = set()
        
        # Start from corner dot
        start_idx = 0
        current_idx = start_idx
        direction = 0  # 0=right, 1=down, 2=left, 3=up for square grid
        
        # Build adjacency
        adjacency = self._build_adjacency()
        
        # Trace path
        while len(visited) < self.n_dots or current_idx != start_idx:
            dot = self.dots[current_idx]
            
            # Generate curve around current dot
            curve = self._generate_sikku_curve(dot, direction, spacing * 0.4)
            path.extend(curve)
            
            visited.add(current_idx)
            
            # Find next unvisited neighbor
            next_idx = None
            for neighbor in adjacency[current_idx]:
                if neighbor not in visited:
                    next_idx = neighbor
                    break
            
            if next_idx is None:
                # Return to start or find any neighbor
                if current_idx != start_idx and start_idx in adjacency[current_idx]:
                    next_idx = start_idx
                elif adjacency[current_idx]:
                    next_idx = adjacency[current_idx][0]
                else:
                    break
            
            # Update direction based on movement
            if next_idx is not None:
                dx = self.dots[next_idx][0] - dot[0]
                dy = self.dots[next_idx][1] - dot[1]
                if abs(dx) > abs(dy):
                    direction = 0 if dx > 0 else 2
                else:
                    direction = 1 if dy < 0 else 3
                current_idx = next_idx
            else:
                break
            
            if len(path) > self.n_dots * 100:  # Safety limit
                break
        
        return path
    
    def _build_adjacency(self) -> Dict[int, List[int]]:
        """Build adjacency list based on grid type"""
        adjacency = defaultdict(list)
        
        if self.grid_type == DotGridType.SQUARE:
            for i in range(self.rows):
                for j in range(self.cols):
                    idx = i * self.cols + j
                    # Right
                    if j < self.cols - 1:
                        adjacency[idx].append(idx + 1)
                        adjacency[idx + 1].append(idx)
                    # Down
                    if i < self.rows - 1:
                        adjacency[idx].append(idx + self.cols)
                        adjacency[idx + self.cols].append(idx)
        else:
            # For other grid types, connect nearest neighbors
            from scipy.spatial.distance import cdist
            dist_matrix = cdist(self.dots, self.dots)
            threshold = np.median(dist_matrix[dist_matrix > 0]) * 1.2
            
            for i in range(self.n_dots):
                for j in range(i + 1, self.n_dots):
                    if dist_matrix[i, j] < threshold:
                        adjacency[i].append(j)
                        adjacency[j].append(i)
        
        return adjacency
    
    def _generate_sikku_curve(self, dot: np.ndarray, direction: int,
                               radius: float) -> List[Tuple[float, float]]:
        """Generate curved sikku pattern around a dot"""
        n_points = 16
        base_angle = direction * np.pi / 2
        t = np.linspace(0.0, 1.0, n_points + 1)
        angles = base_angle + np.pi * t
        rs = radius * (1.0 + 0.3 * np.sin(4 * np.pi * t))
        xs = dot[0] + rs * np.cos(angles)
        ys = dot[1] + rs * np.sin(angles)
        return [(float(x), float(y)) for x, y in zip(xs, ys)]


# ============== L-SYSTEM KOLAM ==============

class LSystemKolam:
    """
    L-System based Kolam generator for fractal-like patterns.
    Based on research by Nagata and others.
    """
    
    PRESETS = {
        'basic_square': {
            'axiom': 'FBFBFBFB',
            'rules': {
                'F': 'F',
                'B': 'AFBFBFBFA',
                'A': 'AFBFA'
            },
            'angle': 45,
            'arc_radius': 10
        },
        'single_knot': {
            'axiom': 'FBFBFBFB',
            'rules': {
                'F': 'FF',
                'B': 'AFBFBFBFA',
                'A': 'AFBFA'
            },
            'angle': 45,
            'arc_radius': 10
        },
        'complex_sikku': {
            'axiom': 'F+F+F+F',
            'rules': {
                'F': 'F+F-F-FF+F+F-F'
            },
            'angle': 90,
            'arc_radius': 5
        },
        'lotus_kolam': {
            'axiom': 'F+F+F+F+F+F',
            'rules': {
                'F': 'F+F--F+F'
            },
            'angle': 60,
            'arc_radius': 8
        },
        'diamond_kolam': {
            'axiom': 'F++F++F++F',
            'rules': {
                'F': 'F+F--F+F'
            },
            'angle': 45,
            'arc_radius': 7
        }
    }
    
    def __init__(self, preset: str = 'basic_square'):
        if preset in self.PRESETS:
            config = self.PRESETS[preset]
            self.axiom = config['axiom']
            self.rules = config['rules']
            self.angle = np.radians(config['angle'])
            self.arc_radius = config['arc_radius']
        else:
            raise ValueError(f"Unknown preset: {preset}")
    
    def generate_string(self, iterations: int) -> str:
        """Apply L-system rules iteratively"""
        current = self.axiom
        for _ in range(iterations):
            next_str = ""
            for char in current:
                next_str += self.rules.get(char, char)
            current = next_str
        return current
    
    def interpret_to_path(self, lstring: str, step_size: float = 0.1,
                          start_pos: Tuple[float, float] = (0, 0)) -> List[Tuple[float, float]]:
        """
        Interpret L-system string into drawable path.
        F: Move forward
        +: Turn left
        -: Turn right
        A: Draw arc (90° turn)
        B: Draw arc (270° turn)
        """
        x, y = start_pos
        angle = 0
        path = [(x, y)]
        
        i = 0
        while i < len(lstring):
            char = lstring[i]
            
            if char == 'F':
                x += step_size * np.cos(angle)
                y += step_size * np.sin(angle)
                path.append((x, y))
            
            elif char == '+':
                angle += self.angle
            
            elif char == '-':
                angle -= self.angle
            
            elif char == 'A':
                # 90° arc
                arc_points = self._draw_arc(x, y, angle, 90, step_size * 0.5)
                path.extend(arc_points)
                if arc_points:
                    x, y = arc_points[-1]
                angle += np.pi / 2
            
            elif char == 'B':
                # 270° arc (or -90°)
                arc_points = self._draw_arc(x, y, angle, -90, step_size * 0.5)
                path.extend(arc_points)
                if arc_points:
                    x, y = arc_points[-1]
                angle -= np.pi / 2
            
            i += 1
        
        return path
    
    def _draw_arc(self, x: float, y: float, start_angle: float,
                  arc_degrees: float, radius: float) -> List[Tuple[float, float]]:
        """Draw an arc from current position"""
        arc_rad = np.radians(arc_degrees)
        n_points = max(5, int(abs(arc_degrees) / 10))
        points = []
        
        # Center of arc
        perp_angle = start_angle + np.pi / 2 * np.sign(arc_degrees)
        cx = x + radius * np.cos(perp_angle)
        cy = y + radius * np.sin(perp_angle)
        
        for i in range(1, n_points + 1):
            t = i / n_points
            angle = start_angle + np.pi + arc_rad * t * np.sign(arc_degrees)
            px = cx + radius * np.cos(angle)
            py = cy + radius * np.sin(angle)
            points.append((px, py))
        
        return points


# ============== SMOOTH BEZIER KOLAM ==============

class BezierKolam:
    """
    Generate smooth Kambi Kolam using Bezier curves.
    Creates aesthetically pleasing curves that weave around dots.
    """
    
    def __init__(self, dot_grid: DotGrid):
        self.dots = np.array(dot_grid.dots)
        self.n_dots = len(self.dots)
        
    def generate_weaving_path(self, loop_radius: float = 0.3,
                               weave_amplitude: float = 0.15) -> List[Tuple[float, float]]:
        """Generate a path that weaves around all dots"""
        if self.n_dots == 0:
            return []
        
        # Sort dots for traversal (snake pattern)
        sorted_indices = self._get_traversal_order()
        
        path = []
        for i, idx in enumerate(sorted_indices):
            dot = self.dots[idx]
            
            # Determine weave direction (alternating)
            weave_sign = 1 if i % 2 == 0 else -1
            
            # Get previous and next dots for smooth curves
            prev_dot = self.dots[sorted_indices[i - 1]] if i > 0 else None
            next_dot = self.dots[sorted_indices[(i + 1) % len(sorted_indices)]]
            
            # Generate curved segment around this dot
            segment = self._generate_weave_segment(dot, prev_dot, next_dot,
                                                    loop_radius, weave_amplitude, weave_sign)
            path.extend(segment)
        
        # Close the path
        if path:
            path.append(path[0])
        
        return path
    
    def _get_traversal_order(self) -> List[int]:
        """Get optimal traversal order for dots (TSP-like)"""
        if self.n_dots <= 1:
            return list(range(self.n_dots))
        
        # Simple greedy nearest neighbor
        visited = [False] * self.n_dots
        order = [0]
        visited[0] = True
        
        for _ in range(self.n_dots - 1):
            current = order[-1]
            min_dist = float('inf')
            next_idx = -1
            
            for j in range(self.n_dots):
                if not visited[j]:
                    dist = np.linalg.norm(self.dots[current] - self.dots[j])
                    if dist < min_dist:
                        min_dist = dist
                        next_idx = j
            
            if next_idx >= 0:
                order.append(next_idx)
                visited[next_idx] = True
        
        return order
    
    def _generate_weave_segment(self, dot: np.ndarray, prev_dot: Optional[np.ndarray],
                                 next_dot: np.ndarray, radius: float,
                                 amplitude: float, weave_sign: int) -> List[Tuple[float, float]]:
        """Generate a curved segment that weaves around a dot"""
        points = []
        n_points = 30
        
        # Direction to next dot
        if next_dot is not None:
            direction = np.arctan2(next_dot[1] - dot[1], next_dot[0] - dot[0])
        else:
            direction = 0
        
        # Entry and exit angles
        entry_angle = direction + np.pi
        exit_angle = direction
        
        for i in range(n_points + 1):
            t = i / n_points
            
            # Interpolate angle around the dot
            angle = entry_angle + (exit_angle - entry_angle + 2 * np.pi * weave_sign) * t
            
            # Varying radius for weaving effect
            r = radius * (1 + amplitude * np.sin(2 * np.pi * t))
            
            x = dot[0] + r * np.cos(angle)
            y = dot[1] + r * np.sin(angle)
            points.append((x, y))
        
        return points
    
    def generate_interlaced_loops(self, inner_radius: float = 0.15,
                                   outer_radius: float = 0.35) -> List[List[Tuple[float, float]]]:
        """Generate interlaced figure-8 style loops around pairs of dots"""
        paths = []
        used_dots = set()
        
        # Pair adjacent dots for figure-8 patterns
        for i in range(self.n_dots):
            if i in used_dots:
                continue
            
            # Find nearest unused neighbor
            min_dist = float('inf')
            partner = -1
            for j in range(self.n_dots):
                if j != i and j not in used_dots:
                    dist = np.linalg.norm(self.dots[i] - self.dots[j])
                    if dist < min_dist:
                        min_dist = dist
                        partner = j
            
            if partner >= 0:
                # Generate figure-8 around these two dots
                path = self._figure_eight(self.dots[i], self.dots[partner],
                                          inner_radius, outer_radius)
                paths.append(path)
                used_dots.add(i)
                used_dots.add(partner)
            else:
                # Single dot - just a loop
                path = self._single_loop(self.dots[i], outer_radius)
                paths.append(path)
                used_dots.add(i)
        
        return paths
    
    def _figure_eight(self, dot1: np.ndarray, dot2: np.ndarray,
                      inner_r: float, outer_r: float) -> List[Tuple[float, float]]:
        """Generate figure-8 pattern around two dots"""
        n_points = 60
        mid = (dot1 + dot2) / 2
        direction = np.arctan2(dot2[1] - dot1[1], dot2[0] - dot1[0])

        t = np.linspace(0.0, 2 * np.pi, n_points + 1)
        scale = outer_r * 2.0
        denom = 1.0 + np.sin(t) ** 2
        x_local = scale * np.cos(t) / denom
        y_local = scale * np.sin(t) * np.cos(t) / denom

        cos_d = np.cos(direction)
        sin_d = np.sin(direction)
        xs = mid[0] + x_local * cos_d - y_local * sin_d
        ys = mid[1] + x_local * sin_d + y_local * cos_d

        return [(float(x), float(y)) for x, y in zip(xs, ys)]
    
    def _single_loop(self, dot: np.ndarray, radius: float) -> List[Tuple[float, float]]:
        """Generate simple loop around a single dot"""
        n_points = 32
        angles = np.linspace(0.0, 2 * np.pi, n_points + 1)
        xs = dot[0] + radius * np.cos(angles)
        ys = dot[1] + radius * np.sin(angles)
        return [(float(x), float(y)) for x, y in zip(xs, ys)]


# ============== MAIN KAMBI KOLAM GENERATOR ==============

class KambiKolamGenerator:
    """Main generator class combining all methods"""
    
    # Color palettes
    PALETTES = {
        'traditional': {
            'line': '#FFFFFF',
            'dots': '#C41E3A',
            'background': '#8B4513',
            'accent': '#FFD700'
        },
        'white_on_red': {
            'line': '#FFFFFF',
            'dots': '#FFFFFF',
            'background': '#8B0000',
            'accent': '#FFD700'
        },
        'chalk': {
            'line': '#FFFFFF',
            'dots': '#FF6B6B',
            'background': '#2C3E50',
            'accent': '#F39C12'
        },
        'festive': {
            'line': '#FFD700',
            'dots': '#FF1493',
            'background': '#1a0a0a',
            'accent': '#00FFFF'
        },
        'modern': {
            'line': '#6C63FF',
            'dots': '#FF6584',
            'background': '#0f0f23',
            'accent': '#43E97B'
        },
        'classical': {
            'line': '#FFF8DC',
            'dots': '#CD5C5C',
            'background': '#3E2723',
            'accent': '#FFD54F'
        }
    }
    
    def __init__(self, config: Dict = None):
        self.config = config or self._default_config()
        self.fig = None
        self.ax = None
        self.dot_grid = None
        self.paths = []
        
    def _default_config(self) -> Dict:
        return {
            'grid_type': 'square',       # square, rhombus, hexagonal, radial, diamond
            'rows': 5,
            'cols': 5,
            'spacing': 1.0,
            'method': 'bezier',          # bezier, sikku, hridaya, lsystem, nline
            'palette': 'traditional',
            'line_width': 2.5,
            'dot_size': 8,
            'show_dots': True,
            'canvas_size': 10,
            'loop_radius': 0.3,
            'l_system_preset': 'basic_square',
            'l_system_iterations': 2,
            'n_arms': 8,                 # For radial/hridaya
            'dots_per_arm': 5,           # For radial/hridaya
            'interlace': True,           # Show over/under crossings
            'seed': None
        }
    
    def _create_dot_grid(self) -> DotGrid:
        """Create dot grid based on configuration"""
        grid_type = self.config['grid_type']
        rows = self.config['rows']
        cols = self.config['cols']
        spacing = self.config['spacing']
        
        if grid_type == 'square':
            return DotGrid.create_square_grid(rows, cols, spacing)
        elif grid_type == 'rhombus':
            return DotGrid.create_rhombus_grid(rows, cols, spacing)
        elif grid_type == 'hexagonal':
            return DotGrid.create_hexagonal_grid(rows, cols, spacing)
        elif grid_type == 'radial':
            return DotGrid.create_radial_grid(self.config['n_arms'],
                                              self.config['dots_per_arm'],
                                              radius=cols * spacing / 2)
        elif grid_type == 'diamond':
            return DotGrid.create_diamond_matrix(rows, spacing)
        else:
            return DotGrid.create_square_grid(rows, cols, spacing)
    
    def _setup_canvas(self):
        """Initialize matplotlib canvas"""
        palette = self.PALETTES.get(self.config['palette'], self.PALETTES['traditional'])
        size = self.config['canvas_size']
        
        self.fig, self.ax = plt.subplots(figsize=(size, size))
        self.ax.set_aspect('equal')
        self.ax.axis('off')
        self.ax.set_facecolor(palette['background'])
        self.fig.patch.set_facecolor(palette['background'])
        self.palette = palette
        
        # Set axis limits based on dot grid
        if self.dot_grid and len(self.dot_grid.dots) > 0:
            dots = np.array(self.dot_grid.dots)
            margin = self.config['spacing'] * 1.5
            self.ax.set_xlim(dots[:, 0].min() - margin, dots[:, 0].max() + margin)
            self.ax.set_ylim(dots[:, 1].min() - margin, dots[:, 1].max() + margin)
    
    def _draw_dots(self):
        """Draw the pulli (dots)"""
        if not self.config['show_dots'] or not self.dot_grid:
            return
        
        for x, y in self.dot_grid.dots:
            dot = Circle((x, y), self.config['dot_size'] / 100,
                        color=self.palette['dots'], zorder=10)
            self.ax.add_patch(dot)
    
    def _draw_paths(self):
        """Draw the kambi (loop) paths"""
        # Use LineCollection for efficient drawing of multiple paths
        from matplotlib.collections import LineCollection

        segs = []
        for path in self.paths:
            if len(path) < 2:
                continue
            segs.append(np.array(path))

        if not segs:
            return

        # Background (thicker) collection for depth effect
        bg_collection = LineCollection(segs,
                                       colors=self.palette['background'],
                                       linewidths=self.config['line_width'] + 2,
                                       linestyles='solid',
                                       zorder=4)
        self.ax.add_collection(bg_collection)

        # Main line collection
        main_collection = LineCollection(segs,
                                         colors=self.palette['line'],
                                         linewidths=self.config['line_width'],
                                         linestyles='solid',
                                         zorder=5)
        self.ax.add_collection(main_collection)
    
    def _generate_paths(self):
        """Generate paths based on selected method"""
        method = self.config['method']
        
        if method == 'bezier':
            generator = BezierKolam(self.dot_grid)
            if self.config['interlace']:
                self.paths = generator.generate_interlaced_loops(
                    inner_radius=self.config['loop_radius'] * 0.5,
                    outer_radius=self.config['loop_radius']
                )
            else:
                self.paths = [generator.generate_weaving_path(
                    loop_radius=self.config['loop_radius']
                )]
        
        elif method == 'sikku':
            generator = SikkuKolam(self.dot_grid)
            path = generator.generate_single_stroke_pattern(
                spacing=self.config['spacing']
            )
            self.paths = [path] if path else []
        
        elif method == 'hridaya':
            generator = HridayaKamalam(
                self.config['n_arms'],
                self.config['dots_per_arm'],
                radius=self.config['cols'] * self.config['spacing'] / 2
            )
            self.paths = generator.generate_proper_hridaya_path(curve_factor=0.4)
            # Update dot grid for hridaya
            dots, _ = generator.generate_dot_positions()
            self.dot_grid = DotGrid([(d[0], d[1]) for d in dots],
                                    DotGridType.RADIAL,
                                    self.config['n_arms'],
                                    self.config['dots_per_arm'])
        
        elif method == 'lsystem':
            generator = LSystemKolam(self.config['l_system_preset'])
            lstring = generator.generate_string(self.config['l_system_iterations'])
            path = generator.interpret_to_path(lstring, step_size=self.config['spacing'] * 0.2)
            
            # Center and scale the path
            if path:
                points = np.array(path)
                center = points.mean(axis=0)
                points = points - center
                max_extent = np.abs(points).max()
                if max_extent > 0:
                    scale = self.config['cols'] * self.config['spacing'] / 2 / max_extent * 0.8
                    points = points * scale
                self.paths = [[(p[0], p[1]) for p in points]]
        
        elif method == 'nline':
            generator = NLineMethod(self.dot_grid)
            generator.build_grid_connections(self.dot_grid.grid_type,
                                            self.dot_grid.rows,
                                            self.dot_grid.cols)
            self.paths = generator.generate_loop_path(spacing=self.config['loop_radius'])
    
    def generate(self) -> Tuple[plt.Figure, plt.Axes]:
        """Generate the complete Kambi Kolam"""
        # ensure config has defaults for missing keys
        defaults = self._default_config()
        for k, v in defaults.items():
            self.config.setdefault(k, v)

        if self.config.get('seed') is not None:
            np.random.seed(self.config.get('seed'))
        
        # Create dot grid
        self.dot_grid = self._create_dot_grid()
        
        # Generate paths
        self._generate_paths()
        
        # Setup canvas
        self._setup_canvas()
        
        # Draw elements
        self._draw_paths()
        self._draw_dots()
        
        return self.fig, self.ax
    
    def save(self, filename: str, dpi: int = 300):
        """Save kolam to file"""
        if self.fig:
            self.fig.savefig(filename, dpi=dpi, bbox_inches='tight',
                           facecolor=self.fig.get_facecolor(), edgecolor='none')
            print(f"✓ Saved: {filename}")
    
    def show(self):
        """Display the kolam"""
        plt.tight_layout()
        plt.show()


# ============== INTERACTIVE CLI ==============

def get_user_input() -> Dict:
    """Interactive menu for user configuration"""
    print("\n" + "="*60)
    print("   🪷 KAMBI KOLAM GENERATOR 🪷")
    print("   Mathematical Loop Pattern Generator")
    print("="*60 + "\n")
    
    config = {}
    
    # Grid type
    print("1. Dot Grid Type")
    grid_types = ['square', 'rhombus', 'hexagonal', 'radial', 'diamond']
    for i, gt in enumerate(grid_types, 1):
        print(f"   [{i}] {gt}")
    choice = input("   Enter choice [1-5, default=1]: ").strip() or '1'
    config['grid_type'] = grid_types[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= 5 else 'square'
    
    # Grid size
    if config['grid_type'] in ['square', 'rhombus', 'hexagonal', 'diamond']:
        choice = input("\n2. Number of Rows [3-9, default=5]: ").strip() or '5'
        config['rows'] = max(3, min(9, int(choice)))
        
        choice = input("   Number of Columns [3-9, default=5]: ").strip() or '5'
        config['cols'] = max(3, min(9, int(choice)))
    else:
        choice = input("\n2. Number of Arms [4-12, default=8]: ").strip() or '8'
        config['n_arms'] = max(4, min(12, int(choice)))
        
        choice = input("   Dots per Arm [3-8, default=5]: ").strip() or '5'
        config['dots_per_arm'] = max(3, min(8, int(choice)))
        config['rows'] = config['n_arms']
        config['cols'] = config['dots_per_arm']
    
    # Spacing
    choice = input("\n3. Dot Spacing [0.5-2.0, default=1.0]: ").strip() or '1.0'
    config['spacing'] = max(0.5, min(2.0, float(choice)))
    
    # Generation method
    print("\n4. Generation Method")
    methods = ['bezier', 'sikku', 'hridaya', 'lsystem', 'nline']
    descriptions = [
        'Smooth Bezier curves with figure-8 loops',
        'Traditional Sikku interlacing pattern',
        'Hridaya Kamalam (radial modular arithmetic)',
        'L-System fractal patterns',
        'N-Line method (Nagata approach)'
    ]
    for i, (m, d) in enumerate(zip(methods, descriptions), 1):
        print(f"   [{i}] {m}: {d}")
    choice = input("   Enter choice [1-5, default=1]: ").strip() or '1'
    config['method'] = methods[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= 5 else 'bezier'
    
    # L-System specific
    if config['method'] == 'lsystem':
        print("\n   L-System Presets:")
        presets = list(LSystemKolam.PRESETS.keys())
        for i, p in enumerate(presets, 1):
            print(f"   [{i}] {p}")
        choice = input(f"   Enter choice [1-{len(presets)}, default=1]: ").strip() or '1'
        config['l_system_preset'] = presets[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(presets) else 'basic_square'
        
        choice = input("   L-System Iterations [1-4, default=2]: ").strip() or '2'
        config['l_system_iterations'] = max(1, min(4, int(choice)))
    else:
        config['l_system_preset'] = 'basic_square'
        config['l_system_iterations'] = 2
    
    # Color palette
    print("\n5. Color Palette")
    palettes = list(KambiKolamGenerator.PALETTES.keys())
    for i, p in enumerate(palettes, 1):
        print(f"   [{i}] {p}")
    choice = input(f"   Enter choice [1-{len(palettes)}, default=1]: ").strip() or '1'
    config['palette'] = palettes[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(palettes) else 'traditional'
    
    # Loop radius
    choice = input("\n6. Loop Radius [0.2-0.5, default=0.3]: ").strip() or '0.3'
    config['loop_radius'] = max(0.2, min(0.5, float(choice)))
    
    # Line width
    choice = input("\n7. Line Width [1.0-5.0, default=2.5]: ").strip() or '2.5'
    config['line_width'] = max(1.0, min(5.0, float(choice)))
    
    # Show dots
    choice = input("\n8. Show Dots? [y/n, default=y]: ").strip().lower() or 'y'
    config['show_dots'] = choice == 'y'
    
    # Interlace
    choice = input("\n9. Interlaced Loops? [y/n, default=y]: ").strip().lower() or 'y'
    config['interlace'] = choice == 'y'
    
    # Canvas size
    choice = input("\n10. Canvas Size [8-16, default=10]: ").strip() or '10'
    config['canvas_size'] = max(8, min(16, int(choice)))
    
    # Dot size
    config['dot_size'] = 8
    
    # Seed
    choice = input("\n11. Random Seed (leave empty for random): ").strip()
    config['seed'] = int(choice) if choice.isdigit() else None
    
    return config


def run_cli():
    """Parse command line arguments"""
    parser = argparse.ArgumentParser(description='Kambi Kolam Generator')
    parser.add_argument('--grid', type=str, default='square',
                       choices=['square', 'rhombus', 'hexagonal', 'radial', 'diamond'])
    parser.add_argument('--rows', type=int, default=5, help='Number of rows')
    parser.add_argument('--cols', type=int, default=5, help='Number of columns')
    parser.add_argument('--spacing', type=float, default=1.0, help='Dot spacing')
    parser.add_argument('--method', type=str, default='bezier',
                       choices=['bezier', 'sikku', 'hridaya', 'lsystem', 'nline'])
    parser.add_argument('--palette', type=str, default='traditional',
                       choices=list(KambiKolamGenerator.PALETTES.keys()))
    parser.add_argument('--loop-radius', type=float, default=0.3)
    parser.add_argument('--line-width', type=float, default=2.5)
    parser.add_argument('--no-dots', action='store_true', help='Hide dots')
    parser.add_argument('--no-interlace', action='store_true')
    parser.add_argument('--l-preset', type=str, default='basic_square',
                       choices=list(LSystemKolam.PRESETS.keys()))
    parser.add_argument('--l-iterations', type=int, default=2)
    parser.add_argument('--n-arms', type=int, default=8)
    parser.add_argument('--dots-per-arm', type=int, default=5)
    parser.add_argument('--canvas-size', type=int, default=10)
    parser.add_argument('--seed', type=int, default=None)
    parser.add_argument('--output', type=str, default='kambi_kolam.png')
    parser.add_argument('-i', '--interactive', action='store_true')
    
    return parser.parse_args()


def main():
    """Main entry point"""
    args = run_cli()
    
    if args.interactive:
        config = get_user_input()
    else:
        config = {
            'grid_type': args.grid,
            'rows': args.rows,
            'cols': args.cols,
            'spacing': args.spacing,
            'method': args.method,
            'palette': args.palette,
            'loop_radius': args.loop_radius,
            'line_width': args.line_width,
            'dot_size': 8,
            'show_dots': not args.no_dots,
            'canvas_size': args.canvas_size,
            'l_system_preset': args.l_preset,
            'l_system_iterations': args.l_iterations,
            'n_arms': args.n_arms,
            'dots_per_arm': args.dots_per_arm,
            'interlace': not args.no_interlace,
            'seed': args.seed
        }
    
    print("\n🎨 Generating Kambi Kolam...")
    print(f"   Grid: {config['grid_type']} | Method: {config['method']}")
    print(f"   Size: {config.get('rows', config.get('n_arms'))}x{config.get('cols', config.get('dots_per_arm'))}\n")
    
    generator = KambiKolamGenerator(config)
    fig, ax = generator.generate()
    
    # Title
    method_name = config['method'].replace('_', ' ').title()
    ax.set_title(f"Kambi Kolam - {method_name}\nMathematically Generated",
                color=generator.palette['accent'], fontsize=12, fontweight='bold', pad=10)
    
    # Save
    output = args.output if not args.interactive else input("\nOutput filename [kambi_kolam.png]: ").strip() or 'kambi_kolam.png'
    generator.save(output, dpi=300)
    
    # SVG
    svg_output = output.rsplit('.', 1)[0] + '.svg'
    generator.save(svg_output)
    
    print("\n✨ Kolam generation complete!")
    generator.show()


if __name__ == "__main__":
    main()