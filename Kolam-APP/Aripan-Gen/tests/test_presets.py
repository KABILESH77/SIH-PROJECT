import os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from generator import get_math_rich_field
import numpy as np


def test_preset_deterministic():
    params = {'preset': 'mithila_flower', 'canvas': 200, 'resample': 120}
    field1, meta1 = get_math_rich_field(params)
    field2, meta2 = get_math_rich_field(params)
    # fields should be identical when preset disables randomness
    assert np.allclose(field1, field2)
    assert meta1['params']['preset'] == 'mithila_flower'

def test_other_preset():
    p = {'preset': 'aripan_classic', 'canvas': 200}
    f, m = get_math_rich_field(p)
    assert 'n_nodes' in m
