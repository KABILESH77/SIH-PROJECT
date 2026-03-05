import React from 'react';
import { BarChart3, Grid3x3, Circle, Layers, Move } from 'lucide-react';

interface MathematicalPatternDisplayProps {
  kolamType: string;
  fieldValues: Record<string, any>;
}

export const MathematicalPatternDisplay: React.FC<MathematicalPatternDisplayProps> = ({
  kolamType,
  fieldValues
}) => {
  // Extract mathematical properties from field values
  const getSymmetryType = () => {
    if (fieldValues.symmetry_type) return fieldValues.symmetry_type;
    if (fieldValues.rotational_symmetry) return 'Rotational';
    if (fieldValues.radial_symmetry_axes) return `Radial (${fieldValues.radial_symmetry_axes} axes)`;
    return 'Bilateral';
  };

  const getGridInfo = () => {
    if (fieldValues.dot_grid_rows && fieldValues.dot_grid_columns) {
      return `${fieldValues.dot_grid_rows} × ${fieldValues.dot_grid_columns}`;
    }
    if (fieldValues.grid_size) return `${fieldValues.grid_size} × ${fieldValues.grid_size}`;
    return 'Variable';
  };

  const getComplexityScore = () => {
    let score = 0;
    
    // Add points for various complexity factors
    if (fieldValues.petal_count) score += Math.min(fieldValues.petal_count / 2, 5);
    if (fieldValues.layer_count) score += fieldValues.layer_count;
    if (fieldValues.concentric_circles) score += fieldValues.concentric_circles;
    if (fieldValues.dot_count) score += Math.min(fieldValues.dot_count / 10, 5);
    if (fieldValues.intricacy_level) {
      const intricacyMap: Record<string, number> = { 'simple': 2, 'moderate': 5, 'complex': 8, 'intricate': 10 };
      score += intricacyMap[fieldValues.intricacy_level] || 5;
    }
    
    return Math.min(Math.round(score), 10);
  };

  const getMathematicalProperties = () => {
    const properties: Array<{ label: string; value: string; icon: React.ReactNode }> = [];

    // Pattern Type
    properties.push({
      label: 'Pattern Type',
      value: kolamType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      icon: <BarChart3 className="w-4 h-4" />
    });

    // Symmetry
    properties.push({
      label: 'Symmetry',
      value: getSymmetryType(),
      icon: <Circle className="w-4 h-4" />
    });

    // Grid/Dot Configuration
    properties.push({
      label: 'Grid Configuration',
      value: getGridInfo(),
      icon: <Grid3x3 className="w-4 h-4" />
    });

    // Layers/Complexity
    if (fieldValues.layer_count || fieldValues.concentric_circles) {
      properties.push({
        label: 'Layers',
        value: String(fieldValues.layer_count || fieldValues.concentric_circles),
        icon: <Layers className="w-4 h-4" />
      });
    }

    // Geometric Elements
    if (fieldValues.petal_count) {
      properties.push({
        label: 'Petals/Elements',
        value: String(fieldValues.petal_count),
        icon: <Move className="w-4 h-4" />
      });
    }

    return properties;
  };

  const complexityScore = getComplexityScore();
  const properties = getMathematicalProperties();

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-indigo-600" />
        Mathematical Pattern Analysis
      </h3>

      {/* Properties Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {properties.map((prop, index) => (
          <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              {prop.icon}
              <span className="text-xs font-medium text-gray-500">{prop.label}</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">{prop.value}</p>
          </div>
        ))}
      </div>

      {/* Complexity Indicator */}
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Pattern Complexity</span>
          <span className="text-lg font-bold text-indigo-600">{complexityScore}/10</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${complexityScore * 10}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {complexityScore <= 3 && 'Simple geometric pattern'}
          {complexityScore > 3 && complexityScore <= 6 && 'Moderate complexity with balanced elements'}
          {complexityScore > 6 && complexityScore <= 8 && 'Complex pattern with intricate details'}
          {complexityScore > 8 && 'Highly intricate design with advanced geometry'}
        </p>
      </div>

      {/* Additional Parameters */}
      {Object.keys(fieldValues).length > 0 && (
        <div className="mt-4 pt-4 border-t border-blue-200">
          <p className="text-xs font-medium text-gray-600 mb-2">Additional Parameters:</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(fieldValues).slice(0, 8).map(([key, value]) => (
              <span 
                key={key}
                className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full"
              >
                {key.replace(/_/g, ' ')}: {String(value)}
              </span>
            ))}
            {Object.keys(fieldValues).length > 8 && (
              <span className="text-xs text-gray-500 italic">
                +{Object.keys(fieldValues).length - 8} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
