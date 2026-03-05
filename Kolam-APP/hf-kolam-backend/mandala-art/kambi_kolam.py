import matplotlib.pyplot as plt
import matplotlib.animation as animation
import numpy as np
from collections import defaultdict, deque
import networkx as nx

class KambiKolamGenerator:
    def __init__(self, rows, cols):
        self.rows = rows
        self.cols = cols
        self.dot_spacing = 1.0
        self.patterns = []
        
    def generate_dots(self):
        """Generate the dot grid"""
        dots = []
        for i in range(self.rows):
            for j in range(self.cols):
                x = j * self.dot_spacing
                y = (self.rows - 1 - i) * self.dot_spacing
                dots.append((x, y))
        return dots
    
    def create_graph_structure(self):
        """
        Create a graph where vertices are the spaces between dots,
        and edges represent possible paths.
        This is the mathematical foundation of Kambi Kolam.
        """
        G = nx.Graph()
        
        # Create vertices at midpoints between dots and around the border
        # Each cell in the grid has 4 vertices (corners)
        vertices = {}
        vertex_id = 0
        
        # Create vertices at cell corners
        for i in range(self.rows + 1):
            for j in range(self.cols + 1):
                x = (j - 0.5) * self.dot_spacing
                y = ((self.rows - i) - 0.5) * self.dot_spacing
                vertices[(i, j)] = (vertex_id, x, y)
                G.add_node(vertex_id, pos=(x, y))
                vertex_id += 1
        
        return G, vertices
    
    def add_edges_pattern_1(self, G, vertices):
        """Pattern 1: Simple meander - traditional Sikku Kolam"""
        # Connect vertices horizontally and vertically
        for i in range(self.rows + 1):
            for j in range(self.cols + 1):
                v_id, x, y = vertices[(i, j)]
                
                # Horizontal connections
                if j < self.cols:
                    next_v_id, _, _ = vertices[(i, j + 1)]
                    G.add_edge(v_id, next_v_id)
                
                # Vertical connections
                if i < self.rows:
                    next_v_id, _, _ = vertices[(i + 1, j)]
                    G.add_edge(v_id, next_v_id)
        
        return G
    
    def add_edges_pattern_2(self, G, vertices):
        """Pattern 2: Diagonal connections"""
        for i in range(self.rows + 1):
            for j in range(self.cols + 1):
                v_id, x, y = vertices[(i, j)]
                
                # Add diagonal connections
                if i < self.rows and j < self.cols:
                    # Connect to bottom-right
                    next_v_id, _, _ = vertices[(i + 1, j + 1)]
                    G.add_edge(v_id, next_v_id)
                
                if i < self.rows and j > 0:
                    # Connect to bottom-left
                    next_v_id, _, _ = vertices[(i + 1, j - 1)]
                    G.add_edge(v_id, next_v_id)
        
        return G
    
    def add_edges_pattern_3(self, G, vertices):
        """Pattern 3: Mixed horizontal, vertical, and selective diagonals"""
        # Add all horizontal and vertical edges
        G = self.add_edges_pattern_1(G, vertices)
        
        # Add selective diagonal edges for interlocking
        for i in range(0, self.rows + 1, 2):
            for j in range(0, self.cols + 1, 2):
                v_id, x, y = vertices[(i, j)]
                
                if i < self.rows and j < self.cols:
                    next_v_id, _, _ = vertices[(i + 1, j + 1)]
                    G.add_edge(v_id, next_v_id)
        
        return G
    
    def add_edges_pattern_4(self, G, vertices):
        """Pattern 4: Wave pattern with curves"""
        for i in range(self.rows + 1):
            for j in range(self.cols):
                v_id, x, y = vertices[(i, j)]
                next_v_id, _, _ = vertices[(i, j + 1)]
                G.add_edge(v_id, next_v_id)
        
        # Add alternating vertical connections
        for i in range(self.rows):
            for j in range(0, self.cols + 1, 2):
                v_id, x, y = vertices[(i, j)]
                next_v_id, _, _ = vertices[(i + 1, j)]
                G.add_edge(v_id, next_v_id)
        
        return G
    
    def add_edges_pattern_5(self, G, vertices):
        """Pattern 5: Complex interlocking with multiple loops"""
        # Create a more complex pattern with double connections
        for i in range(self.rows + 1):
            for j in range(self.cols + 1):
                v_id, x, y = vertices[(i, j)]
                
                # Horizontal
                if j < self.cols:
                    next_v_id, _, _ = vertices[(i, j + 1)]
                    G.add_edge(v_id, next_v_id)
                
                # Vertical
                if i < self.rows:
                    next_v_id, _, _ = vertices[(i + 1, j)]
                    G.add_edge(v_id, next_v_id)
                
                # Diagonal every other cell
                if i < self.rows and j < self.cols and (i + j) % 2 == 0:
                    next_v_id, _, _ = vertices[(i + 1, j + 1)]
                    G.add_edge(v_id, next_v_id)
        
        return G
    
    def make_eulerian(self, G):
        """
        Convert graph to Eulerian by adding edges to make all vertices even degree.
        This is crucial for creating a single continuous path.
        """
        odd_vertices = [v for v in G.nodes() if G.degree(v) % 2 == 1]
        
        # Pair up odd vertices and connect them
        while len(odd_vertices) >= 2:
            v1 = odd_vertices.pop(0)
            v2 = odd_vertices.pop(0)
            
            # Find shortest path and add edge
            try:
                path = nx.shortest_path(G, v1, v2)
                if len(path) == 2:
                    G.add_edge(v1, v2)
                else:
                    # Add direct edge
                    G.add_edge(v1, v2)
            except:
                G.add_edge(v1, v2)
        
        return G
    
    def find_eulerian_path(self, G):
        """Find Eulerian circuit using Hierholzer's algorithm"""
        if not nx.is_eulerian(G):
            G = self.make_eulerian(G)
        
        try:
            # Find Eulerian circuit
            circuit = list(nx.eulerian_circuit(G))
            return circuit, G
        except:
            # If fails, create a simple path through all nodes
            if len(G.nodes()) > 1:
                nodes = list(G.nodes())
                circuit = [(nodes[i], nodes[i+1]) for i in range(len(nodes)-1)]
                circuit.append((nodes[-1], nodes[0]))
                return circuit, G
            return [], G
    
    def smooth_path(self, circuit, G, dots):
        """
        Convert graph circuit to smooth curved path that goes around dots.
        Uses Bezier-like curves for smoothness.
        """
        if not circuit:
            return np.array([])
        
        path = []
        pos = nx.get_node_attributes(G, 'pos')
        
        for edge in circuit:
            if isinstance(edge, tuple) and len(edge) == 2:
                v1, v2 = edge
            else:
                continue
                
            if v1 not in pos or v2 not in pos:
                continue
                
            p1 = np.array(pos[v1])
            p2 = np.array(pos[v2])
            
            # Check if path passes near any dot
            curve_points = self.create_smooth_curve(p1, p2, dots)
            path.extend(curve_points)
        
        return np.array(path) if path else np.array([])
    
    def create_smooth_curve(self, p1, p2, dots, segments=20):
        """Create a smooth curve from p1 to p2 that avoids dots"""
        points = []
        
        # Check for nearby dots
        midpoint = (p1 + p2) / 2
        min_dist = float('inf')
        nearest_dot = None
        
        for dot in dots:
            dot_pos = np.array(dot)
            dist = np.linalg.norm(midpoint - dot_pos)
            if dist < min_dist:
                min_dist = dist
                nearest_dot = dot_pos
        
        # If close to a dot, create a curve around it
        if min_dist < 0.6:
            # Create a Bezier curve that goes around the dot
            direction = p2 - p1
            perpendicular = np.array([-direction[1], direction[0]])
            perpendicular = perpendicular / np.linalg.norm(perpendicular)
            
            # Control point offset from the line
            offset = 0.3
            control_point = midpoint + perpendicular * offset
            
            # Quadratic Bezier curve
            for t in np.linspace(0, 1, segments):
                point = (1-t)**2 * p1 + 2*(1-t)*t * control_point + t**2 * p2
                points.append(point)
        else:
            # Straight line
            for t in np.linspace(0, 1, segments):
                point = p1 * (1-t) + p2 * t
                points.append(point)
        
        return points
    
    def generate_pattern(self, pattern_type):
        """Generate a specific pattern type"""
        G, vertices = self.create_graph_structure()
        
        # Add edges based on pattern type
        if pattern_type == 1:
            G = self.add_edges_pattern_1(G, vertices)
        elif pattern_type == 2:
            G = self.add_edges_pattern_2(G, vertices)
        elif pattern_type == 3:
            G = self.add_edges_pattern_3(G, vertices)
        elif pattern_type == 4:
            G = self.add_edges_pattern_4(G, vertices)
        elif pattern_type == 5:
            G = self.add_edges_pattern_5(G, vertices)
        
        # Find Eulerian path
        circuit, G = self.find_eulerian_path(G)
        
        # Convert to smooth path
        dots = self.generate_dots()
        path = self.smooth_path(circuit, G, dots)
        
        return path, dots
    
    def generate_all_patterns(self):
        """Generate all pattern variations"""
        print(f"Generating Kambi Kolam patterns using Graph Theory and Eulerian paths...")
        
        for pattern_type in range(1, 6):
            path, dots = self.generate_pattern(pattern_type)
            if len(path) > 0:
                self.patterns.append((path, dots))
        
        print(f"Generated {len(self.patterns)} patterns")
        return self.patterns
    
    def animate_patterns(self):
        """Animate through all patterns"""
        if not self.patterns:
            self.generate_all_patterns()
        
        fig, ax = plt.subplots(figsize=(12, 12))
        pattern_names = [
            "Simple Meander (Traditional)",
            "Diagonal Weave",
            "Mixed Interlocking",
            "Wave Pattern",
            "Complex Multi-Loop"
        ]
        
        def update(frame):
            ax.clear()
            
            pattern_idx = frame % len(self.patterns)
            path, dots = self.patterns[pattern_idx]
            
            # Draw the kolam path
            if len(path) > 0:
                ax.plot(path[:, 0], path[:, 1], 'b-', linewidth=3, zorder=2)
            
            # Draw dots
            dots_array = np.array(dots)
            ax.scatter(dots_array[:, 0], dots_array[:, 1], c='red', s=200, 
                      zorder=5, edgecolors='darkred', linewidths=2)
            
            ax.set_aspect('equal')
            ax.axis('off')
            ax.set_title(f'{pattern_names[pattern_idx]}\n{self.rows}×{self.cols} dots | Eulerian Path Method', 
                        fontsize=16, fontweight='bold', pad=20)
            
            padding = 1.0
            ax.set_xlim(-padding, (self.cols - 1) * self.dot_spacing + padding)
            ax.set_ylim(-padding, (self.rows - 1) * self.dot_spacing + padding)
            ax.set_facecolor('#faf0e6')
        
        anim = animation.FuncAnimation(fig, update, frames=len(self.patterns) * 3, 
                                      interval=2500, repeat=True)
        plt.tight_layout()
        plt.show()


if __name__ == "__main__":
    print("=" * 70)
    print("KAMBI KOLAM GENERATOR - Graph Theory & Eulerian Path Method")
    print("=" * 70)
    print("\nMathematical Concepts Used:")
    print("• Graph Theory - vertices and edges")
    print("• Eulerian Path - single continuous line visiting all edges")
    print("• Bezier Curves - smooth paths around dots")
    print("• Hierholzer's Algorithm - finding Eulerian circuits")
    print("=" * 70)
    
    rows = int(input("\nEnter number of rows of dots: "))
    cols = int(input("Enter number of columns of dots: "))
    
    print(f"\nGenerating Kambi Kolam for {rows}×{cols} dot grid...")
    
    generator = KambiKolamGenerator(rows, cols)
    generator.generate_all_patterns()
    
    print(f"\nStarting animation of {len(generator.patterns)} pattern variations...")
    print("Close the window to exit.\n")
    
    generator.animate_patterns()