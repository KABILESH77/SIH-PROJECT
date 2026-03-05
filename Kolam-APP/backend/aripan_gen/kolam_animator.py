"""
kolam_animator.py

Flask app with turtle-style animated Aripan/Kolam formation.
Features:
- Real-time parameter controls (n_petals, style, animation speed)
- Continuous turtle-style drawing with visible pen movement
- Smooth line-by-line construction like watching an artist draw
"""

from flask import Flask, render_template, jsonify, request
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend for server
import matplotlib.pyplot as plt
import numpy as np
import math
from matplotlib.patches import Circle, PathPatch, Arc
from matplotlib.path import Path
import io
import base64
from collections import deque

app = Flask(__name__)


class DrawingCommand:
    """Represents a single atomic drawing operation."""
    def __init__(self, cmd_type, **kwargs):
        self.type = cmd_type  # 'line', 'circle', 'arc', 'dot', 'bezier'
        self.params = kwargs
        
    def draw(self, ax, progress=1.0):
        """Draw this command with given progress (0.0 to 1.0)."""
        if self.type == 'dot':
            x, y = self.params['pos']
            size = self.params.get('size', 4) * progress
            color = self.params.get('color', '#dc2626')
            alpha = min(1.0, progress * 1.5)
            ax.plot(x, y, 'o', color=color, markersize=size, 
                   zorder=self.params.get('zorder', 15), alpha=alpha)
                   
        elif self.type == 'line':
            p1, p2 = self.params['start'], self.params['end']
            # Interpolate line drawing
            current_x = p1[0] + (p2[0] - p1[0]) * progress
            current_y = p1[1] + (p2[1] - p1[1]) * progress
            ax.plot([p1[0], current_x], [p1[1], current_y], 
                   color=self.params.get('color', '#1e293b'),
                   linewidth=self.params.get('linewidth', 1.5),
                   zorder=self.params.get('zorder', 8),
                   alpha=self.params.get('alpha', 1.0),
                   solid_capstyle='round')
                   
        elif self.type == 'circle':
            center = self.params['center']
            radius = self.params['radius'] * progress
            color = self.params.get('color', '#1e293b')
            fill = self.params.get('fill', False)
            alpha = min(1.0, progress * 1.5)
            
            if fill:
                ax.add_patch(Circle(center, radius, color=color,
                                   zorder=self.params.get('zorder', 10),
                                   alpha=alpha))
            else:
                ax.add_patch(Circle(center, radius, fill=False,
                                   edgecolor=color,
                                   linewidth=self.params.get('linewidth', 1.5),
                                   zorder=self.params.get('zorder', 10),
                                   alpha=alpha))
                                   
        elif self.type == 'bezier':
            verts = self.params['vertices']
            codes = self.params['codes']
            
            # For bezier, we interpolate along the path
            if progress < 1.0:
                # Approximate by showing partial path
                num_verts = len([c for c in codes if c != Path.CLOSEPOLY])
                visible_verts = max(2, int(num_verts * progress))
                partial_verts = verts[:visible_verts]
                partial_codes = codes[:visible_verts]
                
                path = Path(partial_verts, partial_codes)
            else:
                path = Path(verts, codes)
                
            patch = PathPatch(path, fill=False,
                            edgecolor=self.params.get('color', '#1e293b'),
                            linewidth=self.params.get('linewidth', 2.0),
                            zorder=self.params.get('zorder', 9),
                            alpha=self.params.get('alpha', 1.0))
            ax.add_patch(patch)

app = Flask(__name__)


class AnimatedAripanKolam:
    """Aripan/Kolam generator with turtle-style drawing animation."""
    
    def __init__(self, n_petals=8, style='classic'):
        self.n = max(4, min(16, int(n_petals)))
        self.style = style
        
        # Core radii
        self.R_outer = 1.0
        self.R_petal_tip = 0.92
        self.R_petal_base = 0.45
        self.R_star = 0.65
        self.R_center = 0.18
        
        # Precompute angles
        self.angles = [2 * math.pi * i / self.n - math.pi/2 for i in range(self.n)]
        
        # Drawing command queue (generated once)
        self.commands = []
        self._generate_drawing_commands()
        
    def _polar_to_xy(self, r, theta):
        return (r * math.cos(theta), r * math.sin(theta))
    
    def _get_star_skip(self):
        if self.n <= 4:
            return 1
        elif self.n == 5:
            return 2
        elif self.n == 6:
            return 2
        elif self.n <= 10:
            return 2
        else:
            return 3
    
    def _generate_drawing_commands(self):
        """Generate all drawing commands in order (like turtle pen movements)."""
        self.commands = []
        
        # Phase 1: Draw dots
        self._add_dot_commands()
        
        # Phase 2: Draw radial lines
        self._add_radial_line_commands()
        
        # Phase 3: Draw center circles
        self._add_center_circle_commands()
        
        # Phase 4: Draw star polygon
        self._add_star_polygon_commands()
        
        # Phase 5: Draw inner star
        self._add_inner_star_commands()
        
        # Phase 6: Draw petals
        self._add_petal_commands()
        
        # Phase 7: Draw decorations
        self._add_decoration_commands()
        
        # Phase 8: Draw outer border
        self._add_outer_border_commands()
    
    def _add_dot_commands(self):
        """Add dot drawing commands."""
        dot_radii = [0, self.R_petal_base * 0.5, self.R_petal_base, self.R_star, self.R_petal_tip]
        
        # Center dot
        self.commands.append(DrawingCommand('dot', pos=(0, 0), size=8, 
                                           color='#1e293b', zorder=20))
        
        # Dots at each radius
        for r in dot_radii[1:]:
            for theta in self.angles:
                x, y = self._polar_to_xy(r, theta)
                self.commands.append(DrawingCommand('dot', pos=(x, y), size=4,
                                                   color='#dc2626', zorder=15))
        
        # Half-angle dots
        half_angles = [theta + math.pi/self.n for theta in self.angles]
        for theta in half_angles:
            x, y = self._polar_to_xy(self.R_petal_base * 0.7, theta)
            self.commands.append(DrawingCommand('dot', pos=(x, y), size=3,
                                               color='#dc2626', zorder=15))
    
    def _add_radial_line_commands(self):
        """Add radial line commands."""
        for theta in self.angles:
            x_end, y_end = self._polar_to_xy(self.R_petal_tip, theta)
            self.commands.append(DrawingCommand('line', start=(0, 0), end=(x_end, y_end),
                                               color='#94a3b8', linewidth=0.5,
                                               zorder=2, alpha=0.4))
    
    def _add_center_circle_commands(self):
        """Add center circle commands."""
        n_circles = 3
        radii = [self.R_center * (i+1) / n_circles for i in range(n_circles)]
        radii.append(self.R_petal_base)
        
        for r in radii:
            self.commands.append(DrawingCommand('circle', center=(0, 0), radius=r,
                                               fill=False, linewidth=1.5, zorder=10))
        
        # Filled center
        self.commands.append(DrawingCommand('circle', center=(0, 0), 
                                           radius=self.R_center * 0.4,
                                           fill=True, color='#1e293b', zorder=12))
    
    def _add_star_polygon_commands(self):
        """Add star polygon line commands."""
        k = self._get_star_skip()
        r = self.R_star
        
        vertices = []
        idx = 0
        visited = set()
        
        while len(visited) < self.n:
            if idx not in visited:
                visited.add(idx)
                theta = self.angles[idx]
                vertices.append(self._polar_to_xy(r, theta))
            idx = (idx + k) % self.n
            if idx == 0 and len(visited) > 0:
                break
        
        if len(vertices) < self.n:
            vertices = [self._polar_to_xy(r, theta) for theta in self.angles]
        
        # Add line commands for each segment
        for i in range(len(vertices)):
            p1 = vertices[i]
            p2 = vertices[(i + 1) % len(vertices)]
            self.commands.append(DrawingCommand('line', start=p1, end=p2,
                                               color='#1e293b', linewidth=1.8,
                                               zorder=8))
    
    def _add_inner_star_commands(self):
        """Add inner star commands."""
        if self.style not in ['lotus', 'classic'] or self.n < 6:
            return
        
        r = self.R_petal_base * 0.6
        vertices = []
        for i in range(self.n):
            theta = self.angles[i]
            rad = r if i % 2 == 0 else r * 0.5
            vertices.append(self._polar_to_xy(rad, theta))
        
        # Add line segments
        for i in range(len(vertices)):
            p1 = vertices[i]
            p2 = vertices[(i + 1) % len(vertices)]
            self.commands.append(DrawingCommand('line', start=p1, end=p2,
                                               color='#1e293b', linewidth=1.2,
                                               zorder=7))
    
    def _add_petal_commands(self):
        """Add petal bezier curve commands."""
        petal_width = math.pi / self.n * 0.7
        
        for theta in self.angles:
            base_l = self._polar_to_xy(self.R_petal_base, theta - petal_width)
            base_r = self._polar_to_xy(self.R_petal_base, theta + petal_width)
            tip = self._polar_to_xy(self.R_petal_tip, theta)
            
            ctrl_l1 = self._polar_to_xy(self.R_petal_base + (self.R_petal_tip - self.R_petal_base) * 0.5,
                                        theta - petal_width * 0.6)
            ctrl_l2 = self._polar_to_xy(self.R_petal_tip * 0.95, theta - petal_width * 0.15)
            ctrl_r1 = self._polar_to_xy(self.R_petal_tip * 0.95, theta + petal_width * 0.15)
            ctrl_r2 = self._polar_to_xy(self.R_petal_base + (self.R_petal_tip - self.R_petal_base) * 0.5,
                                        theta + petal_width * 0.6)
            
            verts = [base_l, ctrl_l1, ctrl_l2, tip, ctrl_r1, ctrl_r2, base_r]
            codes = [Path.MOVETO, Path.CURVE4, Path.CURVE4, Path.CURVE4,
                     Path.CURVE4, Path.CURVE4, Path.CURVE4]
            
            # Arc back
            arc_angles = np.linspace(theta + petal_width, theta - petal_width, 12)
            for a in arc_angles:
                verts.append(self._polar_to_xy(self.R_petal_base, a))
                codes.append(Path.LINETO)
            
            verts.append(base_l)
            codes.append(Path.CLOSEPOLY)
            
            self.commands.append(DrawingCommand('bezier', vertices=verts, codes=codes,
                                               color='#1e293b', linewidth=2.0,
                                               zorder=9))
    
    def _add_decoration_commands(self):
        """Add petal tip decoration commands."""
        for theta in self.angles:
            x, y = self._polar_to_xy(self.R_petal_tip, theta)
            # Outer ring
            self.commands.append(DrawingCommand('circle', center=(x, y), radius=0.06,
                                               fill=False, linewidth=1.5, zorder=11))
            # Inner dot
            self.commands.append(DrawingCommand('circle', center=(x, y), radius=0.025,
                                               fill=True, color='#dc2626', zorder=12))
    
    def _add_outer_border_commands(self):
        """Add outer border command."""
        self.commands.append(DrawingCommand('circle', center=(0, 0), radius=self.R_outer,
                                           fill=False, linewidth=2.5, zorder=10))
    
    def generate_frame(self, step=0, total_steps=100):
        """Generate a single frame showing progress through drawing commands."""
        fig, ax = plt.subplots(figsize=(8, 8), facecolor='#fef6e4')
        ax.set_facecolor('#fef6e4')
        ax.set_aspect('equal')
        
        # Calculate which command we're on
        total_commands = len(self.commands)
        if total_commands == 0:
            return self._fig_to_base64(fig, ax)
        
        progress = step / total_steps
        exact_command_idx = progress * total_commands
        current_command_idx = int(exact_command_idx)
        partial_progress = exact_command_idx - current_command_idx
        
        # Draw all completed commands
        for i in range(min(current_command_idx, total_commands)):
            self.commands[i].draw(ax, progress=1.0)
        
        # Draw current command partially (turtle effect!)
        if current_command_idx < total_commands:
            self.commands[current_command_idx].draw(ax, progress=partial_progress)
        
        return self._fig_to_base64(fig, ax)
    
    def _fig_to_base64(self, fig, ax):
        """Convert figure to base64 image."""
        margin = 0.15
        ax.set_xlim(-self.R_outer - margin, self.R_outer + margin)
        ax.set_ylim(-self.R_outer - margin, self.R_outer + margin)
        ax.axis('off')
        plt.tight_layout()
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=100, facecolor='#fef6e4',
                   bbox_inches='tight', pad_inches=0.05)
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        plt.close(fig)
        
        return img_base64



@app.route('/')
def index():
    return render_template('kolam_svg_animator.html')


@app.route('/legacy')
def legacy_index():
    return render_template('kolam_animator.html')


@app.route('/api/generate_frame', methods=['POST'])
def generate_frame():
    """API endpoint to generate a single animation frame."""
    data = request.json
    n_petals = int(data.get('n_petals', 8))
    style = data.get('style', 'classic')
    step = int(data.get('step', 0))
    total_steps = int(data.get('total_steps', 100))
    
    kolam = AnimatedAripanKolam(n_petals=n_petals, style=style)
    img_data = kolam.generate_frame(step=step, total_steps=total_steps)
    
    return jsonify({
        'image': img_data,
        'step': step,
        'total_steps': total_steps
    })


@app.route('/api/presets')
def get_presets():
    """Return available presets."""
    return jsonify({
        'presets': {
            'aripan_4': {'n_petals': 4, 'style': 'simple', 'name': 'Four-Petal (Square)'},
            'aripan_6': {'n_petals': 6, 'style': 'classic', 'name': 'Six-Petal (Hexagonal)'},
            'aripan_8': {'n_petals': 8, 'style': 'lotus', 'name': 'Eight-Petal Lotus'},
            'aripan_12': {'n_petals': 12, 'style': 'classic', 'name': 'Twelve-Petal (Elaborate)'},
            'lotus_8': {'n_petals': 8, 'style': 'lotus', 'name': 'Classic Lotus'},
            'star_6': {'n_petals': 6, 'style': 'star', 'name': 'Star of David'},
        }
    })


if __name__ == '__main__':
    print("Starting Kolam Animator on http://127.0.0.1:5000")
    print("Open your browser and navigate to the URL above")
    app.run(debug=True, host='127.0.0.1', port=5000)
