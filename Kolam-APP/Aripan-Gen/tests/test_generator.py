import pytest
import numpy as np
import os, sys
# ensure repo root is on sys.path so generator package is importable during tests
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from generator import lattice_nodes_and_index, get_math_rich_field, extract_contours, resample_polyline

def test_lattice_nodes():
    nodes, idx, gs = lattice_nodes_and_index(5)
    assert len(nodes) == 25
    assert idx[(0,0)] >= 0

def test_field_and_contours():
    params = {'grid':7, 'spacing':30, 'sigma':3.0, 'canvas':200, 'sym':4, 'eigen_w':0.6, 'eigen_idx':1, 'harm_w':0.2, 'power':1, 'voronoi_w':0.0, 'jitter':False}
    field, meta = get_math_rich_field(params)
    assert field.shape == (200,200)
    polys = extract_contours(field, level=0.5)
    # polys can be empty for small canvases — ensure code runs and returns a list
    assert isinstance(polys, list)

def test_resample():
    p = np.array([[0,0],[10,0],[10,10]], dtype=float)
    r = resample_polyline(p, 10)
    assert r.shape == (10,2)
