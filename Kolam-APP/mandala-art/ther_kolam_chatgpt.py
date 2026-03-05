import numpy as np
import matplotlib.pyplot as plt
from math import sin, cos, pi

def draw_wheel(ax, center, radius):
    """Draw a wheel: a circle with radial spokes."""
    circle = plt.Circle(center, radius, fill=False, color='brown', lw=2)
    ax.add_patch(circle)
    # Draw radial spokes
    for i in range(12):
        theta = 2*pi * i / 12
        x_end = center[0] + radius*cos(theta)
        y_end = center[1] + radius*sin(theta)
        ax.plot([center[0], x_end], [center[1], y_end], color='brown', lw=1)

def draw_lamp(ax, center, size=0.3):
    """Draw a hanging lamp: small circle with a vertical chain and tassel lines."""
    # Lamp body
    lamp = plt.Circle(center, size, fill=False, color='brown', lw=1)
    ax.add_patch(lamp)
    # Vertical chain line above lamp
    ax.plot([center[0], center[0]], [center[1]+size, center[1]+size*3],
            color='brown', lw=1)
    # Tassel lines below lamp
    num_strands = 5
    for i in range(num_strands):
        angle = pi/2 + (i - (num_strands-1)/2)*(pi/num_strands)
        x_end = center[0] + (size*0.5) * cos(angle)
        y_end = center[1] - size - (size*0.5) * sin(angle)
        ax.plot([center[0], x_end], [center[1]-size, y_end],
                color='brown', lw=1)

def draw_flag(ax, base, height, width=0.5):
    """Draw a flag on top of the chariot."""
    pole_x, pole_y = base
    pole_top_y = pole_y + height
    # Pole
    ax.plot([pole_x, pole_x], [pole_y, pole_top_y], color='brown', lw=2)
    # Triangular flag
    flag_left = (pole_x, pole_top_y)
    flag_right = (pole_x + width, pole_top_y - width/2)
    flag_bottom = (pole_x, pole_top_y - width)
    ax.add_patch(plt.Polygon([flag_left, flag_right, flag_bottom], 
                              color='orange'))

def draw_sun_lotus(ax, base_y):
    """Draw the sun symbol and lotus base at the given base height."""
    # Sun (circle with rays)
    sun_center = (0, base_y + 1.5)
    sun_radius = 0.5
    sun = plt.Circle(sun_center, sun_radius, fill=False, color='orange', lw=2)
    ax.add_patch(sun)
    for i in range(12):
        theta = 2*pi * i / 12
        x_end = sun_center[0] + sun_radius*1.5 * cos(theta)
        y_end = sun_center[1] + sun_radius*1.5 * sin(theta)
        ax.plot([sun_center[0], x_end], [sun_center[1], y_end],
                color='orange', lw=1)

    # Lotus base (a semi-circular arc and petal lines)
    lotus_center = (0, base_y + 0.5)
    lotus_radius = 1.0
    theta = np.linspace(0, pi, 100)
    x = lotus_center[0] + lotus_radius * np.cos(theta)
    y = lotus_center[1] + lotus_radius * np.sin(theta)
    ax.plot(x, y, color='purple', lw=2)
    # Add a few radial "petal" lines above the lotus
    for i in range(5):
        angle = pi * (i/4)  # evenly spaced angles over the semi-circle
        petal_tip = (lotus_center[0] + lotus_radius*0.5*np.cos(angle),
                     lotus_center[1] + lotus_radius*0.5*np.sin(angle))
        ax.plot([petal_tip[0], sun_center[0]],
                [petal_tip[1], sun_center[1]-sun_radius],
                color='purple', lw=1)

def draw_chariot_design(scale=1.0):
    """Draw the full chariot kolam pattern at the given scale."""
    wheel_radius = 3.0 * scale
    base_y = wheel_radius  # top of wheels
    pillar_top_y = base_y + 6.0*scale
    roof_peak_y = pillar_top_y + 3.0*scale
    pillar_x = 3.0 * scale

    fig, ax = plt.subplots(figsize=(6,6))
    ax.set_aspect('equal')

    # Wheels
    draw_wheel(ax, (-4.0*scale, 0), wheel_radius)
    draw_wheel(ax, ( 4.0*scale, 0), wheel_radius)

    # Chariot base line (connecting wheel tops)
    ax.plot([-4.0*scale, 4.0*scale], [base_y, base_y],
            color='brown', lw=3)
    # Pillars
    ax.plot([-pillar_x, -pillar_x], [base_y, pillar_top_y],
            color='brown', lw=3)
    ax.plot([ pillar_x,  pillar_x], [base_y, pillar_top_y],
            color='brown', lw=3)
    # Top beam
    ax.plot([-pillar_x, pillar_x], [pillar_top_y, pillar_top_y],
            color='brown', lw=3)
    # Roof triangle
    ax.plot([-pillar_x, 0], [pillar_top_y, roof_peak_y], color='brown', lw=3)
    ax.plot([ pillar_x, 0], [pillar_top_y, roof_peak_y], color='brown', lw=3)

    # Kolam loops in body (symmetric figure-8)
    t = np.linspace(0, np.pi, 300)
    x_right = 2.0 * scale * np.sin(t)
    y_loop = pillar_top_y + np.sin(2*t)
    x_left = -2.0 * scale * np.sin(t)
    y_loop_left = pillar_top_y + np.sin(2*t)
    ax.plot(x_right, y_loop, color='brown', lw=2)
    ax.plot(x_left,  y_loop_left, color='brown', lw=2)

    # Lamps (top and bottom corners)
    draw_lamp(ax, (-pillar_x+0.5*scale, pillar_top_y-1.0*scale))
    draw_lamp(ax, ( pillar_x-0.5*scale, pillar_top_y-1.0*scale))
    draw_lamp(ax, (-pillar_x+0.5*scale, base_y+1.0*scale))
    draw_lamp(ax, ( pillar_x-0.5*scale, base_y+1.0*scale))

    # Sun and lotus
    draw_sun_lotus(ax, base_y)

    # Flag on top
    draw_flag(ax, (0, roof_peak_y), height=2.0*scale, width=0.7*scale)

    ax.axis('off')
    plt.show()

# Example: draw at default scale
draw_chariot_design(scale=1.0)
