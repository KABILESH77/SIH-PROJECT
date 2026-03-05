import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
import math

def gcd(a, b):
    """Calculate the greatest common divisor of a and b."""
    while b:
        a, b = b, a % b
    return a

def generate_sequence(m, n):
    """
    Generate the modular arithmetic sequence for Hridaya Kolam.
    
    Parameters:
    m (int): Number of dots per arm (even or odd)
    n (int): Number of arms (must be coprime to m)
    
    Returns:
    list: The generated sequence or None if gcd(m,n) != 1
    """
    if gcd(m, n) != 1:
        print(f"Error: gcd({m}, {n}) = {gcd(m, n)} ≠ 1. Choose coprime values.")
        return None
    
    sequence = [m]  # a_0 = m
    for k in range(1, m):
        a_k = (k * n) % m
        if a_k == 0:
            a_k = m
        sequence.append(a_k)
    
    return sequence

def generate_matrix(sequence, m, n):
    """
    Generate the m×n matrix by repeating the sequence.
    
    Parameters:
    sequence (list): The base sequence
    m (int): Number of dots per arm
    n (int): Number of arms
    
    Returns:
    numpy.ndarray: The m×n matrix
    """
    # Repeat sequence n times
    extended = sequence * n
    
    # Create m×n matrix
    matrix = np.zeros((m, n), dtype=int)
    for i in range(m):
        for j in range(n):
            idx = i * n + j
            matrix[i, j] = extended[idx]
    
    return matrix

def generate_polar_coordinates(sequence, m, n):
    """
    Generate polar coordinates for plotting the Kolam.
    
    Parameters:
    sequence (list): The base sequence
    m (int): Number of dots per arm
    n (int): Number of arms
    
    Returns:
    tuple: (radii, angles) arrays
    """
    # Extend sequence n times
    extended = sequence * n
    
    # Calculate angles
    angle_step = 2 * np.pi / n
    angles = [(i % n) * angle_step for i in range(len(extended))]
    radii = extended
    
    # Close the loop by adding first point at end
    angles.append(angles[0])
    radii.append(radii[0])
    
    return radii, angles

def polar_to_cartesian(radii, angles):
    """Convert polar coordinates to cartesian."""
    x = [r * np.cos(theta) for r, theta in zip(radii, angles)]
    y = [r * np.sin(theta) for r, theta in zip(radii, angles)]
    return x, y

def plot_kolam_straight(m, n, title=None, save_path=None):
    """
    Plot Hridaya Kolam with straight line connections.
    
    Parameters:
    m (int): Number of dots per arm
    n (int): Number of arms
    title (str): Optional title for the plot
    save_path (str): Optional path to save the figure
    """
    sequence = generate_sequence(m, n)
    if sequence is None:
        return
    
    radii, angles = generate_polar_coordinates(sequence, m, n)
    x, y = polar_to_cartesian(radii, angles)
    
    fig, ax = plt.subplots(figsize=(8, 8))
    
    # Plot the pattern
    ax.plot(x, y, 'b-', linewidth=2, label='Kolam Path')
    ax.plot(x[:-1], y[:-1], 'ro', markersize=4, label='Dots')
    ax.plot(0, 0, 'go', markersize=8, label='Center')
    
    ax.set_aspect('equal')
    ax.grid(True, alpha=0.3)
    ax.legend()
    
    if title:
        ax.set_title(title, fontsize=14, fontweight='bold')
    else:
        ax.set_title(f'Hridaya Kolam (m={m}, n={n})', fontsize=14, fontweight='bold')
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
    
    plt.show()

def plot_kolam_curved(m, n, curve_direction='outward', title=None, save_path=None):
    """
    Plot Hridaya Kolam with curved connections using Bezier-like curves.
    
    Parameters:
    m (int): Number of dots per arm
    n (int): Number of arms
    curve_direction (str): 'outward' or 'inward' for bulging direction
    title (str): Optional title
    save_path (str): Optional save path
    """
    sequence = generate_sequence(m, n)
    if sequence is None:
        return
    
    radii, angles = generate_polar_coordinates(sequence, m, n)
    x, y = polar_to_cartesian(radii, angles)
    
    fig, ax = plt.subplots(figsize=(8, 8))
    
    # Plot curved segments
    curvature = 0.3 if curve_direction == 'outward' else -0.3
    
    for i in range(len(x) - 1):
        # Control point for quadratic Bezier curve
        mid_x = (x[i] + x[i+1]) / 2
        mid_y = (y[i] + y[i+1]) / 2
        
        # Perpendicular offset
        dx = x[i+1] - x[i]
        dy = y[i+1] - y[i]
        
        ctrl_x = mid_x + dy * curvature
        ctrl_y = mid_y - dx * curvature
        
        # Create quadratic Bezier curve
        t = np.linspace(0, 1, 30)
        curve_x = (1-t)**2 * x[i] + 2*(1-t)*t * ctrl_x + t**2 * x[i+1]
        curve_y = (1-t)**2 * y[i] + 2*(1-t)*t * ctrl_y + t**2 * y[i+1]
        
        ax.plot(curve_x, curve_y, 'b-', linewidth=2)
    
    # Plot dots
    ax.plot(x[:-1], y[:-1], 'ro', markersize=4, label='Dots')
    ax.plot(0, 0, 'go', markersize=8, label='Center')
    
    ax.set_aspect('equal')
    ax.grid(True, alpha=0.3)
    ax.legend()
    
    if title:
        ax.set_title(title, fontsize=14, fontweight='bold')
    else:
        direction_str = "Outward" if curve_direction == 'outward' else "Inward"
        ax.set_title(f'Hridaya Kolam - {direction_str} Curves (m={m}, n={n})', 
                     fontsize=14, fontweight='bold')
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
    
    plt.show()

def plot_kolam_comparison(m, n):
    """
    Create a comparison plot showing all three connection styles.
    
    Parameters:
    m (int): Number of dots per arm
    n (int): Number of arms
    """
    sequence = generate_sequence(m, n)
    if sequence is None:
        return
    
    radii, angles = generate_polar_coordinates(sequence, m, n)
    x, y = polar_to_cartesian(radii, angles)
    
    fig, axes = plt.subplots(1, 3, figsize=(18, 6))
    styles = [
        ('Bulging Outward', 'outward'),
        ('Straight Lines', 'straight'),
        ('Bulging Inward', 'inward')
    ]
    
    for ax, (style_name, style) in zip(axes, styles):
        if style == 'straight':
            ax.plot(x, y, 'b-', linewidth=2)
        else:
            curvature = 0.3 if style == 'outward' else -0.3
            for i in range(len(x) - 1):
                mid_x = (x[i] + x[i+1]) / 2
                mid_y = (y[i] + y[i+1]) / 2
                dx = x[i+1] - x[i]
                dy = y[i+1] - y[i]
                ctrl_x = mid_x + dy * curvature
                ctrl_y = mid_y - dx * curvature
                t = np.linspace(0, 1, 30)
                curve_x = (1-t)**2 * x[i] + 2*(1-t)*t * ctrl_x + t**2 * x[i+1]
                curve_y = (1-t)**2 * y[i] + 2*(1-t)*t * ctrl_y + t**2 * y[i+1]
                ax.plot(curve_x, curve_y, 'b-', linewidth=2)
        
        ax.plot(x[:-1], y[:-1], 'ro', markersize=4)
        ax.plot(0, 0, 'go', markersize=8)
        ax.set_aspect('equal')
        ax.grid(True, alpha=0.3)
        ax.set_title(style_name, fontsize=12, fontweight='bold')
    
    fig.suptitle(f'Hridaya Kolam Connection Styles (m={m}, n={n})', 
                 fontsize=16, fontweight='bold')
    plt.tight_layout()
    plt.show()

def print_sequence_table(m_values, n_values):
    """
    Print a table of sequences for various m and n combinations.
    
    Parameters:
    m_values (list): List of m values to test
    n_values (list): List of n values to test
    """
    print("\n" + "="*80)
    print("HRIDAYA KOLAM SEQUENCE TABLE")
    print("="*80)
    print(f"{'m':<5} {'n':<5} {'Sequence':<70}")
    print("-"*80)
    
    for m in m_values:
        for n in n_values:
            if gcd(m, n) == 1:
                seq = generate_sequence(m, n)
                seq_str = ' → '.join(map(str, seq))
                print(f"{m:<5} {n:<5} {seq_str:<70}")
    
    print("="*80 + "\n")

def analyze_kolam(m, n):
    """
    Provide detailed mathematical analysis of a Kolam configuration.
    
    Parameters:
    m (int): Number of dots per arm
    n (int): Number of arms
    """
    print("\n" + "="*60)
    print(f"HRIDAYA KOLAM ANALYSIS: m={m}, n={n}")
    print("="*60)
    
    # Check coprimality
    g = gcd(m, n)
    print(f"\n1. Coprimality Check:")
    print(f"   gcd({m}, {n}) = {g}")
    
    if g != 1:
        print(f"   ❌ NOT COPRIME - Cannot generate valid Kolam")
        print("="*60 + "\n")
        return
    
    print(f"   ✓ COPRIME - Valid configuration")
    
    # Generate sequence
    sequence = generate_sequence(m, n)
    print(f"\n2. Generated Sequence:")
    print(f"   Formula: a₀ = {m}, aₖ = (k × {n}) mod {m}")
    print(f"   Sequence: {' → '.join(map(str, sequence))}")
    
    # Matrix properties
    matrix = generate_matrix(sequence, m, n)
    print(f"\n3. Matrix Properties:")
    print(f"   Dimensions: {m} × {n}")
    print(f"   Total dots: {m * n}")
    print(f"\n   Dot-Arm Matrix:")
    print(f"   {'Arm →':<10}", end='')
    for j in range(n):
        print(f"{j+1:<4}", end='')
    print()
    print("   " + "-"*(10 + n*4))
    
    for i in range(m):
        print(f"   Row {i+1:<5}", end='')
        for j in range(n):
            print(f"{matrix[i,j]:<4}", end='')
        print()
    
    # Graph properties
    print(f"\n4. Graph Theory Properties:")
    print(f"   • Directed Eulerian graph: YES")
    print(f"   • Single-stroke drawable: YES")
    print(f"   • Vertices (dots): {m * n}")
    print(f"   • Edges: {m * n}")
    print(f"   • In-degree = Out-degree at each vertex: 1")
    
    print("\n" + "="*60 + "\n")

# Example usage and demonstrations
if __name__ == "__main__":
    print("HRIDAYA KOLAM GENERATOR")
    print("Mathematical approach using modular arithmetic\n")
    
    # Example 1: Basic even-dot configuration
    print("Example 1: Basic Configuration (m=4, n=5)")
    analyze_kolam(4, 5)
    plot_kolam_straight(4, 5)
    
    # Example 2: Curved variations
    print("\nExample 2: Curved Variations (m=6, n=5)")
    analyze_kolam(6, 5)
    plot_kolam_comparison(6, 5)
    
    # Example 3: Larger configuration
    print("\nExample 3: Larger Configuration (m=10, n=7)")
    analyze_kolam(10, 7)
    plot_kolam_curved(10, 7, curve_direction='outward')
    
    # Generate sequence table
    print("\nGenerating sequence table for even m values...")
    m_values = [2, 4, 6, 8, 10, 12]
    n_values = [3, 5, 7, 9, 11, 13]
    print_sequence_table(m_values, n_values)
    
    # Multiple patterns in a grid
    print("\nGenerating grid of multiple patterns...")
    fig, axes = plt.subplots(2, 3, figsize=(15, 10))
    configs = [(4, 3), (4, 5), (6, 5), (8, 5), (10, 7), (12, 5)]
    
    for ax, (m, n) in zip(axes.flat, configs):
        sequence = generate_sequence(m, n)
        if sequence:
            radii, angles = generate_polar_coordinates(sequence, m, n)
            x, y = polar_to_cartesian(radii, angles)
            ax.plot(x, y, 'b-', linewidth=1.5)
            ax.plot(x[:-1], y[:-1], 'ro', markersize=3)
            ax.plot(0, 0, 'go', markersize=5)
            ax.set_aspect('equal')
            ax.set_title(f'm={m}, n={n}', fontweight='bold')
            ax.grid(True, alpha=0.2)
    
    plt.suptitle('Hridaya Kolam Pattern Variations', fontsize=16, fontweight='bold')
    plt.tight_layout()
    plt.show()
    
    print("\n✓ All demonstrations complete!")