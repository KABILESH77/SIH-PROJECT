"""
Jothi Kolam Art Generator - Authentic Tamil Kolam Patterns
Based on traditional designs with mathematical precision.

Pattern Types:
1. Diya (Lamp) - Traditional oil lamp with integrated flame
2. Lotus Mandala - Layered lotus with teardrop petals
3. Diamond Lotus - Rotated square frame with lotus center
4. Floral Swirl - Curved flowing petals with dots
5. Star Geometric - Nested geometric shapes with flower center

Each pattern generates UNIQUE variations every time while maintaining
the authentic traditional style. Controlled randomization ensures
beautiful, smooth, professional results.
"""

import math
import random
from typing import List, Dict, Any, Tuple


class JothiKolamGenerator:
    """
    Generates authentic Jothi Kolam patterns as SVG elements.
    Each generation produces UNIQUE variations while maintaining traditional aesthetics.
    High randomization for variety with smooth, refined curves.
    """
    
    def __init__(self, size: int = 500):
        self.size = size
        self.cx = size / 2
        self.cy = size / 2
        self.scale = size / 500
        # Random seed for unique patterns each time
        self.variation = random.random()
        self.variation2 = random.random()
        self.variation3 = random.random()
        
    def _rand(self, base: float, variance: float = 0.2) -> float:
        """Generate random value with controlled variance for smooth results."""
        return base * (1 - variance + 2 * variance * random.random())
    
    def _rand_int(self, min_val: int, max_val: int) -> int:
        """Random integer in range."""
        return random.randint(min_val, max_val)
        
    def _bezier_point(self, t: float, p0: Tuple, p1: Tuple, p2: Tuple, p3: Tuple) -> Tuple:
        """Calculate point on cubic bezier curve."""
        u = 1 - t
        return (
            u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
            u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]
        )
    
    def _rotate_point(self, x: float, y: float, angle: float, cx: float = None, cy: float = None) -> Tuple:
        """Rotate point around center."""
        cx = cx if cx is not None else self.cx
        cy = cy if cy is not None else self.cy
        cos_a = math.cos(angle)
        sin_a = math.sin(angle)
        dx, dy = x - cx, y - cy
        return (cx + dx * cos_a - dy * sin_a, cy + dx * sin_a + dy * cos_a)
    
    def _teardrop_path(self, cx: float, cy: float, width: float, height: float, angle: float = 0, smoothness: float = 1.2) -> str:
        """Generate smooth teardrop/petal shape - fundamental kolam element."""
        w, h = width / 2, height
        # Smoothness factor for more refined curves
        s = smoothness + random.random() * 0.15
        
        points = [
            (0, 0),
            (w * s, h * 0.28),
            (w * (s - 0.35), h * 0.78),
            (0, h),
            (-w * (s - 0.35), h * 0.78),
            (-w * s, h * 0.28),
        ]
        
        rotated = []
        for px, py in points:
            rx = px * math.cos(angle) - py * math.sin(angle) + cx
            ry = px * math.sin(angle) + py * math.cos(angle) + cy
            rotated.append((rx, ry))
        
        return f"M {rotated[0][0]:.2f} {rotated[0][1]:.2f} C {rotated[1][0]:.2f} {rotated[1][1]:.2f} {rotated[2][0]:.2f} {rotated[2][1]:.2f} {rotated[3][0]:.2f} {rotated[3][1]:.2f} C {rotated[4][0]:.2f} {rotated[4][1]:.2f} {rotated[5][0]:.2f} {rotated[5][1]:.2f} {rotated[0][0]:.2f} {rotated[0][1]:.2f} Z"
    
    def _lotus_petal_path(self, cx: float, cy: float, width: float, height: float, angle: float = 0, curve_factor: float = 1.4) -> str:
        """Generate smooth lotus petal - wider, more rounded than teardrop."""
        w, h = width / 2, height
        # Add slight random variation for organic feel
        cf = curve_factor + random.random() * 0.1
        
        points = [
            (0, 0),
            (w * cf, h * 0.22),
            (w * (cf - 0.3), h * 0.72),
            (0, h),
            (-w * (cf - 0.3), h * 0.72),
            (-w * cf, h * 0.22),
        ]
        
        rotated = []
        for px, py in points:
            rx = px * math.cos(angle) - py * math.sin(angle) + cx
            ry = px * math.sin(angle) + py * math.cos(angle) + cy
            rotated.append((rx, ry))
        
        return f"M {rotated[0][0]:.2f} {rotated[0][1]:.2f} C {rotated[1][0]:.2f} {rotated[1][1]:.2f} {rotated[2][0]:.2f} {rotated[2][1]:.2f} {rotated[3][0]:.2f} {rotated[3][1]:.2f} C {rotated[4][0]:.2f} {rotated[4][1]:.2f} {rotated[5][0]:.2f} {rotated[5][1]:.2f} {rotated[0][0]:.2f} {rotated[0][1]:.2f} Z"
    
    def _flame_path(self, cx: float, cy: float, width: float, height: float, flicker: float = 0) -> str:
        """Generate smooth flame shape for diya with optional flicker."""
        w, h = width / 2, height
        # Add flicker for organic flame look
        f = flicker * random.random() * 0.15
        
        return f"M {cx:.2f} {cy:.2f} C {cx + w * (1.1 + f):.2f} {cy - h * 0.18:.2f} {cx + w * (0.45 + f):.2f} {cy - h * 0.72:.2f} {cx:.2f} {cy - h:.2f} C {cx - w * (0.45 + f):.2f} {cy - h * 0.72:.2f} {cx - w * (1.1 + f):.2f} {cy - h * 0.18:.2f} {cx:.2f} {cy:.2f} Z"
    
    def _diya_base_path(self, cx: float, cy: float, width: float, height: float, style: int = 0) -> str:
        """Generate diya (lamp) base with style variations."""
        w, h = width / 2, height
        
        if style == 0:
            # Classic bowl shape
            return f"M {cx - w:.2f} {cy:.2f} Q {cx - w:.2f} {cy + h * 0.35:.2f} {cx - w * 0.78:.2f} {cy + h * 0.62:.2f} Q {cx:.2f} {cy + h * 1.12:.2f} {cx + w * 0.78:.2f} {cy + h * 0.62:.2f} Q {cx + w:.2f} {cy + h * 0.35:.2f} {cx + w:.2f} {cy:.2f} L {cx + w * 1.12:.2f} {cy - h * 0.06:.2f} Q {cx:.2f} {cy - h * 0.16:.2f} {cx - w * 1.12:.2f} {cy - h * 0.06:.2f} Z"
        elif style == 1:
            # Deeper bowl
            return f"M {cx - w:.2f} {cy:.2f} Q {cx - w * 0.9:.2f} {cy + h * 0.5:.2f} {cx - w * 0.65:.2f} {cy + h * 0.75:.2f} Q {cx:.2f} {cy + h * 1.2:.2f} {cx + w * 0.65:.2f} {cy + h * 0.75:.2f} Q {cx + w * 0.9:.2f} {cy + h * 0.5:.2f} {cx + w:.2f} {cy:.2f} L {cx + w * 1.15:.2f} {cy - h * 0.08:.2f} Q {cx:.2f} {cy - h * 0.2:.2f} {cx - w * 1.15:.2f} {cy - h * 0.08:.2f} Z"
        else:
            # Wide shallow bowl
            return f"M {cx - w * 1.1:.2f} {cy:.2f} Q {cx - w * 1.05:.2f} {cy + h * 0.28:.2f} {cx - w * 0.85:.2f} {cy + h * 0.5:.2f} Q {cx:.2f} {cy + h * 0.95:.2f} {cx + w * 0.85:.2f} {cy + h * 0.5:.2f} Q {cx + w * 1.05:.2f} {cy + h * 0.28:.2f} {cx + w * 1.1:.2f} {cy:.2f} L {cx + w * 1.2:.2f} {cy - h * 0.04:.2f} Q {cx:.2f} {cy - h * 0.12:.2f} {cx - w * 1.2:.2f} {cy - h * 0.04:.2f} Z"
    
    def _scallop_border_path(self, cx: float, cy: float, radius: float, scallops: int, depth: float = 0.08, variation: float = 0) -> str:
        """Generate smooth scalloped circular border with variation."""
        points = []
        v = variation * 0.02
        for i in range(scallops * 2):
            angle = 2 * math.pi * i / (scallops * 2)
            if i % 2 == 0:
                r = radius * (1 + random.random() * v)
            else:
                r = radius * (1 - depth - random.random() * v)
            x = cx + r * math.cos(angle - math.pi/2)
            y = cy + r * math.sin(angle - math.pi/2)
            points.append((x, y))
        
        path = f"M {points[0][0]:.2f} {points[0][1]:.2f}"
        for i in range(len(points)):
            next_i = (i + 1) % len(points)
            path += f" Q {(points[i][0] + points[next_i][0])/2:.2f} {(points[i][1] + points[next_i][1])/2:.2f} {points[next_i][0]:.2f} {points[next_i][1]:.2f}"
        return path + " Z"
    
    def _curved_petal_path(self, cx: float, cy: float, length: float, curve: float, angle: float, thickness: float = 1.0) -> str:
        """Generate smooth flowing curved petal with S-curve."""
        cos_a, sin_a = math.cos(angle), math.sin(angle)
        
        # Add slight random variation for organic curves
        cv = curve * (1 + random.random() * 0.1)
        
        sx, sy = cx, cy
        c1x = cx + length * 0.32 * cos_a + cv * sin_a
        c1y = cy + length * 0.32 * sin_a - cv * cos_a
        c2x = cx + length * 0.72 * cos_a - cv * 0.48 * sin_a
        c2y = cy + length * 0.72 * sin_a + cv * 0.48 * cos_a
        ex = cx + length * cos_a
        ey = cy + length * sin_a
        
        return f"M {sx:.2f} {sy:.2f} C {c1x:.2f} {c1y:.2f} {c2x:.2f} {c2y:.2f} {ex:.2f} {ey:.2f}"
    
    def _spiral_path(self, cx: float, cy: float, start_r: float, end_r: float, turns: float, start_angle: float = 0) -> str:
        """Generate smooth spiral path."""
        points = []
        steps = int(turns * 40)
        for i in range(steps + 1):
            t = i / steps
            angle = start_angle + t * turns * 2 * math.pi
            r = start_r + (end_r - start_r) * t
            x = cx + r * math.cos(angle)
            y = cy + r * math.sin(angle)
            points.append((x, y))
        
        if len(points) < 2:
            return ""
        
        path = f"M {points[0][0]:.2f} {points[0][1]:.2f}"
        for i in range(1, len(points)):
            path += f" L {points[i][0]:.2f} {points[i][1]:.2f}"
        return path
    
    def _circle_path(self, cx: float, cy: float, r: float) -> str:
        """Generate circle as smooth path."""
        return f"M {cx + r:.2f} {cy:.2f} A {r:.2f} {r:.2f} 0 1 1 {cx - r:.2f} {cy:.2f} A {r:.2f} {r:.2f} 0 1 1 {cx + r:.2f} {cy:.2f} Z"
    
    def _polygon_path(self, cx: float, cy: float, r: float, sides: int, rotation: float = 0) -> str:
        """Generate regular polygon path."""
        points = []
        for i in range(sides):
            angle = rotation + 2 * math.pi * i / sides - math.pi/2
            x = cx + r * math.cos(angle)
            y = cy + r * math.sin(angle)
            points.append(f"{x:.2f} {y:.2f}")
        return f"M {points[0]} L " + " L ".join(points[1:]) + " Z"
    
    def _rounded_polygon_path(self, cx: float, cy: float, r: float, sides: int, rotation: float = 0, corner_radius: float = 0.15) -> str:
        """Generate rounded polygon with smooth corners."""
        points = []
        for i in range(sides):
            angle = rotation + 2 * math.pi * i / sides - math.pi/2
            x = cx + r * math.cos(angle)
            y = cy + r * math.sin(angle)
            points.append((x, y, angle))
        
        path = ""
        cr = r * corner_radius
        for i in range(sides):
            curr = points[i]
            next_p = points[(i + 1) % sides]
            
            # Calculate corner points
            to_next = math.atan2(next_p[1] - curr[1], next_p[0] - curr[0])
            prev_p = points[(i - 1) % sides]
            from_prev = math.atan2(curr[1] - prev_p[1], curr[0] - prev_p[0])
            
            start_x = curr[0] - cr * math.cos(from_prev)
            start_y = curr[1] - cr * math.sin(from_prev)
            end_x = curr[0] + cr * math.cos(to_next)
            end_y = curr[1] + cr * math.sin(to_next)
            
            if i == 0:
                path = f"M {start_x:.2f} {start_y:.2f}"
            else:
                path += f" L {start_x:.2f} {start_y:.2f}"
            
            path += f" Q {curr[0]:.2f} {curr[1]:.2f} {end_x:.2f} {end_y:.2f}"
        
        return path + " Z"
    
    def _dot(self, cx: float, cy: float, r: float) -> Dict:
        """Generate dot element."""
        return {'type': 'circle', 'cx': round(cx, 2), 'cy': round(cy, 2), 'r': round(r, 2)}
    
    def _add_floral_decoration(self, elements: List, cx: float, cy: float, size: float, petals: int, order: int) -> int:
        """Add floral decoration at given position."""
        s = self.scale
        for i in range(petals):
            angle = 2 * math.pi * i / petals + random.random() * 0.1
            px = cx + size * 0.3 * math.cos(angle)
            py = cy + size * 0.3 * math.sin(angle)
            elements.append({
                'type': 'path',
                'path': self._teardrop_path(px, py, size * 0.4, size * 0.6, angle),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        elements.append(dict(self._dot(cx, cy, size * 0.15), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        return order + 1

    # ==================== PATTERN GENERATORS ====================
    
    def generate_diya(self, params: Dict) -> Dict:
        """
        Generate Diya (Oil Lamp) Kolam Pattern with HIGH VARIATION.
        Each generation produces unique arrangement while maintaining diya theme.
        """
        petals = params.get('petals', 8)
        layers = params.get('layers', 3)
        
        # High randomization for unique patterns
        v1, v2, v3 = random.random(), random.random(), random.random()
        diya_style = self._rand_int(0, 2)
        border_style = self._rand_int(0, 2)
        arrangement = self._rand_int(0, 3)
        
        elements = []
        s = self.scale
        order = 0
        
        metrics = {
            'style': 'Diya (தீபம்)',
            'style_english': 'Oil Lamp',
            'symmetry_type': 'Bilateral + Radial',
            'total_elements': 0,
            'petal_count': petals,
            'variation_seed': f'{v1:.3f}',
            'mathematical_analysis': {
                'curves_used': ['Quadratic Bézier', 'Cubic Bézier', 'Arc'],
                'symmetry_axes': 1 if arrangement < 2 else petals,
                'rotational_order': 1 if arrangement < 2 else petals
            },
            'formulas': []
        }
        
        base_width = self._rand(120, 0.15) * s
        base_height = self._rand(50, 0.15) * s
        flame_height = self._rand(75, 0.2) * s
        
        # Arrangement 0: Single central diya with decorative border
        # Arrangement 1: Central diya with floral surround
        # Arrangement 2: Multiple small diyas in circle
        # Arrangement 3: Central diya with petal rays
        
        if arrangement == 0 or arrangement == 1:
            # 1. Outer decorative border
            border_r = self.size * self._rand(0.42, 0.05)
            scallop_count = petals * 2 + self._rand_int(2, 6)
            
            if border_style == 0:
                elements.append({
                    'type': 'path',
                    'path': self._scallop_border_path(self.cx, self.cy, border_r, scallop_count, 0.08, v1),
                    'stroke': '#ffffff',
                    'strokeWidth': 2 * s,
                    'fill': 'none',
                    'order': order
                })
            elif border_style == 1:
                elements.append({
                    'type': 'path',
                    'path': self._circle_path(self.cx, self.cy, border_r),
                    'stroke': '#ffffff',
                    'strokeWidth': 2.5 * s,
                    'fill': 'none',
                    'order': order
                })
                elements.append({
                    'type': 'path',
                    'path': self._circle_path(self.cx, self.cy, border_r * 0.92),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            else:
                elements.append({
                    'type': 'path',
                    'path': self._rounded_polygon_path(self.cx, self.cy, border_r, 8, math.pi/8, 0.2),
                    'stroke': '#ffffff',
                    'strokeWidth': 2 * s,
                    'fill': 'none',
                    'order': order
                })
            order += 1
            
            # 2. Decorative petals around border
            petal_r = self.size * self._rand(0.35, 0.05)
            petal_count = petals + self._rand_int(-1, 2)
            for i in range(petal_count):
                angle = 2 * math.pi * i / petal_count - math.pi/2 + v1 * 0.2
                px = self.cx + petal_r * math.cos(angle)
                py = self.cy + petal_r * math.sin(angle)
                
                petal_w = self._rand(25, 0.15) * s
                petal_h = self._rand(40, 0.15) * s
                
                elements.append({
                    'type': 'path',
                    'path': self._teardrop_path(px, py, petal_w, petal_h, angle + math.pi/2),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
                
                # Inner petal detail
                if v2 > 0.4:
                    elements.append({
                        'type': 'path',
                        'path': self._teardrop_path(px, py, petal_w * 0.5, petal_h * 0.65, angle + math.pi/2),
                        'stroke': '#ffffff',
                        'strokeWidth': 1 * s,
                        'fill': 'none',
                        'order': order
                    })
            order += 1
            
            metrics['formulas'].append(f'Border: {scallop_count} scallops at r = {border_r/s:.0f}')
        
        elif arrangement == 2:
            # Multiple small diyas in circle
            num_diyas = self._rand_int(4, 6)
            diya_r = self.size * 0.32
            
            elements.append({
                'type': 'path',
                'path': self._circle_path(self.cx, self.cy, self.size * 0.42),
                'stroke': '#ffffff',
                'strokeWidth': 2 * s,
                'fill': 'none',
                'order': order
            })
            order += 1
            
            for i in range(num_diyas):
                angle = 2 * math.pi * i / num_diyas - math.pi/2
                dx = self.cx + diya_r * math.cos(angle)
                dy = self.cy + diya_r * math.sin(angle)
                
                # Small diya
                small_w = base_width * 0.5
                small_h = base_height * 0.5
                elements.append({
                    'type': 'path',
                    'path': self._diya_base_path(dx, dy + 10 * s, small_w, small_h, self._rand_int(0, 2)),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
                
                # Small flame
                elements.append({
                    'type': 'path',
                    'path': self._flame_path(dx, dy, 12 * s, 35 * s, 1),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': '#ff9933',
                    'order': order + 1
                })
            order += 2
            
            metrics['formulas'].append(f'{num_diyas} diyas at r = {diya_r/s:.0f}')
        
        else:
            # Central diya with petal rays
            ray_count = petals + self._rand_int(0, 4)
            ray_length = self.size * self._rand(0.38, 0.08)
            
            for i in range(ray_count):
                angle = 2 * math.pi * i / ray_count
                elements.append({
                    'type': 'path',
                    'path': self._curved_petal_path(self.cx, self.cy, ray_length, self.size * 0.08 * (1 if i % 2 == 0 else -1), angle),
                    'stroke': '#ffffff',
                    'strokeWidth': 3 * s,
                    'fill': 'none',
                    'order': order
                })
            order += 1
            
            metrics['formulas'].append(f'{ray_count} curved rays, alternating curvature')
        
        # 3. Central Diya base (lamp bowl) - always present
        diya_y = self.cy + self._rand(30, 0.2) * s
        elements.append({
            'type': 'path',
            'path': self._diya_base_path(self.cx, diya_y, base_width, base_height, diya_style),
            'stroke': '#ffffff',
            'strokeWidth': 2.5 * s,
            'fill': 'none',
            'order': order
        })
        order += 1
        metrics['formulas'].append(f'Diya style {diya_style + 1}: Quadratic Bézier bowl')
        
        # 4. Decorative scallops on diya base
        scallop_y = diya_y + base_height * self._rand(0.35, 0.1)
        scallop_count_base = self._rand_int(5, 9)
        for i in range(scallop_count_base):
            t = i / (scallop_count_base - 1)
            x = self.cx - base_width * 0.7 + base_width * 1.4 * t
            r = self._rand(8, 0.15) * s
            elements.append({
                'type': 'path',
                'path': f"M {x - r:.2f} {scallop_y:.2f} A {r:.2f} {r:.2f} 0 0 1 {x + r:.2f} {scallop_y:.2f}",
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        # 5. Integrated flame with variations
        flame_y = diya_y - self._rand(5, 0.3) * s
        flame_w = self._rand(25, 0.15) * s
        
        # Multi-layer flame
        flame_colors = ['#ff6600', '#ff9933', '#ffcc00', '#ffffff']
        flame_scales = [1.0, self._rand(0.7, 0.1), self._rand(0.45, 0.1), self._rand(0.2, 0.1)]
        
        for i, (scale_f, color) in enumerate(zip(flame_scales, flame_colors)):
            elements.append({
                'type': 'path',
                'path': self._flame_path(self.cx, flame_y, flame_w * scale_f, flame_height * scale_f, 1),
                'stroke': '#ffffff' if i == 0 else 'none',
                'strokeWidth': 2 * s if i == 0 else 0,
                'fill': color,
                'order': order + i
            })
        order += 4
        
        metrics['formulas'].append('Flame: 4-layer gradient with flicker variation')
        
        # 6. Lotus petals around flame
        lotus_r = self._rand(35, 0.15) * s
        lotus_petals = self._rand_int(5, 8)
        for i in range(lotus_petals):
            angle = math.pi + math.pi * i / (lotus_petals - 1)
            px = self.cx + lotus_r * math.cos(angle)
            py = flame_y - self._rand(20, 0.2) * s + lotus_r * 0.3 * math.sin(angle)
            
            elements.append({
                'type': 'path',
                'path': self._lotus_petal_path(px, py, self._rand(15, 0.15) * s, self._rand(25, 0.15) * s, angle - math.pi/2),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        # 7. Decorative dots with varied positions
        if arrangement != 2:
            dot_r = self.size * self._rand(0.28, 0.08)
            dot_count = petals + self._rand_int(-2, 2)
            for i in range(dot_count):
                angle = 2 * math.pi * i / dot_count + math.pi / dot_count * v3
                dx = self.cx + dot_r * math.cos(angle)
                dy = self.cy + dot_r * math.sin(angle)
                elements.append(dict(self._dot(dx, dy, self._rand(4, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
            order += 1
        
        # 8. Floral decorations at random positions
        if v2 > 0.5 and arrangement < 2:
            floral_positions = [(self.cx - self.size * 0.35, self.cy - self.size * 0.35),
                               (self.cx + self.size * 0.35, self.cy - self.size * 0.35)]
            for fx, fy in floral_positions[:self._rand_int(1, 2)]:
                order = self._add_floral_decoration(elements, fx, fy, 25 * s, 5, order)
        
        metrics['total_elements'] = len(elements)
        metrics['mathematical_analysis']['total_bezier_curves'] = len([e for e in elements if e.get('type') == 'path'])
        
        return {
            'elements': elements,
            'metrics': metrics,
            'background': '#2d1f3d' if v1 < 0.5 else '#1f2d3d'
        }
    
    def generate_lotus_mandala(self, params: Dict) -> Dict:
        """
        Generate Lotus Mandala Kolam Pattern with HIGH VARIATION.
        Multi-layered lotus with teardrop petals and concentric circles.
        Each generation creates unique arrangements.
        """
        petals = params.get('petals', 8)
        layers = params.get('layers', 3)
        
        # High randomization
        v1, v2, v3 = random.random(), random.random(), random.random()
        style_variant = self._rand_int(0, 3)
        
        elements = []
        s = self.scale
        order = 0
        
        actual_layers = layers + self._rand_int(-1, 1)
        actual_petals = petals + self._rand_int(-2, 2)
        
        metrics = {
            'style': 'Lotus Mandala (தாமரை மண்டலம்)',
            'style_english': 'Lotus Mandala',
            'symmetry_type': 'Radial',
            'symmetry_order': actual_petals,
            'layer_count': actual_layers,
            'total_elements': 0,
            'variation_seed': f'{v1:.3f}',
            'mathematical_analysis': {
                'curves_used': ['Cubic Bézier', 'Circle', 'Arc'],
                'symmetry_axes': actual_petals,
                'rotational_order': actual_petals
            },
            'formulas': []
        }
        
        # Style 0: Classic multi-layer lotus
        # Style 1: Lotus with spiral decorations  
        # Style 2: Lotus with connecting arcs
        # Style 3: Dense petal arrangement
        
        # 1. Outermost layer - large teardrop petals
        outer_r = self.size * self._rand(0.38, 0.05)
        outer_petal_w = self._rand(35, 0.18) * s
        outer_petal_h = self._rand(55, 0.18) * s
        
        for i in range(actual_petals):
            angle = 2 * math.pi * i / actual_petals - math.pi/2 + v1 * 0.15
            px = self.cx + outer_r * math.cos(angle)
            py = self.cy + outer_r * math.sin(angle)
            
            elements.append({
                'type': 'path',
                'path': self._teardrop_path(px, py, outer_petal_w * self._rand(1, 0.08), outer_petal_h * self._rand(1, 0.08), angle + math.pi/2),
                'stroke': '#ffffff',
                'strokeWidth': 2 * s,
                'fill': 'none',
                'order': order
            })
            
            # Inner detail
            if v2 > 0.3:
                elements.append({
                    'type': 'path',
                    'path': self._teardrop_path(px, py, outer_petal_w * 0.5, outer_petal_h * 0.7, angle + math.pi/2),
                    'stroke': '#ffffff',
                    'strokeWidth': 1 * s,
                    'fill': 'none',
                    'order': order
                })
        order += 1
        
        metrics['formulas'].append(f'Outer layer: {actual_petals} petals at r = {outer_r/s:.0f}')
        
        # 2. Connecting elements between outer petals
        if style_variant == 1:
            # Spiral decorations
            for i in range(actual_petals):
                angle = 2 * math.pi * (i + 0.5) / actual_petals - math.pi/2
                sx = self.cx + outer_r * 0.85 * math.cos(angle)
                sy = self.cy + outer_r * 0.85 * math.sin(angle)
                elements.append({
                    'type': 'path',
                    'path': self._spiral_path(sx, sy, 5 * s, 15 * s, 0.8, angle),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            order += 1
        elif style_variant == 2:
            # Connecting arcs
            for i in range(actual_petals):
                angle1 = 2 * math.pi * i / actual_petals - math.pi/2
                angle2 = 2 * math.pi * (i + 1) / actual_petals - math.pi/2
                r = outer_r * 0.75
                elements.append({
                    'type': 'path',
                    'path': f"M {self.cx + r * math.cos(angle1):.2f} {self.cy + r * math.sin(angle1):.2f} A {r * 0.4:.2f} {r * 0.4:.2f} 0 0 1 {self.cx + r * math.cos(angle2):.2f} {self.cy + r * math.sin(angle2):.2f}",
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            order += 1
        
        # 3. Middle layers
        for layer in range(actual_layers - 1):
            layer_r = self.size * (self._rand(0.25, 0.05) - layer * 0.065)
            layer_petals = actual_petals + layer * self._rand_int(1, 3)
            rotation_offset = math.pi / layer_petals if layer % 2 else v2 * 0.1
            
            petal_w = self._rand(28 - layer * 5, 0.15) * s
            petal_h = self._rand(45 - layer * 8, 0.15) * s
            
            for i in range(layer_petals):
                angle = 2 * math.pi * i / layer_petals + rotation_offset - math.pi/2
                px = self.cx + layer_r * math.cos(angle)
                py = self.cy + layer_r * math.sin(angle)
                
                elements.append({
                    'type': 'path',
                    'path': self._lotus_petal_path(px, py, petal_w, petal_h, angle + math.pi/2),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            order += 1
        
        metrics['formulas'].append(f'Layer rotation: θ_offset alternates for depth')
        
        # 4. Concentric circles with variation
        num_circles = self._rand_int(2, 4)
        circle_radii = [self.size * (0.18 - i * 0.05) for i in range(num_circles)]
        for r in circle_radii:
            elements.append({
                'type': 'path',
                'path': self._circle_path(self.cx, self.cy, r * self._rand(1, 0.05)),
                'stroke': '#ffffff',
                'strokeWidth': self._rand(2, 0.2) * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        # 5. Center flower with variation
        center_petals = self._rand_int(5, 8)
        center_r = self.size * self._rand(0.04, 0.15)
        for i in range(center_petals):
            angle = 2 * math.pi * i / center_petals + v3 * 0.2
            px = self.cx + center_r * math.cos(angle)
            py = self.cy + center_r * math.sin(angle)
            elements.append(dict(self._dot(px, py, self._rand(5, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        
        elements.append(dict(self._dot(self.cx, self.cy, self._rand(6, 0.15) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        order += 1
        
        # 6. Accent colors between outer petals (random)
        if v1 > 0.4:
            accent_r = self.size * self._rand(0.32, 0.05)
            accent_color = '#cc0000' if v2 < 0.5 else '#ff6600'
            for i in range(actual_petals):
                angle = 2 * math.pi * (i + 0.5) / actual_petals - math.pi/2
                dx = self.cx + accent_r * math.cos(angle)
                dy = self.cy + accent_r * math.sin(angle)
                
                elements.append({
                    'type': 'path',
                    'path': self._teardrop_path(dx, dy, self._rand(15, 0.15) * s, self._rand(20, 0.15) * s, angle + math.pi/2),
                    'stroke': accent_color,
                    'strokeWidth': 1 * s,
                    'fill': accent_color,
                    'order': order
                })
        order += 1
        
        # 7. Additional floral decorations at corners (random)
        if v3 > 0.6:
            for i in range(4):
                angle = math.pi / 4 + i * math.pi / 2
                fx = self.cx + self.size * 0.38 * math.cos(angle)
                fy = self.cy + self.size * 0.38 * math.sin(angle)
                order = self._add_floral_decoration(elements, fx, fy, 18 * s, 4, order)
        
        metrics['total_elements'] = len(elements)
        metrics['mathematical_analysis']['total_petals'] = sum([actual_petals] + [actual_petals + i*2 for i in range(actual_layers-1)])
        
        return {
            'elements': elements,
            'metrics': metrics,
            'background': '#2d2d2d' if v1 < 0.5 else '#1a2d1a'
        }
    
    def generate_diamond_lotus(self, params: Dict) -> Dict:
        """
        Generate Diamond Frame Lotus Pattern with HIGH VARIATION.
        Rotated square frame with lotus motif inside and corner decorations.
        """
        petals = params.get('petals', 8)
        layers = params.get('layers', 3)
        
        # High randomization
        v1, v2, v3 = random.random(), random.random(), random.random()
        frame_style = self._rand_int(0, 2)
        corner_style = self._rand_int(0, 2)
        
        elements = []
        s = self.scale
        order = 0
        
        actual_petals = petals + self._rand_int(-1, 2)
        
        metrics = {
            'style': 'Diamond Lotus (வைர தாமரை)',
            'style_english': 'Diamond Frame Lotus',
            'symmetry_type': 'Dihedral D4',
            'total_elements': 0,
            'variation_seed': f'{v1:.3f}',
            'mathematical_analysis': {
                'curves_used': ['Cubic Bézier', 'Arc', 'Line'],
                'symmetry_axes': 4,
                'rotational_order': 4
            },
            'formulas': []
        }
        
        diamond_r = self.size * self._rand(0.4, 0.05)
        
        # 1. Outer diamond frame with variations
        if frame_style == 0:
            # Sharp diamond
            elements.append({
                'type': 'path',
                'path': self._polygon_path(self.cx, self.cy, diamond_r, 4, math.pi/4),
                'stroke': '#ffffff',
                'strokeWidth': 2.5 * s,
                'fill': 'none',
                'order': order
            })
            elements.append({
                'type': 'path',
                'path': self._polygon_path(self.cx, self.cy, diamond_r * self._rand(0.85, 0.05), 4, math.pi/4),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        elif frame_style == 1:
            # Rounded diamond
            elements.append({
                'type': 'path',
                'path': self._rounded_polygon_path(self.cx, self.cy, diamond_r, 4, math.pi/4, self._rand(0.2, 0.2)),
                'stroke': '#ffffff',
                'strokeWidth': 2.5 * s,
                'fill': 'none',
                'order': order
            })
        else:
            # Double outline diamond
            elements.append({
                'type': 'path',
                'path': self._polygon_path(self.cx, self.cy, diamond_r, 4, math.pi/4),
                'stroke': '#ffffff',
                'strokeWidth': 3 * s,
                'fill': 'none',
                'order': order
            })
            elements.append({
                'type': 'path',
                'path': self._polygon_path(self.cx, self.cy, diamond_r * 0.92, 4, math.pi/4),
                'stroke': '#ffffff',
                'strokeWidth': 1 * s,
                'fill': 'none',
                'order': order
            })
            elements.append({
                'type': 'path',
                'path': self._polygon_path(self.cx, self.cy, diamond_r * 0.78, 4, math.pi/4),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        metrics['formulas'].append(f'Diamond frame style {frame_style + 1}: r = {diamond_r/s:.0f}')
        
        # 2. Scalloped border along edges (random)
        if v2 > 0.3:
            scallops_per_edge = self._rand_int(4, 7)
            for edge in range(4):
                edge_angle = math.pi/4 + edge * math.pi/2
                next_angle = edge_angle + math.pi/2
                
                start_x = self.cx + diamond_r * 0.88 * math.cos(edge_angle)
                start_y = self.cy + diamond_r * 0.88 * math.sin(edge_angle)
                end_x = self.cx + diamond_r * 0.88 * math.cos(next_angle)
                end_y = self.cy + diamond_r * 0.88 * math.sin(next_angle)
                
                for i in range(scallops_per_edge):
                    t = (i + 0.5) / scallops_per_edge
                    sx = start_x + (end_x - start_x) * t
                    sy = start_y + (end_y - start_y) * t
                    
                    scallop_r = self._rand(8, 0.2) * s
                    perp_angle = edge_angle + math.pi/4
                    elements.append({
                        'type': 'path',
                        'path': f"M {sx - scallop_r * math.cos(perp_angle):.2f} {sy - scallop_r * math.sin(perp_angle):.2f} A {scallop_r:.2f} {scallop_r:.2f} 0 0 1 {sx + scallop_r * math.cos(perp_angle):.2f} {sy + scallop_r * math.sin(perp_angle):.2f}",
                        'stroke': '#ffffff',
                        'strokeWidth': 1.5 * s,
                        'fill': 'none',
                        'order': order
                    })
            order += 1
        
        # 3. Corner decorations with variations
        corner_r = self.size * self._rand(0.48, 0.05)
        fan_lines = self._rand_int(7, 12)
        
        for i in range(4):
            angle = i * math.pi/2
            cx_corner = self.cx + corner_r * math.cos(angle)
            cy_corner = self.cy + corner_r * math.sin(angle)
            
            fan_length = self._rand(35, 0.15) * s
            fan_spread = math.pi * self._rand(0.4, 0.15)
            
            if corner_style == 0:
                # Fan lines with arc
                for j in range(fan_lines):
                    line_angle = angle + math.pi + fan_spread * (j / (fan_lines - 1) - 0.5)
                    ex = cx_corner + fan_length * math.cos(line_angle)
                    ey = cy_corner + fan_length * math.sin(line_angle)
                    elements.append({
                        'type': 'path',
                        'path': f"M {cx_corner:.2f} {cy_corner:.2f} L {ex:.2f} {ey:.2f}",
                        'stroke': '#ffffff',
                        'strokeWidth': 1 * s,
                        'fill': 'none',
                        'order': order
                    })
                
                elements.append({
                    'type': 'path',
                    'path': f"M {cx_corner + fan_length * math.cos(angle + math.pi - fan_spread/2):.2f} {cy_corner + fan_length * math.sin(angle + math.pi - fan_spread/2):.2f} A {fan_length:.2f} {fan_length:.2f} 0 0 1 {cx_corner + fan_length * math.cos(angle + math.pi + fan_spread/2):.2f} {cy_corner + fan_length * math.sin(angle + math.pi + fan_spread/2):.2f}",
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            elif corner_style == 1:
                # Floral corner
                order = self._add_floral_decoration(elements, cx_corner, cy_corner, fan_length * 0.6, 5, order)
            else:
                # Teardrop cluster
                for j in range(3):
                    td_angle = angle + math.pi + (j - 1) * 0.3
                    elements.append({
                        'type': 'path',
                        'path': self._teardrop_path(cx_corner, cy_corner, 12 * s, fan_length * (0.8 - abs(j-1) * 0.2), td_angle),
                        'stroke': '#ffffff',
                        'strokeWidth': 1.5 * s,
                        'fill': 'none',
                        'order': order
                    })
        order += 1
        
        metrics['formulas'].append(f'Corner style {corner_style + 1}: {fan_lines} elements')
        
        # 4. Central lotus with layers
        lotus_layers = layers + self._rand_int(-1, 1)
        for layer in range(max(lotus_layers, 2)):
            layer_r = self.size * (self._rand(0.18, 0.08) - layer * 0.05)
            layer_petals = actual_petals - layer * self._rand_int(1, 2)
            rotation = math.pi / max(layer_petals, 4) if layer % 2 else v1 * 0.15
            
            petal_w = self._rand(22 - layer * 4, 0.15) * s
            petal_h = self._rand(35 - layer * 6, 0.15) * s
            
            for i in range(max(layer_petals, 4)):
                angle = 2 * math.pi * i / max(layer_petals, 4) + rotation - math.pi/2
                px = self.cx + layer_r * math.cos(angle)
                py = self.cy + layer_r * math.sin(angle)
                
                elements.append({
                    'type': 'path',
                    'path': self._lotus_petal_path(px, py, petal_w, petal_h, angle + math.pi/2),
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
        order += 1
        
        # 5. Center circles and dot
        for r in [self.size * self._rand(0.06, 0.15), self.size * self._rand(0.03, 0.15)]:
            elements.append({
                'type': 'path',
                'path': self._circle_path(self.cx, self.cy, r),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        elements.append(dict(self._dot(self.cx, self.cy, self._rand(4, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        order += 1
        
        metrics['total_elements'] = len(elements)
        
        return {
            'elements': elements,
            'metrics': metrics,
            'background': '#3d3d3d' if v1 < 0.5 else '#2d3d2d'
        }
    
    def generate_floral_swirl(self, params: Dict) -> Dict:
        """
        Generate Flowing Curved Petal Pattern with HIGH VARIATION.
        Elegant S-curved petals with dot decorations placed at different positions.
        """
        petals = params.get('petals', 8)
        layers = params.get('layers', 3)
        
        # High randomization for unique patterns
        v1, v2, v3 = random.random(), random.random(), random.random()
        curve_style = self._rand_int(0, 3)
        dot_style = self._rand_int(0, 2)
        
        elements = []
        s = self.scale
        order = 0
        
        actual_petals = petals + self._rand_int(-2, 2)
        
        metrics = {
            'style': 'Floral Swirl (சுருள் மலர்)',
            'style_english': 'Flowing Floral',
            'symmetry_type': 'Radial',
            'symmetry_order': actual_petals,
            'total_elements': 0,
            'variation_seed': f'{v1:.3f}',
            'mathematical_analysis': {
                'curves_used': ['Cubic Bézier S-Curve', 'Circle', 'Spiral'],
                'symmetry_axes': actual_petals,
                'rotational_order': actual_petals
            },
            'formulas': []
        }
        
        petal_length = self.size * self._rand(0.35, 0.08)
        curve_amount = self.size * self._rand(0.12, 0.25)
        
        # Style 0: Classic curved petals
        # Style 1: Double-curve petals
        # Style 2: Spiral ending petals
        # Style 3: Wavy petals
        
        # 1. Main curved petals with style variation
        for i in range(actual_petals):
            angle = 2 * math.pi * i / actual_petals - math.pi/2 + v1 * 0.1
            curve_dir = 1 if i % 2 == 0 else -1
            
            if curve_style == 0:
                # Classic S-curve
                path_data = self._curved_petal_path(self.cx, self.cy, petal_length, curve_amount * curve_dir, angle)
                elements.append({
                    'type': 'path',
                    'path': path_data,
                    'stroke': '#ffffff',
                    'strokeWidth': self._rand(8, 0.15) * s,
                    'fill': 'none',
                    'order': order
                })
            elif curve_style == 1:
                # Double curve - main and parallel
                path_data = self._curved_petal_path(self.cx, self.cy, petal_length, curve_amount * curve_dir, angle)
                elements.append({
                    'type': 'path',
                    'path': path_data,
                    'stroke': '#ffffff',
                    'strokeWidth': 6 * s,
                    'fill': 'none',
                    'order': order
                })
                # Parallel curve offset
                offset = 8 * s
                ox = offset * math.cos(angle + math.pi/2)
                oy = offset * math.sin(angle + math.pi/2)
                path_data2 = self._curved_petal_path(self.cx + ox, self.cy + oy, petal_length * 0.9, curve_amount * 0.8 * curve_dir, angle)
                elements.append({
                    'type': 'path',
                    'path': path_data2,
                    'stroke': '#ffffff',
                    'strokeWidth': 2 * s,
                    'fill': 'none',
                    'order': order
                })
            elif curve_style == 2:
                # Spiral ending
                path_data = self._curved_petal_path(self.cx, self.cy, petal_length * 0.7, curve_amount * curve_dir, angle)
                elements.append({
                    'type': 'path',
                    'path': path_data,
                    'stroke': '#ffffff',
                    'strokeWidth': 6 * s,
                    'fill': 'none',
                    'order': order
                })
                # Add spiral at end
                end_x = self.cx + petal_length * 0.7 * math.cos(angle)
                end_y = self.cy + petal_length * 0.7 * math.sin(angle)
                spiral = self._spiral_path(end_x, end_y, 3 * s, 15 * s, 1.2, angle + curve_dir * math.pi/2)
                elements.append({
                    'type': 'path',
                    'path': spiral,
                    'stroke': '#ffffff',
                    'strokeWidth': 2 * s,
                    'fill': 'none',
                    'order': order
                })
            else:
                # Wavy - multiple curves
                for w in range(2):
                    wave_length = petal_length * (1 - w * 0.25)
                    wave_curve = curve_amount * (1 - w * 0.3) * curve_dir
                    path_data = self._curved_petal_path(self.cx, self.cy, wave_length, wave_curve, angle)
                    elements.append({
                        'type': 'path',
                        'path': path_data,
                        'stroke': '#ffffff',
                        'strokeWidth': (7 - w * 3) * s,
                        'fill': 'none',
                        'order': order
                    })
            
            # Inner detail curve
            if v2 > 0.4:
                inner_path = self._curved_petal_path(self.cx, self.cy, petal_length * self._rand(0.85, 0.1), curve_amount * 0.65 * curve_dir, angle)
                elements.append({
                    'type': 'path',
                    'path': inner_path,
                    'stroke': '#ffffff',
                    'strokeWidth': 2.5 * s,
                    'fill': 'none',
                    'order': order
                })
        order += 1
        
        metrics['formulas'].append(f'Curve style {curve_style + 1}: κ = {curve_amount/s:.1f}, L = {petal_length/s:.0f}')
        
        # 2. Secondary curved elements between main petals
        if v3 > 0.35:
            for i in range(actual_petals):
                angle = 2 * math.pi * (i + 0.5) / actual_petals - math.pi/2
                secondary_length = petal_length * self._rand(0.55, 0.15)
                secondary_curve = curve_amount * self._rand(0.75, 0.2)
                
                path_data = self._curved_petal_path(self.cx, self.cy, secondary_length, -secondary_curve if i % 2 == 0 else secondary_curve, angle)
                elements.append({
                    'type': 'path',
                    'path': path_data,
                    'stroke': '#ffffff',
                    'strokeWidth': self._rand(4, 0.2) * s,
                    'fill': 'none',
                    'order': order
                })
            order += 1
        
        # 3. Teardrop ends at petal tips
        for i in range(actual_petals):
            angle = 2 * math.pi * i / actual_petals - math.pi/2 + v1 * 0.1
            tip_x = self.cx + petal_length * math.cos(angle)
            tip_y = self.cy + petal_length * math.sin(angle)
            
            elements.append({
                'type': 'path',
                'path': self._teardrop_path(tip_x, tip_y, self._rand(12, 0.2) * s, self._rand(18, 0.2) * s, angle + math.pi/2),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        # 4. Decorative dots with varied placement styles
        if dot_style == 0:
            # Dots along petals
            dots_per_petal = self._rand_int(3, 6)
            for i in range(actual_petals):
                angle = 2 * math.pi * i / actual_petals - math.pi/2 + v1 * 0.1
                for j in range(1, dots_per_petal + 1):
                    t = j / (dots_per_petal + 1)
                    dot_r = self.size * 0.08 + t * (petal_length - self.size * 0.08)
                    dx = self.cx + dot_r * math.cos(angle)
                    dy = self.cy + dot_r * math.sin(angle)
                    dot_size = self._rand(3, 0.25) * s * (1.2 - t * 0.4)
                    elements.append(dict(self._dot(dx, dy, dot_size), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
            order += 1
        elif dot_style == 1:
            # Dots in concentric rings
            for ring in range(3):
                ring_r = self.size * (0.15 + ring * 0.1)
                ring_dots = actual_petals * (ring + 1)
                for i in range(ring_dots):
                    angle = 2 * math.pi * i / ring_dots + ring * 0.1
                    dx = self.cx + ring_r * math.cos(angle)
                    dy = self.cy + ring_r * math.sin(angle)
                    elements.append(dict(self._dot(dx, dy, self._rand(3, 0.3) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
            order += 1
        else:
            # Dots at curve intersections
            for i in range(actual_petals * 2):
                angle = 2 * math.pi * i / (actual_petals * 2)
                r = self.size * self._rand(0.25, 0.15)
                dx = self.cx + r * math.cos(angle)
                dy = self.cy + r * math.sin(angle)
                elements.append(dict(self._dot(dx, dy, self._rand(4, 0.25) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
            order += 1
        
        metrics['formulas'].append(f'Dot style {dot_style + 1}: varied placement pattern')
        
        # 5. Cardinal direction decorations (varied positions)
        cardinal_offset = v2 * math.pi / 8
        for i in range(4):
            angle = i * math.pi/2 - math.pi/2 + cardinal_offset
            outer_r = self.size * self._rand(0.42, 0.08)
            dx = self.cx + outer_r * math.cos(angle)
            dy = self.cy + outer_r * math.sin(angle)
            
            # Varied decoration at cardinal points
            if v1 > 0.5:
                # Dot cluster
                for j in range(3):
                    ddx = dx + (j - 1) * self._rand(12, 0.15) * s * math.cos(angle + math.pi/2)
                    ddy = dy + (j - 1) * self._rand(12, 0.15) * s * math.sin(angle + math.pi/2)
                    elements.append(dict(self._dot(ddx, ddy, self._rand(5 - j, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
            else:
                # Small floral
                order = self._add_floral_decoration(elements, dx, dy, 15 * s, 4, order)
        order += 1
        
        # 6. Center with variation
        center_r = self.size * self._rand(0.06, 0.2)
        elements.append({
            'type': 'path',
            'path': self._circle_path(self.cx, self.cy, center_r),
            'stroke': '#ffffff',
            'strokeWidth': 2 * s,
            'fill': 'none',
            'order': order
        })
        
        # Center dots
        center_dots = self._rand_int(4, 7)
        for i in range(center_dots):
            angle = 2 * math.pi * i / center_dots
            cdx = self.cx + center_r * 0.5 * math.cos(angle)
            cdy = self.cy + center_r * 0.5 * math.sin(angle)
            elements.append(dict(self._dot(cdx, cdy, 3 * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        
        elements.append(dict(self._dot(self.cx, self.cy, self._rand(5, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        order += 1
        
        metrics['total_elements'] = len(elements)
        
        return {
            'elements': elements,
            'metrics': metrics,
            'background': '#4a4a4a' if v1 < 0.33 else ('#2a3a4a' if v1 < 0.66 else '#3a2a4a')
        }
    
    def generate_star_geometric(self, params: Dict) -> Dict:
        """
        Generate Geometric Star Pattern with HIGH VARIATION.
        Nested geometric shapes with flower center and shell decorations.
        """
        petals = params.get('petals', 8)
        layers = params.get('layers', 3)
        
        # High randomization
        v1, v2, v3 = random.random(), random.random(), random.random()
        geo_style = self._rand_int(0, 2)
        shell_style = self._rand_int(0, 2)
        
        elements = []
        s = self.scale
        order = 0
        
        actual_points = 8 + self._rand_int(-2, 2)
        
        metrics = {
            'style': 'Star Geometric (நட்சத்திர கோலம்)',
            'style_english': 'Geometric Star',
            'symmetry_type': f'Dihedral D{actual_points}',
            'total_elements': 0,
            'variation_seed': f'{v1:.3f}',
            'mathematical_analysis': {
                'curves_used': ['Line', 'Arc', 'Cubic Bézier'],
                'symmetry_axes': actual_points,
                'rotational_order': actual_points
            },
            'formulas': []
        }
        
        # 1. Outer shell decorations with style variation
        shell_r = self.size * self._rand(0.42, 0.05)
        shell_count = actual_points
        fan_lines = self._rand_int(7, 13)
        
        for i in range(shell_count):
            angle = 2 * math.pi * i / shell_count + v1 * 0.1
            sx = self.cx + shell_r * math.cos(angle)
            sy = self.cy + shell_r * math.sin(angle)
            
            fan_length = self._rand(30, 0.2) * s
            fan_spread = math.pi * self._rand(0.5, 0.15)
            
            if shell_style == 0:
                # Classic fan lines with arc
                for j in range(fan_lines):
                    line_angle = angle + math.pi + fan_spread * (j / (fan_lines - 1) - 0.5)
                    ex = sx + fan_length * math.cos(line_angle)
                    ey = sy + fan_length * math.sin(line_angle)
                    elements.append({
                        'type': 'path',
                        'path': f"M {sx:.2f} {sy:.2f} L {ex:.2f} {ey:.2f}",
                        'stroke': '#ffffff',
                        'strokeWidth': 1 * s,
                        'fill': 'none',
                        'order': order
                    })
                
                elements.append({
                    'type': 'path',
                    'path': f"M {sx + fan_length * math.cos(angle + math.pi - fan_spread/2):.2f} {sy + fan_length * math.sin(angle + math.pi - fan_spread/2):.2f} A {fan_length:.2f} {fan_length:.2f} 0 0 1 {sx + fan_length * math.cos(angle + math.pi + fan_spread/2):.2f} {sy + fan_length * math.sin(angle + math.pi + fan_spread/2):.2f}",
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            elif shell_style == 1:
                # Teardrop shells
                elements.append({
                    'type': 'path',
                    'path': self._teardrop_path(sx, sy, fan_length * 0.5, fan_length, angle + math.pi),
                    'stroke': '#ffffff',
                    'strokeWidth': 2 * s,
                    'fill': 'none',
                    'order': order
                })
                elements.append({
                    'type': 'path',
                    'path': self._teardrop_path(sx, sy, fan_length * 0.3, fan_length * 0.7, angle + math.pi),
                    'stroke': '#ffffff',
                    'strokeWidth': 1 * s,
                    'fill': 'none',
                    'order': order
                })
            else:
                # Spiral shells
                spiral = self._spiral_path(sx, sy, 5 * s, fan_length, 1.5, angle + math.pi)
                elements.append({
                    'type': 'path',
                    'path': spiral,
                    'stroke': '#ffffff',
                    'strokeWidth': 1.5 * s,
                    'fill': 'none',
                    'order': order
                })
            
            # Base arc
            base_r = self._rand(12, 0.2) * s
            elements.append({
                'type': 'path',
                'path': f"M {sx - base_r * math.cos(angle + math.pi/2):.2f} {sy - base_r * math.sin(angle + math.pi/2):.2f} A {base_r:.2f} {base_r:.2f} 0 0 0 {sx + base_r * math.cos(angle + math.pi/2):.2f} {sy + base_r * math.sin(angle + math.pi/2):.2f}",
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        metrics['formulas'].append(f'Shell style {shell_style + 1}: {shell_count} × {fan_lines} elements')
        
        # 2. Nested geometric shapes with style variation
        if geo_style == 0:
            # Nested rotated squares
            square_radii = [self.size * (0.32 - i * 0.08) for i in range(layers)]
            for idx, r in enumerate(square_radii):
                rotation = math.pi/4 if idx % 2 else 0
                elements.append({
                    'type': 'path',
                    'path': self._polygon_path(self.cx, self.cy, r * self._rand(1, 0.05), 4, rotation + v2 * 0.1),
                    'stroke': '#ffffff',
                    'strokeWidth': (2.5 - idx * 0.5) * s,
                    'fill': 'none',
                    'order': order
                })
            metrics['formulas'].append('Nested squares: alternating rotation θ = 0°, 45°')
        elif geo_style == 1:
            # Nested polygons (hex/oct)
            for idx in range(layers):
                r = self.size * (0.32 - idx * 0.08)
                sides = actual_points if idx % 2 == 0 else 6
                rotation = v2 * 0.2 if idx % 2 else 0
                elements.append({
                    'type': 'path',
                    'path': self._polygon_path(self.cx, self.cy, r, sides, rotation),
                    'stroke': '#ffffff',
                    'strokeWidth': (2.5 - idx * 0.5) * s,
                    'fill': 'none',
                    'order': order
                })
            metrics['formulas'].append(f'Nested polygons: {actual_points}-gon and hexagon alternating')
        else:
            # Circles with star
            for idx in range(layers):
                r = self.size * (0.32 - idx * 0.07)
                elements.append({
                    'type': 'path',
                    'path': self._circle_path(self.cx, self.cy, r),
                    'stroke': '#ffffff',
                    'strokeWidth': (2 - idx * 0.4) * s,
                    'fill': 'none',
                    'order': order
                })
            metrics['formulas'].append('Concentric circles with star overlay')
        order += 1
        
        # 3. Star pattern
        star_r = self.size * self._rand(0.28, 0.08)
        star_points = actual_points
        star_inner_ratio = self._rand(0.5, 0.15)
        
        star_path = ""
        for i in range(star_points):
            angle = 2 * math.pi * i / star_points - math.pi/2 + v3 * 0.1
            inner_angle = angle + math.pi / star_points
            
            outer_x = self.cx + star_r * math.cos(angle)
            outer_y = self.cy + star_r * math.sin(angle)
            inner_x = self.cx + star_r * star_inner_ratio * math.cos(inner_angle)
            inner_y = self.cy + star_r * star_inner_ratio * math.sin(inner_angle)
            
            if i == 0:
                star_path = f"M {outer_x:.2f} {outer_y:.2f}"
            else:
                star_path += f" L {outer_x:.2f} {outer_y:.2f}"
            star_path += f" L {inner_x:.2f} {inner_y:.2f}"
        
        star_path += " Z"
        elements.append({
            'type': 'path',
            'path': star_path,
            'stroke': '#ffffff',
            'strokeWidth': 1.5 * s,
            'fill': 'none',
            'order': order
        })
        order += 1
        
        # 4. Center flower with variation
        flower_r = self.size * self._rand(0.1, 0.15)
        flower_petals = self._rand_int(6, 10)
        for i in range(flower_petals):
            angle = 2 * math.pi * i / flower_petals + v1 * 0.15
            px = self.cx + flower_r * 0.5 * math.cos(angle)
            py = self.cy + flower_r * 0.5 * math.sin(angle)
            
            elements.append({
                'type': 'path',
                'path': self._lotus_petal_path(px, py, self._rand(12, 0.2) * s, self._rand(20, 0.2) * s, angle),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        order += 1
        
        # 5. Center circles and dots
        for r in [self.size * self._rand(0.05, 0.15), self.size * self._rand(0.025, 0.15)]:
            elements.append({
                'type': 'path',
                'path': self._circle_path(self.cx, self.cy, r),
                'stroke': '#ffffff',
                'strokeWidth': 1.5 * s,
                'fill': 'none',
                'order': order
            })
        
        # Center dots ring
        dot_r = self.size * self._rand(0.035, 0.15)
        for i in range(actual_points):
            angle = 2 * math.pi * i / actual_points + v2 * 0.1
            dx = self.cx + dot_r * math.cos(angle)
            dy = self.cy + dot_r * math.sin(angle)
            elements.append(dict(self._dot(dx, dy, self._rand(3, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        
        elements.append(dict(self._dot(self.cx, self.cy, self._rand(4, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        order += 1
        
        # 6. Additional decorations between shells (random)
        if v3 > 0.5:
            for i in range(shell_count):
                angle = 2 * math.pi * (i + 0.5) / shell_count
                dx = self.cx + shell_r * 0.85 * math.cos(angle)
                dy = self.cy + shell_r * 0.85 * math.sin(angle)
                elements.append(dict(self._dot(dx, dy, self._rand(5, 0.2) * s), stroke='#ffffff', strokeWidth=1*s, fill='#ffffff', order=order))
        
        metrics['total_elements'] = len(elements)
        
        return {
            'elements': elements,
            'metrics': metrics,
            'background': '#2d2d2d' if v1 < 0.33 else ('#1f2d2d' if v1 < 0.66 else '#2d1f2d')
        }


def generate_kolam(style: str, params: Dict, size: int = 500) -> Dict:
    """Main function to generate kolam patterns."""
    generator = JothiKolamGenerator(size)
    
    # No seeding - always unique patterns
    
    style_map = {
        'diya': generator.generate_diya,
        'lotus': generator.generate_lotus_mandala,
        'diamond': generator.generate_diamond_lotus,
        'floral': generator.generate_floral_swirl,
        'star': generator.generate_star_geometric
    }
    
    generator_func = style_map.get(style, generator.generate_lotus_mandala)
    result = generator_func(params)
    
    return result
