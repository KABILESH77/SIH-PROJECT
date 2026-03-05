/**
 * Graph Theory Analysis Panel
 * Displays mathematical insights about the generated kolam
 */

import { GraphAnalysis } from './utils/graphTheoryAnalyzer';
import React from 'react';

interface KolamAnalysisPanelProps {
  analysis: GraphAnalysis | null;
}

export const KolamAnalysisPanel: React.FC<KolamAnalysisPanelProps> = ({ analysis }) => {
  if (!analysis) {
    return (
      <div className="p-6 rounded-lg shadow-lg border-2 border-[#404040]" style={{ backgroundColor: '#1a1a1a' }}>
        <h2 className="text-xl font-bold text-[#DAA520] mb-4">GRAPH THEORY ANALYSIS</h2>
        <p className="text-[#888]">Generate a kolam to see analysis</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg shadow-lg border-2 border-[#404040] max-h-[800px] overflow-y-auto" style={{ backgroundColor: '#1a1a1a' }}>
      <h2 className="text-xl font-bold text-[#DAA520] mb-4">GRAPH THEORY ANALYSIS</h2>
      
      {/* Basic Properties */}
      <div className="mb-4">
        <h3 className="font-bold text-[#DAA520] mb-2">BASIC PROPERTIES:</h3>
        <ul className="text-sm text-[#f0f0f0] space-y-1">
          <li><strong className="text-[#DAA520]">Nodes (dots):</strong> {analysis.basicProperties.nodes}</li>
          <li><strong className="text-[#DAA520]">Edges (connections):</strong> {analysis.basicProperties.edges}</li>
          <li><strong className="text-[#DAA520]">Graph density:</strong> {analysis.basicProperties.graphDensity}</li>
          <li><strong className="text-[#DAA520]">Connected:</strong> {analysis.basicProperties.connected ? 'Yes' : 'No'}</li>
          <li><strong className="text-[#DAA520]">Components:</strong> {analysis.basicProperties.components}</li>
        </ul>
      </div>

      {/* Eulerian Properties */}
      <div className="mb-4">
        <h3 className="font-bold text-[#DAA520] mb-2">EULERIAN PROPERTIES:</h3>
        <ul className="text-sm text-[#f0f0f0] space-y-1">
          <li><strong className="text-[#DAA520]">Type:</strong> {analysis.eulerianProperties.type}</li>
          <li><strong className="text-[#DAA520]">Single stroke possible:</strong> {analysis.eulerianProperties.singleStrokePossible ? 'Yes' : 'No'}</li>
        </ul>
      </div>

      {/* Degree Analysis */}
      <div className="mb-4">
        <h3 className="font-bold text-[#DAA520] mb-2">DEGREE ANALYSIS:</h3>
        <ul className="text-sm text-[#f0f0f0] space-y-1">
          <li><strong className="text-[#DAA520]">Average degree:</strong> {analysis.degreeAnalysis.averageDegree}</li>
          <li><strong className="text-[#DAA520]">Max degree:</strong> {analysis.degreeAnalysis.maxDegree}</li>
          <li><strong className="text-[#DAA520]">Min degree:</strong> {analysis.degreeAnalysis.minDegree}</li>
          <li>
            <strong className="text-[#DAA520]">Degree sequence:</strong> [
            {analysis.degreeAnalysis.degreeSequence.slice(0, 10).join(', ')}
            {analysis.degreeAnalysis.degreeSequence.length > 10 ? '...' : ''}
            ]
          </li>
        </ul>
      </div>

      {/* Symmetries */}
      <div className="mb-4">
        <h3 className="font-bold text-[#DAA520] mb-2">SYMMETRIES DETECTED:</h3>
        <ul className="text-sm text-[#f0f0f0]">
          {analysis.symmetries.map((sym, idx) => (
            <li key={idx}>{sym}</li>
          ))}
        </ul>
      </div>

      {/* Coloring */}
      <div className="mb-4">
        <h3 className="font-bold text-[#DAA520] mb-2">COLORING:</h3>
        <ul className="text-sm text-[#f0f0f0] space-y-1">
          <li><strong className="text-[#DAA520]">Chromatic number:</strong> {analysis.coloring.chromaticNumber}</li>
        </ul>
      </div>

      {/* Planarity */}
      <div className="mb-4">
        <h3 className="font-bold text-[#DAA520] mb-2">PLANARITY:</h3>
        <ul className="text-sm text-[#f0f0f0] space-y-1">
          <li><strong className="text-[#DAA520]">Planar graph:</strong> {analysis.planarity.planarGraph ? 'Yes' : 'No'}</li>
        </ul>
      </div>
    </div>
  );
};


