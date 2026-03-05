"""
Muggu/Kolam Patterns - Mathematical Art Generator
Simplified version with selected patterns:
- Advanced Curves: Epicycloid, Hypocycloid, Maurer Rose, Butterfly
- Geometric: Lotus Mandala, Rangoli Star
"""

import numpy as np
import matplotlib.pyplot as plt
from typing import List, Tuple
import warnings
warnings.filterwarnings('ignore')


class AdvancedCurves:
    """
    Mathematical curve generators for kolam patterns.
    """
    
    @staticmethod
    def epicycloid(R: float, r: float, num_points: int = 1000,
                   center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate epicycloid curve.
        x = (R + r)·cos(t) - r·cos((R+r)t/r)
        y = (R + r)·sin(t) - r·sin((R+r)t/r)
        
        Created by rolling a circle outside another circle.
        """
        from math import gcd
        g = gcd(int(R * 100), int(r * 100))
        rotations = int(r * 100 / g)
        
        t = np.linspace(0, 2 * np.pi * rotations, num_points)
        x = (R + r) * np.cos(t) - r * np.cos((R + r) * t / r) + center[0]
        y = (R + r) * np.sin(t) - r * np.sin((R + r) * t / r) + center[1]
        return np.column_stack([x, y])
    
    @staticmethod
    def hypocycloid(R: float, r: float, num_points: int = 1000,
                    center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate hypocycloid curve.
        x = (R - r)·cos(t) + r·cos((R-r)t/r)
        y = (R - r)·sin(t) - r·sin((R-r)t/r)
        
        Created by rolling a circle inside another circle.
        Special cases: R/r = 3 → deltoid, R/r = 4 → astroid
        """
        from math import gcd
        g = gcd(int(R * 100), int(r * 100))
        rotations = int(r * 100 / g)
        
        t = np.linspace(0, 2 * np.pi * rotations, num_points)
        x = (R - r) * np.cos(t) + r * np.cos((R - r) * t / r) + center[0]
        y = (R - r) * np.sin(t) - r * np.sin((R - r) * t / r) + center[1]
        return np.column_stack([x, y])
    
    @staticmethod
    def maurer_rose(n: int = 6, d: int = 71, radius: float = 2.0,
                    num_points: int = 360,
                    center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate Maurer rose pattern.
        Connect points at angles k·d degrees on a rose curve.
        
        Creates stunning geometric patterns.
        """
        points = []
        for k in range(num_points + 1):
            theta = np.radians(k * d)
            r = radius * np.sin(n * theta)
            x = r * np.cos(theta) + center[0]
            y = r * np.sin(theta) + center[1]
            points.append([x, y])
        return np.array(points)
    
    @staticmethod
    def butterfly_curve(scale: float = 1.0, num_points: int = 2000,
                        center: Tuple[float, float] = (0, 0)) -> np.ndarray:
        """
        Generate butterfly curve.
        x = sin(t)·(e^cos(t) - 2·cos(4t) - sin⁵(t/12))
        y = cos(t)·(e^cos(t) - 2·cos(4t) - sin⁵(t/12))
        """
        t = np.linspace(0, 12 * np.pi, num_points)
        factor = np.exp(np.cos(t)) - 2 * np.cos(4 * t) - np.sin(t / 12)**5
        x = scale * np.sin(t) * factor + center[0]
        y = scale * np.cos(t) * factor + center[1]
        return np.column_stack([x, y])


class GeometricKolam:
    """
    Geometric pattern generators for kolam.
    """
    
    @staticmethod
    def lotus_mandala(petals: int = 8, layers: int = 3,
                      radius: float = 3.0,
                      center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate layered lotus mandala pattern.
        """
        curves = []
        
        for layer in range(layers):
            layer_radius = radius * (layer + 1) / layers
            rotation_offset = np.pi / petals if layer % 2 == 1 else 0
            
            for p in range(petals):
                angle = 2 * np.pi * p / petals + rotation_offset
                
                # Petal shape using parametric curve
                t = np.linspace(0, 1, 50)
                
                # Petal width varies with position
                width = layer_radius * 0.3
                length = layer_radius * 0.4
                
                # Create petal outline
                left_x = (layer_radius - length + length * t) * np.cos(angle) - width * t * (1 - t) * np.sin(angle)
                left_y = (layer_radius - length + length * t) * np.sin(angle) + width * t * (1 - t) * np.cos(angle)
                
                right_x = (layer_radius - length + length * t) * np.cos(angle) + width * t * (1 - t) * np.sin(angle)
                right_y = (layer_radius - length + length * t) * np.sin(angle) - width * t * (1 - t) * np.cos(angle)
                
                petal = np.vstack([
                    np.column_stack([left_x, left_y]),
                    np.column_stack([right_x[::-1], right_y[::-1]])
                ])
                petal = petal + np.array(center)
                curves.append(petal)
        
        # Central circle
        theta = np.linspace(0, 2 * np.pi, 100)
        cx = radius * 0.15 * np.cos(theta) + center[0]
        cy = radius * 0.15 * np.sin(theta) + center[1]
        curves.append(np.column_stack([cx, cy]))
        
        return curves
    
    @staticmethod
    def rangoli_star(n_points: int = 8, layers: int = 4,
                     radius: float = 3.0,
                     center: Tuple[float, float] = (0, 0)) -> List[np.ndarray]:
        """
        Generate rangoli star pattern with multiple layers.
        """
        curves = []
        
        for layer in range(1, layers + 1):
            r_outer = radius * layer / layers
            r_inner = r_outer * 0.5
            
            points = []
            for i in range(n_points * 2):
                angle = np.pi * i / n_points - np.pi / 2
                r = r_outer if i % 2 == 0 else r_inner
                x = r * np.cos(angle) + center[0]
                y = r * np.sin(angle) + center[1]
                points.append([x, y])
            points.append(points[0])  # Close
            
            curves.append(np.array(points))
        
        return curves


# Main execution for standalone testing
if __name__ == "__main__":
    print("""
    ╔══════════════════════════════════════════════════════════════════╗
    ║              MUGGU/KOLAM PATTERN GENERATOR                       ║
    ║                                                                  ║
    ║  Available Patterns:                                             ║
    ║  • Epicycloid: Circle rolling outside another circle             ║
    ║  • Hypocycloid: Circle rolling inside another circle             ║
    ║  • Maurer Rose: Geometric rose patterns                          ║
    ║  • Butterfly Curve: Beautiful parametric curve                   ║
    ║  • Lotus Mandala: Layered petal design                           ║
    ║  • Rangoli Star: Traditional star patterns                       ║
    ╚══════════════════════════════════════════════════════════════════╝
    """)
    
    # Test each pattern
    fig, axes = plt.subplots(2, 3, figsize=(15, 10))
    fig.patch.set_facecolor('#0a0a1a')
    
    patterns = [
        ("Epicycloid (4:1)", [AdvancedCurves.epicycloid(4, 1)]),
        ("Hypocycloid (5:1)", [AdvancedCurves.hypocycloid(5, 1)]),
        ("Maurer Rose", [AdvancedCurves.maurer_rose(6, 71, 2.5)]),
        ("Butterfly", [AdvancedCurves.butterfly_curve(1.5)]),
        ("Lotus Mandala", GeometricKolam.lotus_mandala(8, 3, 3)),
        ("Rangoli Star", GeometricKolam.rangoli_star(8, 4, 3))
    ]
    
    colors = ['#FF6B6B', '#FFD700', '#4ECDC4', '#FF00FF', '#00FFFF', '#76FF03']
    
    for ax, (title, curves) in zip(axes.flat, patterns):
        ax.set_facecolor('#0a0a1a')
        for i, curve in enumerate(curves):
            ax.plot(curve[:, 0], curve[:, 1], color=colors[i % len(colors)], linewidth=1.5)
        ax.set_aspect('equal')
        ax.axis('off')
        ax.set_title(title, color='white', fontsize=12)
    
    plt.tight_layout()
    plt.savefig('kolam_patterns_preview.png', dpi=150, facecolor='#0a0a1a')
    plt.show()
    
    print("\n✨ Pattern preview saved as 'kolam_patterns_preview.png' ✨")
