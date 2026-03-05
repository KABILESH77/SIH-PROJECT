# Hridaya Kolam Generator

A mathematical generator for Hridaya Kolam patterns using modular arithmetic.

## Project Structure

- `kolam_generator.py`: Python script for generating and plotting Kolam patterns using matplotlib.
- `react-app/`: React frontend for interactive Kolam generation and visualization.

## Python Backend

The Python script provides:
- Mathematical sequence generation using modular arithmetic
- Plotting functions for straight and curved connections
- Analysis tools for Kolam properties
- Comparison plots and sequence tables

### Requirements
- numpy
- matplotlib

### Usage
```bash
python kolam_generator.py
```

## React Frontend

The React app provides an interactive web interface for:
- Adjusting parameters (m, n)
- Choosing connection styles (straight, outward, inward)
- Viewing mathematical details and matrices
- Preset configurations

### Setup
```bash
cd react-app
npm install
npm run dev
```

## Mathematical Background

Hridaya Kolam patterns are generated using:
- m: number of dots per arm (even)
- n: number of arms (coprime to m)
- Sequence: a₀ = m, aₖ = (k × n) mod m
- Forms an Eulerian circuit for single-stroke drawing