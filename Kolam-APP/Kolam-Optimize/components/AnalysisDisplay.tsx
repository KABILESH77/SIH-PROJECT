import React from 'react';
import { Scan, Grid3x3, Flower2, Layers, Sparkles, CircleDot } from 'lucide-react';
import { KolamAnalysisResult } from '../types';

interface AnalysisDisplayProps {
  analysis: KolamAnalysisResult;
}

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis }) => {
  const { kolamType, detectedInputs } = analysis;

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl shadow-sm border border-purple-200 p-6 mt-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
          <Scan className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">AI Analysis Results</h3>
          <p className="text-sm text-slate-600">Detected geometric parameters</p>
        </div>
      </div>

      {/* Kolam Type Badge */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-full font-semibold text-sm shadow-md">
          <Sparkles className="w-4 h-4" />
          Kolam Type: {kolamType}
        </div>
      </div>

      {/* Parameter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Symmetry Info */}
        {detectedInputs.radial_symmetry_count && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <CircleDot className="w-4 h-4" />
              Radial Symmetry
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.radial_symmetry_count}-fold</p>
          </div>
        )}

        {detectedInputs.rotational_symmetry_degrees && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Sparkles className="w-4 h-4" />
              Rotational Symmetry
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.rotational_symmetry_degrees}°</p>
          </div>
        )}

        {/* Dot Grid Info */}
        {detectedInputs.dot_count_total && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Grid3x3 className="w-4 h-4" />
              Total Dots
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.dot_count_total}</p>
          </div>
        )}

        {detectedInputs.grid_type && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Grid3x3 className="w-4 h-4" />
              Grid Type
            </div>
            <p className="text-lg font-bold text-slate-900 capitalize">{detectedInputs.grid_type}</p>
          </div>
        )}

        {detectedInputs.grid_rows && detectedInputs.grid_columns && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Grid3x3 className="w-4 h-4" />
              Grid Size
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.grid_rows}×{detectedInputs.grid_columns}</p>
          </div>
        )}

        {/* Petal & Layer Info */}
        {detectedInputs.number_of_petals && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Flower2 className="w-4 h-4" />
              Petals
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.number_of_petals}</p>
          </div>
        )}

        {detectedInputs.number_of_layers && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Layers className="w-4 h-4" />
              Layers
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.number_of_layers}</p>
          </div>
        )}

        {/* Line Style */}
        {detectedInputs.line_style && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Sparkles className="w-4 h-4" />
              Line Style
            </div>
            <p className="text-lg font-bold text-slate-900 capitalize">{detectedInputs.line_style}</p>
          </div>
        )}

        {detectedInputs.smoothness_level !== undefined && (
          <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
              <Sparkles className="w-4 h-4" />
              Smoothness
            </div>
            <p className="text-2xl font-bold text-slate-900">{detectedInputs.smoothness_level}%</p>
          </div>
        )}
      </div>

      {/* Additional Details */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        {detectedInputs.bilateral_symmetry && (
          <div className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg text-xs font-medium text-center">
            ✓ Bilateral Symmetry
          </div>
        )}
        {detectedInputs.scallop_edges_present && (
          <div className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg text-xs font-medium text-center">
            ✓ Scallop Edges
          </div>
        )}
        {detectedInputs.outer_border && (
          <div className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg text-xs font-medium text-center">
            ✓ Outer Border
          </div>
        )}
        {detectedInputs.zigzag_border && (
          <div className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg text-xs font-medium text-center">
            ✓ Zigzag Border
          </div>
        )}
        {detectedInputs.central_symbol && detectedInputs.central_symbol !== 'none' && (
          <div className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg text-xs font-medium text-center">
            Central: {detectedInputs.central_symbol}
          </div>
        )}
        {detectedInputs.closure && (
          <div className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg text-xs font-medium text-center">
            {detectedInputs.closure}
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-slate-500 text-center">
        These parameters were automatically detected and will be used to guide reconstruction
      </p>
    </div>
  );
};
