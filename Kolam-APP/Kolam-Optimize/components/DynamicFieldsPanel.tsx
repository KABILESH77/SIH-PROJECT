import React from 'react';
import { KolamFieldSchema, DynamicField } from '../types';

interface DynamicFieldsPanelProps {
  fieldSchema: KolamFieldSchema | null;
  values: Record<string, any>;
  onChange: (fieldName: string, value: any) => void;
}

export const DynamicFieldsPanel: React.FC<DynamicFieldsPanelProps> = ({
  fieldSchema,
  values,
  onChange,
}) => {
  if (!fieldSchema) return null;

  const renderField = (field: DynamicField, isOptional: boolean = false) => {
    const currentValue = values[field.name];

    // Number input
    if (field.type === 'number') {
      return (
        <div key={field.name} className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            {isOptional && <span className="text-gray-400 ml-1">(optional)</span>}
          </label>
          <input
            type="number"
            value={currentValue || ''}
            onChange={(e) => onChange(field.name, parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder={field.recommendedRange || 'Enter value'}
          />
          {field.recommendedRange && (
            <p className="text-xs text-gray-500">Recommended: {field.recommendedRange}</p>
          )}
        </div>
      );
    }

    // Boolean input
    if (field.type === 'boolean') {
      return (
        <div key={field.name} className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={currentValue || false}
            onChange={(e) => onChange(field.name, e.target.checked)}
            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
          />
          <label className="text-sm font-medium text-gray-700">
            {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            {isOptional && <span className="text-gray-400 ml-1">(optional)</span>}
          </label>
        </div>
      );
    }

    // String input with allowed values (dropdown)
    if (field.type === 'string' && field.allowedValues) {
      return (
        <div key={field.name} className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            {isOptional && <span className="text-gray-400 ml-1">(optional)</span>}
          </label>
          <select
            value={currentValue || ''}
            onChange={(e) => onChange(field.name, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">Select...</option>
            {field.allowedValues.map((val) => (
              <option key={String(val)} value={String(val)}>
                {String(val)}
              </option>
            ))}
          </select>
        </div>
      );
    }

    // String input without restrictions
    if (field.type === 'string') {
      return (
        <div key={field.name} className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            {isOptional && <span className="text-gray-400 ml-1">(optional)</span>}
          </label>
          <input
            type="text"
            value={currentValue || ''}
            onChange={(e) => onChange(field.name, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder={field.recommendedRange || 'Enter value'}
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-100 rounded-xl p-6 shadow-lg border border-purple-200">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-purple-600 rounded-lg">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">
            {fieldSchema.kolamType} Controls
          </h3>
          <p className="text-sm text-gray-600">Customize your kolam parameters</p>
        </div>
      </div>

      {/* Required Fields */}
      <div className="space-y-4 mb-6">
        <h4 className="text-sm font-semibold text-purple-700 uppercase tracking-wide">
          Required Parameters
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fieldSchema.fields.required.map((field) => renderField(field, false))}
        </div>
      </div>

      {/* Optional Fields */}
      {fieldSchema.fields.optional && fieldSchema.fields.optional.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-purple-200">
          <h4 className="text-sm font-semibold text-purple-700 uppercase tracking-wide">
            Optional Enhancements
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fieldSchema.fields.optional.map((field) => renderField(field, true))}
          </div>
        </div>
      )}

      {/* Universal Fields - Center Symbol */}
      {fieldSchema.fields.universal?.center_symbol && (
        <div className="space-y-4 pt-4 border-t border-purple-200 mt-6">
          <h4 className="text-sm font-semibold text-purple-700 uppercase tracking-wide flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            Center Symbol (Universal)
          </h4>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Add Symbol in Center
            </label>
            <select
              value={values.center_symbol || 'none'}
              onChange={(e) => onChange('center_symbol', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {fieldSchema.fields.universal.center_symbol.allowedValues.map((val) => (
                <option key={val} value={val}>
                  {val === 'none' ? '🚫 None' : 
                   val === 'swastik' ? '卍 Swastik' :
                   val === 'om' ? 'ॐ Om' :
                   val === 'rama_feet' ? '🦶 Rama Feet' : val}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500">Sacred symbol to place at the center of the kolam</p>
          </div>
        </div>
      )}
    </div>
  );
};
