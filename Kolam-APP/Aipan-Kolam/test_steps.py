"""
Quick test to verify step-by-step generation is working
"""
from app import AipanDashboard

# Test configuration
config = {
    'pattern_type': 'mandala',
    'background_color': '#8B0000',
    'outer_border': True,
    'outer_radius': 0.95,
    'outer_dots': True,
    'outer_dot_count': 20,
    'zigzag_border': True,
    'zigzag_inner': 0.82,
    'zigzag_outer': 0.88,
    'zigzag_count': 12,
    'lotus_petals': True,
    'petal_symmetry': 8,
    'petal_inner_radius': 0.35,
    'petal_outer_radius': 0.55,
    'spirals': False,
    'central_symbol': 'hexagram',
    'symbol_size': 0.22,
    'footprints': True,
    'inner_dots': True
}

dashboard = AipanDashboard()
print("Generating Aipan art with step tracking...")
result = dashboard.generate_aipan(config)

print(f"\n✅ Generation complete!")
print(f"📊 Total drawing steps: {result['total_steps']}")
print(f"📐 Total operations: {len(result['operations'])}")
print(f"\n🎬 Steps captured:")
for i, step in enumerate(result['drawing_steps'][:5], 1):  # Show first 5
    print(f"  Step {i}: {step['operation']['type']} - {step['operation']['description']}")

if len(result['drawing_steps']) > 5:
    print(f"  ... and {len(result['drawing_steps']) - 5} more steps")
