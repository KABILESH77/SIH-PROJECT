import os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from generator import generate_kolam_polylines
import numpy as np


def test_kolam_basic():
    params = {'preset': 'aripan_classic', 'canvas': 400}
    polys, meta = generate_kolam_polylines(params)
    assert isinstance(polys, list)
    assert isinstance(meta, dict)
    assert meta['n_dots'] > 0


def test_kolam_deterministic():
    params = {'preset': 'mithila_flower', 'canvas': 300}
    p1, m1 = generate_kolam_polylines(params)
    p2, m2 = generate_kolam_polylines(params)
    # ensure the polylines are equal (deterministic preset)
    assert len(p1) == len(p2)
    for a,b in zip(p1,p2):
        assert np.allclose(np.array(a), np.array(b))
