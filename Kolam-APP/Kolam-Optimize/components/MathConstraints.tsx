    import React, { useState } from 'react';
import { Calculator, Grid3x3, Flower2, Sparkles } from 'lucide-react';
import { MathematicalConstraints, SymmetryType } from '../types';

interface MathConstraintsProps {
  onApply: (constraints: MathematicalConstraints) => void;
  isProcessing: boolean;
}

export const MathConstraints: React.FC<MathConstraintsProps> = ({ onApply, isProcessing }) => {
  const [dotCount, setDotCount] = useState<number>(25);
  const [gridSize, setGridSize] = useState<string>('5x5');
  const [symmetryType, setSymmetryType] = useState<SymmetryType>('radial');
  const [petalCount, setPetalCount] = useState<number>(8);

  const handleApply = () => {
    onApply({
      dotCount,
      gridSize,
      symmetryType,
      petalCount,
    });
  };

  const symmetryOptions: { value: SymmetryType; label: string }[] = [
    { value: 'radial', label: 'Radial' },
    { value: 'mirror', label: 'Mirror' },
    { value: 'reflection', label: 'Reflection' },
    { value: 'rotational-90', label: 'Rotational 90°' },
    { value: 'rotational-180', label: 'Rotational 180°' },
    { value: 'rotational-360', label: 'Rotational 360°' },
    { value: 'fourfold', label: 'Fourfold' },
    { value: 'eightfold', label: 'Eightfold' },
    { value: 'custom', label: 'Custom' },
  ];

  const commonGridSizes = ['3x3', '5x5', '7x7', '8x8', '9x9', '5x3', '7x5', '8x8-diagonal'];

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-sm border border-indigo-200 p-6 mt-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
          <Calculator className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">Mathematical Reconstruction</h3>
          <p className="text-sm text-slate-600">Apply precise constraints to regenerate the Kolam</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dot Count */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Grid3x3 className="w-4 h-4 text-indigo-600" />
            Total Dot Count
          </label>
          <input
            type="number"
            value={dotCount}
            onChange={(e) => setDotCount(parseInt(e.target.value) || 0)}
            min="1"
            max="1000"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            disabled={isProcessing}
          />
          <p className="text-xs text-slate-500">Number of dots in the grid (e.g., 25 for 5x5)</p>
        </div>

        {/* Grid Size */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Grid3x3 className="w-4 h-4 text-indigo-600" />
            Grid Size
          </label>
          <select
            value={gridSize}
            onChange={(e) => setGridSize(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none bg-white"
            disabled={isProcessing}
          >
            {commonGridSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={gridSize}
            onChange={(e) => setGridSize(e.target.value)}
            placeholder="Custom (e.g., 6x4)"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
            disabled={isProcessing}
          />
        </div>

        {/* Symmetry Type */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Symmetry Type
          </label>
          <select
            value={symmetryType}
            onChange={(e) => setSymmetryType(e.target.value as SymmetryType)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none bg-white"
            disabled={isProcessing}
          >
            {symmetryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500">Type of symmetry to enforce</p>
        </div>

        {/* Petal Count */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Flower2 className="w-4 h-4 text-indigo-600" />
            Petal Count
          </label>
          <input
            type="number"
            value={petalCount}
            onChange={(e) => setPetalCount(parseInt(e.target.value) || 0)}
            min="1"
            max="100"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            disabled={isProcessing}
          />
          <p className="text-xs text-slate-500">Number of loops/petals in the design</p>
        </div>
      </div>

      {/* Apply Button */}
      <button
        onClick={handleApply}
        disabled={isProcessing || dotCount < 1 || petalCount < 1}
        className={`
          mt-6 w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-200
          ${
            isProcessing || dotCount < 1 || petalCount < 1
              ? 'bg-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
          }
        `}
      >
        {isProcessing ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⚙️</span> Reconstructing...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Calculator className="w-5 h-5" />
            Apply Mathematical Constraints
          </span>
        )}
      </button>
    </div>
  );
};
