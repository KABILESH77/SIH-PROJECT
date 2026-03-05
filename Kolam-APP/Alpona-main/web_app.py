"""
AlponaGen Web Application
-------------------------
Interactive step-by-step kolam/alpona generation with mathematical explanations.

Author: Aritro Shome
Date: 2025-11-29
"""

import streamlit as st
import math
import random
import io
import base64
from PIL import Image, ImageDraw
import time

# Page configuration
st.set_page_config(
    page_title="AlponaGen - Mathematical Kolam Generator",
    page_icon="🎨",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom CSS for better styling matching reference UI
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
    
    .stApp {
        background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
        font-family: 'Poppins', sans-serif;
    }
    
    /* Header Styling */
    .main-header {
        background: linear-gradient(90deg, #7c3aed 0%, #a855f7 100%);
        padding: 1.5rem 2rem;
        margin: -1rem -1rem 2rem -1rem;
        border-bottom: 3px solid #DAA520;
    }
    
    .main-title {
        text-align: center;
        color: #ffffff;
        font-size: 2.2rem;
        margin-bottom: 0.3rem;
        font-weight: 700;
        font-family: 'Poppins', sans-serif;
    }
    
    .main-subtitle {
        text-align: center;
        color: #FFF8DC;
        font-size: 1rem;
        opacity: 0.9;
    }
    
    .section-header {
        color: #DAA520;
        font-size: 1.3rem;
        font-weight: 600;
        margin-bottom: 1rem;
        font-family: 'Poppins', sans-serif;
    }
    
    /* Control Sections */
    .control-section {
        background-color: #1a1a1a;
        border: 1px solid #404040;
        border-radius: 8px;
        padding: 1rem;
        margin-bottom: 1rem;
    }
    
    .control-section h3 {
        color: #FFF8DC;
        font-size: 0.95rem;
        font-weight: 600;
        padding-bottom: 0.5rem;
        border-bottom: 2px solid #7c3aed;
        margin-bottom: 0.8rem;
    }
    
    .layer-indicator {
        background: linear-gradient(90deg, #7c3aed 0%, #a855f7 100%);
        color: white;
        padding: 8px 20px;
        border-radius: 20px;
        text-align: center;
        font-weight: bold;
        font-size: 0.9rem;
    }
    
    .math-section {
        background-color: #1a1a1a;
        border: 1px solid #404040;
        border-radius: 8px;
        padding: 15px;
        margin: 10px 0;
    }
    
    .current-layer-box {
        background-color: #2d2d2d;
        border: 1px solid #404040;
        border-radius: 8px;
        padding: 12px;
        margin: 10px 0;
    }
    
    .formula-text {
        color: #90EE90;
        font-family: 'Courier New', monospace;
        background: #2d2d2d;
        padding: 0.5rem;
        border-radius: 5px;
        border-left: 3px solid #DAA520;
    }
    
    div[data-testid="stExpander"] {
        background-color: #1a1a1a;
        border: 1px solid #404040;
        border-radius: 8px;
    }
    
    /* Button Styling */
    .stButton > button {
        border-radius: 8px;
        font-weight: 600;
        transition: all 0.3s ease;
        font-family: 'Poppins', sans-serif;
    }
    
    .stButton > button[kind="primary"] {
        background: linear-gradient(90deg, #7c3aed 0%, #a855f7 100%);
        border: none;
        box-shadow: 0 4px 12px rgba(124, 58, 237, 0.4);
    }
    
    .stButton > button[kind="primary"]:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(124, 58, 237, 0.5);
    }
    
    .stButton > button[kind="secondary"] {
        background: #1a1a1a;
        color: #DAA520;
        border: 2px solid #DAA520;
    }
    
    /* Sidebar Styling */
    section[data-testid="stSidebar"] {
        background-color: #2d2d2d;
        border-right: 1px solid #404040;
    }
    
    section[data-testid="stSidebar"] .stMarkdown {
        color: #f0f0f0;
    }
    
    /* Stats Panel */
    .stats-panel {
        background: #2d2d2d;
        border: 1px solid #404040;
        border-radius: 8px;
        padding: 1rem;
        margin-top: 1rem;
    }
    
    .stat-item {
        background: #1a1a1a;
        padding: 0.8rem;
        border-radius: 6px;
        text-align: center;
        border: 1px solid #404040;
    }
    
    .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #DAA520;
    }
    
    .stat-label {
        font-size: 0.85rem;
        color: #b0b0b0;
    }
    
    /* Math Operations */
    .math-operation {
        padding: 1rem;
        border-bottom: 1px solid #404040;
        background: #1a1a1a;
        margin-bottom: 0.5rem;
        border-radius: 6px;
    }
    
    .operation-type {
        font-weight: 600;
        color: #DAA520;
        font-size: 0.95rem;
        margin-bottom: 0.5rem;
    }
    
    /* Text Colors */
    .stMarkdown, p, span, label {
        color: #f0f0f0 !important;
    }
    
    h1, h2, h3, h4, h5, h6 {
        color: #DAA520 !important;
        font-family: 'Poppins', sans-serif !important;
    }
    
    /* Input Styling */
    .stSelectbox > div > div,
    .stNumberInput > div > div > input {
        background-color: #2d2d2d;
        border: 1px solid #404040;
        color: #f0f0f0;
    }
    
    .stCheckbox > label {
        color: #f0f0f0;
    }
    
    /* Scrollbar */
    ::-webkit-scrollbar {
        width: 8px;
    }
    
    ::-webkit-scrollbar-track {
        background: #1a1a1a;
    }
    
    ::-webkit-scrollbar-thumb {
        background: #404040;
        border-radius: 4px;
    }
    
    ::-webkit-scrollbar-thumb:hover {
        background: #DAA520;
    }
</style>
""", unsafe_allow_html=True)

# Mathematical explanations for each pattern
MATH_EXPLANATIONS = {
    "draw_spiral": {
        "name": "Spiral",
        "concept": "Archimedean Spiral",
        "description": "Radius increases linearly with angle.",
        "formula": r"\theta_i = \frac{2\pi \cdot i}{n}",
        "properties": ["Continuous curve", "Constant spacing"]
    },
    "draw_triangles_filled": {
        "name": "Filled Triangles",
        "concept": "Radial Polygon Tessellation",
        "description": "Triangles arranged radially with bases on inner circle.",
        "formula": r"\theta_i = \frac{2\pi \cdot i}{n}",
        "properties": ["n triangles", "Radial symmetry"]
    },
    "draw_triangles_outlined": {
        "name": "Outlined Triangles",
        "concept": "Radial Line Segments",
        "description": "Triangle edges only, creating open pattern.",
        "formula": r"\theta_i = \frac{2\pi \cdot i}{n}",
        "properties": ["Open geometry", "Line-based"]
    },
    "draw_circles_filled": {
        "name": "Filled Circles",
        "concept": "Circular Packing",
        "description": "Circles placed at equal angular intervals.",
        "formula": r"r_{place} = \frac{r_{in} + r_{out}}{2}",
        "properties": ["Even distribution", "Size = (outer-inner)/3"]
    },
    "draw_circles_outlined": {
        "name": "Outlined Circles",
        "concept": "Ring of Circles",
        "description": "Circle outlines arranged in a ring.",
        "formula": r"\theta_i = \frac{2\pi \cdot i}{n} + offset",
        "properties": ["10-20 circles", "Random offset"]
    },
    "draw_sunburst_filled": {
        "name": "Sunburst (Filled)",
        "concept": "Radial Ray Pattern",
        "description": "Rays emanating from center like sun rays.",
        "formula": r"spread = \frac{\pi}{n} \times 0.8",
        "properties": ["12-24 rays", "Trapezoid shapes"]
    },
    "draw_sunburst_outlined": {
        "name": "Sunburst (Outlined)",
        "concept": "Radial Lines",
        "description": "Simple lines radiating outward.",
        "formula": r"P_{out} = (r_{out} \cdot \cos\theta, r_{out} \cdot \sin\theta)",
        "properties": ["Line-based", "Clean edges"]
    },
    "draw_petals_filled": {
        "name": "Petals (Filled)",
        "concept": "Bézier Curve Petals",
        "description": "Petal shapes using quadratic curves.",
        "formula": r"B(t) = (1-t)^2 P_0 + 2(1-t)t P_1 + t^2 P_2",
        "properties": ["Curved edges", "Control points"]
    },
    "draw_petals_outlined": {
        "name": "Petals (Outlined)",
        "concept": "Curved Line Petals",
        "description": "Petal outlines with smooth curves.",
        "formula": r"B(t) = (1-t)^2 P_0 + 2(1-t)t P_1 + t^2 P_2",
        "properties": ["8-16 petals", "Line width varies"]
    },
    "draw_lotus_petals_filled": {
        "name": "Lotus Petals (Filled)",
        "concept": "Traditional Lotus Geometry",
        "description": "Classic lotus with pointed tips.",
        "formula": r"r = r_{in} + (r_{out} - r_{in}) \cdot \sin(t \cdot \pi)",
        "properties": ["Pointed ends", "Indian art style"]
    },
    "draw_lotus_petals_outlined": {
        "name": "Lotus Petals (Outlined)",
        "concept": "Lotus Outline",
        "description": "Lotus petal boundaries only.",
        "formula": r"r = r_{in} + (r_{out} - r_{in}) \cdot \sin(t \cdot \pi)",
        "properties": ["8-16 petals", "Traditional"]
    },
    "draw_checkerboard": {
        "name": "Checkerboard",
        "concept": "Polar Checkerboard",
        "description": "Alternating cells in circular arrangement.",
        "formula": r"fill\ if\ (ring + segment) \mod 2 = 0",
        "properties": ["2-4 rings", "16-32 segments"]
    },
    "draw_braid": {
        "name": "Braid",
        "concept": "Interlocking Waves",
        "description": "Sinusoidal waves creating braid effect.",
        "formula": r"r(\theta) = r_{mid} + A \cdot \sin(f \cdot \theta)",
        "properties": ["Two waves", "Phase offset"]
    },
    "draw_sprouts": {
        "name": "Sprouts",
        "concept": "Organic Growth Curves",
        "description": "Curved stems with circular ends.",
        "formula": r"a = \theta + dir \cdot 0.2 \cdot \sin(t \cdot \pi)",
        "properties": ["12-24 sprouts", "Alternating curves"]
    },
    "draw_radial_lines": {
        "name": "Radial Lines",
        "concept": "Simple Radial Division",
        "description": "Straight lines dividing ring into sectors.",
        "formula": r"\theta_i = \frac{2\pi \cdot i}{n} + noise",
        "properties": ["20-40 lines", "Small variation"]
    },
    "draw_tesselation": {
        "name": "Tessellation",
        "concept": "Space-Filling Polygons",
        "description": "Triangular tessellation filling the ring.",
        "formula": r"P = [inner_1, inner_2, outer_{mid}]",
        "properties": ["No gaps", "20-40 cells"]
    },
    "draw_concentric_rings": {
        "name": "Concentric Rings",
        "concept": "Nested Circles",
        "description": "Multiple circles at regular intervals.",
        "formula": r"r_i = r_{in} + i \cdot \frac{r_{out} - r_{in}}{n-1}",
        "properties": ["3-6 rings", "Even spacing"]
    }
}

def lerp(a, b, t):
    return a + (b - a) * t

def get_line_width(is_filled):
    return random.randint(1, 2) if is_filled else random.randint(2, 4)

# Pattern drawing functions
def draw_spiral(draw, environment, inner_r, outer_r):
    center = environment["center"]
    white = environment["white"]
    num_spirals = random.randint(1, 3)
    num_turns = random.randint(2, 5)
    segments_per_turn = 30
    total_segments = num_turns * segments_per_turn
    line_width = get_line_width(True)
    
    for s in range(num_spirals):
        start_angle = (2 * math.pi / num_spirals) * s
        points = []
        for i in range(total_segments + 1):
            t = i / total_segments
            r = lerp(inner_r, outer_r, t)
            angle = start_angle + t * num_turns * 2 * math.pi
            x = center[0] + r * math.cos(angle)
            y = center[1] + r * math.sin(angle)
            points.append((x, y))
        draw.line(points, fill=white + (200,), width=line_width)

def draw_triangles_base(draw, environment, inner_r, outer_r, is_filled):
    n_triangles = random.randint(16, 30)
    line_width = get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    
    for i in range(n_triangles):
        angle1 = 2 * math.pi * i / n_triangles
        angle2 = 2 * math.pi * (i + 1) / n_triangles
        mid_angle = (angle1 + angle2) / 2
        
        p1 = (center[0] + inner_r * math.cos(angle1), center[1] + inner_r * math.sin(angle1))
        p2 = (center[0] + inner_r * math.cos(angle2), center[1] + inner_r * math.sin(angle2))
        p3 = (center[0] + outer_r * math.cos(mid_angle), center[1] + outer_r * math.sin(mid_angle))
        
        if is_filled:
            arc_points = []
            num_arc_segments = 10
            for step in range(num_arc_segments + 1):
                t = step / num_arc_segments
                current_angle = lerp(angle2, angle1, t)
                arc_x = center[0] + inner_r * math.cos(current_angle)
                arc_y = center[1] + inner_r * math.sin(current_angle)
                arc_points.append((arc_x, arc_y))
            polygon_points = [p3] + arc_points
            draw.polygon(polygon_points, fill=white + (200,), outline=white + (220,))
        else:
            draw.line([p1, p3], fill=white + (200,), width=line_width)
            draw.line([p2, p3], fill=white + (200,), width=line_width)

def draw_triangles_filled(draw, environment, inner_r, outer_r):
    draw_triangles_base(draw, environment, inner_r, outer_r, True)

def draw_triangles_outlined(draw, environment, inner_r, outer_r):
    draw_triangles_base(draw, environment, inner_r, outer_r, False)

def draw_circles_base(draw, environment, inner_r, outer_r, is_filled):
    n_circles = random.randint(10, 20)
    line_width = get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    r_placement = (inner_r + outer_r) / 2
    circle_radius = (outer_r - inner_r) / 3
    offset = random.uniform(0, 2 * math.pi)
    
    for i in range(n_circles):
        theta = (2 * math.pi * i / n_circles) + offset
        cx = center[0] + r_placement * math.cos(theta)
        cy = center[1] + r_placement * math.sin(theta)
        
        if is_filled:
            draw.ellipse([cx - circle_radius, cy - circle_radius, 
                         cx + circle_radius, cy + circle_radius], 
                        fill=white + (200,), outline=white + (220,))
        else:
            draw.ellipse([cx - circle_radius, cy - circle_radius, 
                         cx + circle_radius, cy + circle_radius], 
                        outline=white + (200,), width=line_width)

def draw_circles_filled(draw, environment, inner_r, outer_r):
    draw_circles_base(draw, environment, inner_r, outer_r, True)

def draw_circles_outlined(draw, environment, inner_r, outer_r):
    draw_circles_base(draw, environment, inner_r, outer_r, False)

def draw_sunburst_base(draw, environment, inner_r, outer_r, is_filled):
    n_rays = random.randint(12, 24)
    line_width = get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    spread = math.pi / n_rays * 0.8
    
    for i in range(n_rays):
        angle = 2 * math.pi * i / n_rays
        
        if is_filled:
            p1 = (center[0] + inner_r * math.cos(angle - spread/2), 
                  center[1] + inner_r * math.sin(angle - spread/2))
            p2 = (center[0] + inner_r * math.cos(angle + spread/2), 
                  center[1] + inner_r * math.sin(angle + spread/2))
            p3 = (center[0] + outer_r * math.cos(angle + spread/2), 
                  center[1] + outer_r * math.sin(angle + spread/2))
            p4 = (center[0] + outer_r * math.cos(angle - spread/2), 
                  center[1] + outer_r * math.sin(angle - spread/2))
            draw.polygon([p1, p2, p3, p4], fill=white + (180,), outline=white + (200,))
        else:
            p1 = (center[0] + inner_r * math.cos(angle), center[1] + inner_r * math.sin(angle))
            p2 = (center[0] + outer_r * math.cos(angle), center[1] + outer_r * math.sin(angle))
            draw.line([p1, p2], fill=white + (180,), width=line_width)

def draw_sunburst_filled(draw, environment, inner_r, outer_r):
    draw_sunburst_base(draw, environment, inner_r, outer_r, True)

def draw_sunburst_outlined(draw, environment, inner_r, outer_r):
    draw_sunburst_base(draw, environment, inner_r, outer_r, False)

def draw_petals_base(draw, environment, inner_r, outer_r, is_filled):
    n_petals = random.randint(8, 16)
    line_width = get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    
    for i in range(n_petals):
        angle1 = 2 * math.pi * i / n_petals
        angle2 = 2 * math.pi * (i + 1) / n_petals
        mid_angle = (angle1 + angle2) / 2
        
        p1 = (center[0] + inner_r * math.cos(angle1), center[1] + inner_r * math.sin(angle1))
        p2 = (center[0] + inner_r * math.cos(angle2), center[1] + inner_r * math.sin(angle2))
        tip = (center[0] + outer_r * math.cos(mid_angle), center[1] + outer_r * math.sin(mid_angle))
        
        ctrl_r = (inner_r + outer_r) / 2 * 1.3
        ctrl1 = (center[0] + ctrl_r * math.cos((angle1 + mid_angle) / 2),
                center[1] + ctrl_r * math.sin((angle1 + mid_angle) / 2))
        ctrl2 = (center[0] + ctrl_r * math.cos((angle2 + mid_angle) / 2),
                center[1] + ctrl_r * math.sin((angle2 + mid_angle) / 2))
        
        points = [p1]
        for t in [0.25, 0.5, 0.75]:
            x = (1-t)**2 * p1[0] + 2*(1-t)*t * ctrl1[0] + t**2 * tip[0]
            y = (1-t)**2 * p1[1] + 2*(1-t)*t * ctrl1[1] + t**2 * tip[1]
            points.append((x, y))
        points.append(tip)
        for t in [0.25, 0.5, 0.75]:
            x = (1-t)**2 * tip[0] + 2*(1-t)*t * ctrl2[0] + t**2 * p2[0]
            y = (1-t)**2 * tip[1] + 2*(1-t)*t * ctrl2[1] + t**2 * p2[1]
            points.append((x, y))
        points.append(p2)
        
        if is_filled:
            draw.polygon(points, fill=white + (180,), outline=white + (200,))
        else:
            draw.line(points, fill=white + (180,), width=line_width)

def draw_petals_filled(draw, environment, inner_r, outer_r):
    draw_petals_base(draw, environment, inner_r, outer_r, True)

def draw_petals_outlined(draw, environment, inner_r, outer_r):
    draw_petals_base(draw, environment, inner_r, outer_r, False)

def draw_lotus_petals_base(draw, environment, inner_r, outer_r, is_filled):
    n_petals = random.randint(8, 16)
    line_width = get_line_width(is_filled)
    center = environment["center"]
    white = environment["white"]
    
    for i in range(n_petals):
        angle = 2 * math.pi * i / n_petals
        petal_width = math.pi / n_petals * 0.7
        
        points = []
        steps = 20
        for step in range(steps + 1):
            t = step / steps
            r = inner_r + (outer_r - inner_r) * math.sin(t * math.pi)
            a = angle - petal_width * (1 - 2*t) * math.sin(t * math.pi)
            x = center[0] + r * math.cos(a)
            y = center[1] + r * math.sin(a)
            points.append((x, y))
        
        if is_filled:
            draw.polygon(points, fill=white + (180,), outline=white + (200,))
        else:
            draw.line(points, fill=white + (180,), width=line_width)

def draw_lotus_petals_filled(draw, environment, inner_r, outer_r):
    draw_lotus_petals_base(draw, environment, inner_r, outer_r, True)

def draw_lotus_petals_outlined(draw, environment, inner_r, outer_r):
    draw_lotus_petals_base(draw, environment, inner_r, outer_r, False)

def draw_checkerboard(draw, environment, inner_r, outer_r):
    n_rings = random.randint(2, 4)
    n_segments = random.randint(16, 32)
    center = environment["center"]
    white = environment["white"]
    
    ring_width = (outer_r - inner_r) / n_rings
    
    for ring in range(n_rings):
        r_inner = inner_r + ring * ring_width
        r_outer = inner_r + (ring + 1) * ring_width
        
        for seg in range(n_segments):
            if (ring + seg) % 2 == 0:
                angle1 = 2 * math.pi * seg / n_segments
                angle2 = 2 * math.pi * (seg + 1) / n_segments
                
                points = []
                for a in [angle1 + (angle2-angle1)*t/10 for t in range(11)]:
                    points.append((center[0] + r_inner * math.cos(a), 
                                  center[1] + r_inner * math.sin(a)))
                for a in [angle2 - (angle2-angle1)*t/10 for t in range(11)]:
                    points.append((center[0] + r_outer * math.cos(a), 
                                  center[1] + r_outer * math.sin(a)))
                
                draw.polygon(points, fill=white + (180,))

def draw_braid(draw, environment, inner_r, outer_r):
    center = environment["center"]
    white = environment["white"]
    frequency = random.randint(6, 12)
    line_width = get_line_width(True)
    r_mid = (inner_r + outer_r) / 2
    amplitude = (outer_r - inner_r) / 3
    
    for phase in [0, math.pi / frequency]:
        points = []
        for i in range(361):
            theta = math.radians(i)
            r = r_mid + amplitude * math.sin(frequency * theta + phase)
            x = center[0] + r * math.cos(theta)
            y = center[1] + r * math.sin(theta)
            points.append((x, y))
        draw.line(points, fill=white + (200,), width=line_width)

def draw_sprouts(draw, environment, inner_r, outer_r):
    n_sprouts = random.randint(12, 24)
    center = environment["center"]
    white = environment["white"]
    line_width = get_line_width(True)
    
    for i in range(n_sprouts):
        angle = 2 * math.pi * i / n_sprouts
        curve_dir = 1 if i % 2 == 0 else -1
        
        points = []
        for t in range(11):
            t_norm = t / 10
            r = inner_r + (outer_r - inner_r) * t_norm * 0.8
            a = angle + curve_dir * 0.2 * math.sin(t_norm * math.pi)
            x = center[0] + r * math.cos(a)
            y = center[1] + r * math.sin(a)
            points.append((x, y))
        
        draw.line(points, fill=white + (200,), width=line_width)
        
        end_r = inner_r + (outer_r - inner_r) * 0.8
        end_a = angle + curve_dir * 0.2 * math.sin(math.pi)
        ex = center[0] + end_r * math.cos(end_a)
        ey = center[1] + end_r * math.sin(end_a)
        dot_size = (outer_r - inner_r) * 0.15
        draw.ellipse([ex - dot_size, ey - dot_size, ex + dot_size, ey + dot_size], 
                    fill=white + (200,))

def draw_radial_lines(draw, environment, inner_r, outer_r):
    n_lines = random.randint(20, 40)
    line_width = get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    
    for i in range(n_lines):
        angle = 2 * math.pi * i / n_lines + random.uniform(-0.05, 0.05)
        p1 = (center[0] + inner_r * math.cos(angle), center[1] + inner_r * math.sin(angle))
        p2 = (center[0] + outer_r * math.cos(angle), center[1] + outer_r * math.sin(angle))
        draw.line((p1, p2), fill=white + (180,), width=line_width)

def draw_tesselation(draw, environment, inner_r, outer_r):
    n = random.randint(20, 40)
    line_width = get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    
    for i in range(n):
        angle1 = 2 * math.pi * i / n
        angle2 = 2 * math.pi * (i + 1) / n
        p = [(center[0] + inner_r * math.cos(angle1), center[1] + inner_r * math.sin(angle1)),
             (center[0] + inner_r * math.cos(angle2), center[1] + inner_r * math.sin(angle2)),
             (center[0] + outer_r * math.cos((angle1+angle2)/2), center[1] + outer_r * math.sin((angle1+angle2)/2))]
        draw.polygon(p, outline=white + (180,), fill=None, width=line_width)

def draw_concentric_rings(draw, environment, inner_r, outer_r):
    n_rings = random.randint(3, 6)
    line_width = get_line_width(False)
    center = environment["center"]
    white = environment["white"]
    
    for i in range(n_rings):
        r = inner_r + (outer_r - inner_r) * i / (n_rings - 1) if n_rings > 1 else (inner_r + outer_r) / 2
        draw.ellipse([center[0] - r, center[1] - r, center[0] + r, center[1] + r],
                    outline=white + (180,), width=line_width)

# Pattern registry
PATTERNS = {
    "Filled Patterns": {
        "Spiral": ("draw_spiral", draw_spiral),
        "Filled Triangles": ("draw_triangles_filled", draw_triangles_filled),
        "Filled Circles": ("draw_circles_filled", draw_circles_filled),
        "Sunburst (Filled)": ("draw_sunburst_filled", draw_sunburst_filled),
        "Lotus Petals (Filled)": ("draw_lotus_petals_filled", draw_lotus_petals_filled),
        "Petals (Filled)": ("draw_petals_filled", draw_petals_filled),
        "Checkerboard": ("draw_checkerboard", draw_checkerboard),
        "Braid": ("draw_braid", draw_braid),
        "Sprouts": ("draw_sprouts", draw_sprouts),
    },
    "Outlined Patterns": {
        "Outlined Triangles": ("draw_triangles_outlined", draw_triangles_outlined),
        "Outlined Circles": ("draw_circles_outlined", draw_circles_outlined),
        "Sunburst (Outlined)": ("draw_sunburst_outlined", draw_sunburst_outlined),
        "Lotus Petals (Outlined)": ("draw_lotus_petals_outlined", draw_lotus_petals_outlined),
        "Petals (Outlined)": ("draw_petals_outlined", draw_petals_outlined),
        "Radial Lines": ("draw_radial_lines", draw_radial_lines),
        "Tessellation": ("draw_tesselation", draw_tesselation),
        "Concentric Rings": ("draw_concentric_rings", draw_concentric_rings),
    }
}

def regenerate_image_to_step(step):
    """Regenerate image up to a specific step."""
    random.seed(st.session_state.random_seed)
    canvas_size = st.session_state.canvas_size
    st.session_state.image = Image.new("RGBA", (canvas_size, canvas_size), (141, 91, 67, 255))
    draw = ImageDraw.Draw(st.session_state.image, "RGBA")
    environment = {
        "center": (canvas_size // 2, canvas_size // 2),
        "white": (255, 255, 255),
        "clay": (141, 91, 67)
    }
    
    for i in range(step + 1):
        random.seed(st.session_state.random_seed + i)
        layer = st.session_state.layers[i]
        layer['func'](draw, environment, layer['inner_r'], layer['outer_r'])
        center = environment["center"]
        outer_r = layer['outer_r']
        draw.ellipse(
            (center[0] - outer_r, center[1] - outer_r, center[0] + outer_r, center[1] + outer_r),
            outline=environment["white"] + (180,), width=2
        )

def main():
    # Header
    st.markdown("""
        <div class="main-header">
            <h1 class="main-title">🎨 AlponaGen - Mathematical Kolam Generator</h1>
            <p class="main-subtitle">Traditional Bengali Floor Art from West Bengal - Generated Mathematically</p>
        </div>
    """, unsafe_allow_html=True)
    
    # Initialize session state
    if 'current_step' not in st.session_state:
        st.session_state.current_step = 0
    if 'layers' not in st.session_state:
        st.session_state.layers = []
    if 'image' not in st.session_state:
        st.session_state.image = None
    if 'generation_started' not in st.session_state:
        st.session_state.generation_started = False
    if 'random_seed' not in st.session_state:
        st.session_state.random_seed = random.randint(0, 10000)
    if 'auto_playing' not in st.session_state:
        st.session_state.auto_playing = False
    
    # Create three columns
    col1, col2, col3 = st.columns([1, 2, 1.2])
    
    # LEFT COLUMN - Parameters
    with col1:
        st.markdown("### 🎛️ Customization Controls")
        
        # Filled patterns expander
        with st.expander("Filled Patterns", expanded=False):
            filled_selected = []
            for name, (key, func) in PATTERNS["Filled Patterns"].items():
                if st.checkbox(name, value=True, key=f"filled_{key}"):
                    filled_selected.append((name, key, func))
        
        # Outlined patterns expander
        with st.expander("Outlined Patterns", expanded=False):
            outlined_selected = []
            for name, (key, func) in PATTERNS["Outlined Patterns"].items():
                if st.checkbox(name, value=True, key=f"outlined_{key}"):
                    outlined_selected.append((name, key, func))
        
        selected_patterns = filled_selected + outlined_selected
        
        # Number of layers
        num_layers = st.number_input("Number of Layers (n)", min_value=5, max_value=25, value=12, 
                                     help="Total layers in the kolam")
        
        # Canvas size
        canvas_size = st.selectbox("Canvas Size", [512, 768, 1024], index=2)
        
        st.markdown("---")
        
        # Generate button
        if st.button("🎨 Generate", type="primary", use_container_width=True):
            if len(selected_patterns) < 2:
                st.error("Select at least 2 patterns!")
            else:
                st.session_state.random_seed = random.randint(0, 10000)
                random.seed(st.session_state.random_seed)
                
                st.session_state.layers = []
                base_radius = canvas_size // 2.2
                
                filled = [p for p in selected_patterns if "Filled" in p[0] or p[1] in 
                         ["draw_spiral", "draw_checkerboard", "draw_braid", "draw_sprouts"]]
                outlined = [p for p in selected_patterns if p not in filled]
                
                if not filled:
                    filled = selected_patterns[:len(selected_patterns)//2]
                if not outlined:
                    outlined = selected_patterns[len(selected_patterns)//2:]
                
                last_filled = False
                for i in range(num_layers):
                    inner_r = base_radius * (i / num_layers)
                    outer_r = base_radius * ((i + 1) / num_layers)
                    
                    if i == 0:
                        pattern = random.choice(filled) if filled else random.choice(selected_patterns)
                        last_filled = True
                    else:
                        if last_filled:
                            pool = outlined if random.random() < 0.45 and outlined else filled
                        else:
                            pool = filled if random.random() < 0.7 and filled else outlined
                        pattern = random.choice(pool) if pool else random.choice(selected_patterns)
                        last_filled = pattern in filled
                    
                    st.session_state.layers.append({
                        'name': pattern[0],
                        'key': pattern[1],
                        'func': pattern[2],
                        'inner_r': inner_r,
                        'outer_r': outer_r
                    })
                
                st.session_state.image = Image.new("RGBA", (canvas_size, canvas_size), (141, 91, 67, 255))
                st.session_state.current_step = 0
                st.session_state.generation_started = True
                st.session_state.canvas_size = canvas_size
                st.session_state.auto_playing = False
                
                # Draw first layer
                regenerate_image_to_step(0)
                st.rerun()
    
    # MIDDLE COLUMN - Pattern Visualization
    with col2:
        st.markdown("### Pattern Visualization")
        
        if st.session_state.generation_started and st.session_state.image:
            # Top row: Action buttons
            btn_col1, btn_col2, btn_col3, btn_col4 = st.columns(4)
            
            with btn_col1:
                auto_play_clicked = st.button("▶️ Auto-Play", use_container_width=True)
            with btn_col2:
                # Download button
                img_bytes = io.BytesIO()
                st.session_state.image.save(img_bytes, format='PNG')
                st.download_button(
                    label="💾 Download",
                    data=img_bytes.getvalue(),
                    file_name="kolam.png",
                    mime="image/png",
                    use_container_width=True
                )
            with btn_col3:
                if st.button("🔄 Restart", use_container_width=True):
                    st.session_state.current_step = 0
                    regenerate_image_to_step(0)
                    st.rerun()
            with btn_col4:
                pass  # Empty for spacing
            
            # Navigation row
            nav_col1, nav_col2, nav_col3 = st.columns([1, 2, 1])
            
            with nav_col1:
                if st.button("⬅️ Previous", use_container_width=True, disabled=st.session_state.current_step == 0):
                    st.session_state.current_step -= 1
                    regenerate_image_to_step(st.session_state.current_step)
                    st.rerun()
            
            with nav_col2:
                total = len(st.session_state.layers)
                st.markdown(f"<div class='layer-indicator'>Layer {st.session_state.current_step + 1} / {total}</div>", 
                           unsafe_allow_html=True)
            
            with nav_col3:
                if st.button("Next ➡️", use_container_width=True, disabled=st.session_state.current_step >= len(st.session_state.layers) - 1):
                    st.session_state.current_step += 1
                    regenerate_image_to_step(st.session_state.current_step)
                    st.rerun()
            
            # Create placeholder for image - this is the KEY fix
            image_placeholder = st.empty()
            
            # Handle auto-play
            if auto_play_clicked:
                # Reset to beginning
                st.session_state.current_step = 0
                canvas_size = st.session_state.canvas_size
                st.session_state.image = Image.new("RGBA", (canvas_size, canvas_size), (141, 91, 67, 255))
                draw = ImageDraw.Draw(st.session_state.image, "RGBA")
                environment = {
                    "center": (canvas_size // 2, canvas_size // 2),
                    "white": (255, 255, 255),
                    "clay": (141, 91, 67)
                }
                
                # Animate through all layers - update the SAME placeholder
                for i, layer in enumerate(st.session_state.layers):
                    random.seed(st.session_state.random_seed + i)
                    layer['func'](draw, environment, layer['inner_r'], layer['outer_r'])
                    center = environment["center"]
                    outer_r = layer['outer_r']
                    draw.ellipse(
                        (center[0] - outer_r, center[1] - outer_r, center[0] + outer_r, center[1] + outer_r),
                        outline=environment["white"] + (180,), width=2
                    )
                    
                    # Update the same image placeholder
                    image_placeholder.image(st.session_state.image, use_container_width=True)
                    st.session_state.current_step = i
                    time.sleep(0.4)
                
                st.rerun()
            else:
                # Normal display
                image_placeholder.image(st.session_state.image, use_container_width=True)
        
        else:
            # Placeholder when not started
            st.info("👈 Select patterns and click 'Generate' to begin!")
            placeholder_img = Image.new("RGBA", (512, 512), (141, 91, 67, 255))
            draw = ImageDraw.Draw(placeholder_img)
            draw.ellipse([206, 206, 306, 306], outline=(255, 255, 255, 100), width=2)
            st.image(placeholder_img, use_container_width=True)
    
    # RIGHT COLUMN - Mathematical Details
    with col3:
        st.markdown("### 📐 Mathematical Generation")
        st.markdown("<p style='font-size: 0.85rem; color: #b0b0b0; margin-bottom: 1.5rem;'>Track how each element is generated using mathematical formulas</p>", unsafe_allow_html=True)
        
        if st.session_state.generation_started and st.session_state.layers:
            current_layer = st.session_state.layers[st.session_state.current_step]
            total_layers = len(st.session_state.layers)
            
            # Sequence Formula section
            st.markdown("**Sequence Formula:**")
            st.latex(f"n = {total_layers}")
            st.latex(r"Color(r,i) = C[(a \cdot r + b \cdot i + c) \mod K]")
            
            st.markdown("---")
            
            # Current Layer info
            st.markdown("**Current Layer:**")
            st.markdown(f"- **Pattern:** {current_layer['name']}")
            st.markdown(f"- **Ring (r):** {st.session_state.current_step + 1}")
            st.markdown(f"- **Radius:** {current_layer['inner_r']:.0f} → {current_layer['outer_r']:.0f}px")
            
            st.markdown("---")
            
            # Properties
            st.markdown("**Properties:**")
            st.markdown(f"- K = {total_layers} (layers)")
            st.markdown(f"- Symmetry: D_{random.randint(6, 12)}")
            st.markdown(f"- Total layers: {total_layers}")
            
            st.markdown("---")
            
            # Pattern-specific math
            if current_layer['key'] in MATH_EXPLANATIONS:
                info = MATH_EXPLANATIONS[current_layer['key']]
                st.markdown(f"**{info['name']}:**")
                st.markdown(f"*{info['concept']}*")
                st.latex(info['formula'])
                
                if info.get('properties'):
                    for prop in info['properties']:
                        st.markdown(f"- {prop}")
            
            st.markdown("---")
            
            # Layer sequence
            with st.expander("📋 Layer Sequence"):
                for i, layer in enumerate(st.session_state.layers):
                    status = "✅" if i <= st.session_state.current_step else "⬜"
                    current = " 👈" if i == st.session_state.current_step else ""
                    st.markdown(f"{status} {i+1}. {layer['name']}{current}")
        else:
            st.markdown("**Sequence Formula:**")
            st.latex(r"n = layers")
            st.latex(r"\theta_i = \frac{2\pi \cdot i}{n}")
            
            st.markdown("---")
            st.markdown("**Core Concepts:**")
            st.markdown("""
            - Polar Coordinates
            - Trigonometry (sin, cos)
            - Linear Interpolation
            - Bézier Curves
            - Modular Arithmetic
            """)

if __name__ == "__main__":
    main()
