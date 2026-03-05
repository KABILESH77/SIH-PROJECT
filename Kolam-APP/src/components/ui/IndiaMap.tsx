import React, { useState, memo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
} from 'react-simple-maps';

// India TopoJSON URL (from public CDN)
const INDIA_TOPO_JSON = 'https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson';

// State name normalization (GeoJSON names may vary)
const stateNameMap: Record<string, string> = {
  'Tamil Nadu': 'Tamil Nadu',
  'Tamilnadu': 'Tamil Nadu',
  'Andhra Pradesh': 'Andhra Pradesh',
  'Telangana': 'Telangana',
  'Punjab': 'Punjab',
  'Haryana': 'Haryana',
  'Uttar Pradesh': 'Uttar Pradesh',
  'Rajasthan': 'Rajasthan',
  'Madhya Pradesh': 'Madhya Pradesh',
  'Bihar': 'Bihar',
  'Uttarakhand': 'Uttarakhand',
  'Uttaranchal': 'Uttarakhand',
  'West Bengal': 'West Bengal',
  'Odisha': 'Odisha',
  'Orissa': 'Odisha',
  'Karnataka': 'Karnataka',
  'Kerala': 'Kerala',
  'Maharashtra': 'Maharashtra',
  'Gujarat': 'Gujarat',
  'Jharkhand': 'Jharkhand',
  'Chhattisgarh': 'Chhattisgarh',
  'Assam': 'Assam',
  'Arunachal Pradesh': 'Arunachal Pradesh',
  'Meghalaya': 'Meghalaya',
  'Manipur': 'Manipur',
  'Mizoram': 'Mizoram',
  'Nagaland': 'Nagaland',
  'Tripura': 'Tripura',
  'Sikkim': 'Sikkim',
  'Goa': 'Goa',
  'Himachal Pradesh': 'Himachal Pradesh',
  'Jammu & Kashmir': 'Jammu & Kashmir',
  'Jammu and Kashmir': 'Jammu & Kashmir',
  'NCT of Delhi': 'Delhi',
  'Delhi': 'Delhi',
};

// State to Rangoli mapping
const stateRangoliMap: Record<string, { rangoli: string; color: string; description: string }> = {
  'Tamil Nadu': { rangoli: 'Sikku Kolam', color: '#dc2626', description: 'Intricate dot-based patterns drawn with rice powder' },
  'Andhra Pradesh': { rangoli: 'Muggu', color: '#ea580c', description: 'Traditional floor art with geometric designs' },
  'Telangana': { rangoli: 'Hridaya Kamalam', color: '#d97706', description: 'Heart lotus patterns symbolizing devotion' },
  'Punjab': { rangoli: 'Chowkpurana', color: '#65a30d', description: 'Square-based geometric floor designs' },
  'Haryana': { rangoli: 'Chowkpurana', color: '#16a34a', description: 'Square-based geometric floor designs' },
  'Uttar Pradesh': { rangoli: 'Chowkpurana', color: '#059669', description: 'Square-based geometric floor designs' },
  'Rajasthan': { rangoli: 'Mandala', color: '#0891b2', description: 'Circular spiritual designs with symmetry' },
  'Madhya Pradesh': { rangoli: 'Mandala', color: '#0284c7', description: 'Circular spiritual designs with symmetry' },
  'Bihar': { rangoli: 'Aripan', color: '#7c3aed', description: 'Ritualistic floor paintings for ceremonies' },
  'Uttarakhand': { rangoli: 'Aipan', color: '#c026d3', description: 'Red and white ceremonial floor art' },
  'West Bengal': { rangoli: 'Alpona', color: '#e11d48', description: 'White rice paste designs on red floors' },
  'Odisha': { rangoli: 'Jhoti Chita', color: '#f59e0b', description: 'White paste drawings on walls and floors' },
  'Karnataka': { rangoli: 'Rangavalli', color: '#10b981', description: 'Colorful geometric floor decorations' },
};

// Highlighted states (states with rangoli traditions)
const highlightedStates = Object.keys(stateRangoliMap);

const normalizeStateName = (name: string): string => {
  return stateNameMap[name] || name;
};

interface IndiaMapProps {
  className?: string;
}

const IndiaMap: React.FC<IndiaMapProps> = ({ className = '' }) => {
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tooltipContent, setTooltipContent] = useState<{
    name: string;
    rangoli: string;
    color: string;
    description: string;
  } | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const handleMouseEnter = (geo: any, event: React.MouseEvent) => {
    const stateName = normalizeStateName(geo.properties.NAME_1 || geo.properties.name || geo.properties.ST_NM || '');
    if (highlightedStates.includes(stateName)) {
      setHoveredState(stateName);
      const data = stateRangoliMap[stateName];
      setTooltipContent({
        name: stateName,
        rangoli: data.rangoli,
        color: data.color,
        description: data.description,
      });
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    setTooltipPosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseLeave = () => {
    setHoveredState(null);
    setTooltipContent(null);
  };

  const getStateColor = (stateName: string, isHovered: boolean) => {
    const normalized = normalizeStateName(stateName);
    if (highlightedStates.includes(normalized)) {
      const color = stateRangoliMap[normalized].color;
      return isHovered ? color : `${color}cc`;
    }
    return '#e5e7eb';
  };

  const getStateStroke = (stateName: string) => {
    const normalized = normalizeStateName(stateName);
    if (highlightedStates.includes(normalized)) {
      return stateRangoliMap[normalized].color;
    }
    return '#9ca3af';
  };

  return (
    <div className={`relative ${className}`} onMouseMove={handleMouseMove}>
      <div className="w-full max-w-4xl mx-auto">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 1000,
            center: [82, 22],
          }}
          style={{ width: '100%', height: 'auto' }}
        >
            <Geographies geography={INDIA_TOPO_JSON}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const stateName = geo.properties.NAME_1 || geo.properties.name || geo.properties.ST_NM || '';
                  const normalizedName = normalizeStateName(stateName);
                  const isHighlighted = highlightedStates.includes(normalizedName);
                  const isHovered = hoveredState === normalizedName;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={(e) => handleMouseEnter(geo, e)}
                      onMouseLeave={handleMouseLeave}
                      style={{
                        default: {
                          fill: getStateColor(stateName, false),
                          stroke: getStateStroke(stateName),
                          strokeWidth: isHighlighted ? 1.5 : 0.5,
                          outline: 'none',
                          transition: 'all 0.2s ease',
                        },
                        hover: {
                          fill: getStateColor(stateName, true),
                          stroke: getStateStroke(stateName),
                          strokeWidth: isHighlighted ? 2.5 : 0.5,
                          outline: 'none',
                          cursor: isHighlighted ? 'pointer' : 'default',
                          filter: isHighlighted ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' : 'none',
                        },
                        pressed: {
                          fill: getStateColor(stateName, true),
                          stroke: getStateStroke(stateName),
                          strokeWidth: 2,
                          outline: 'none',
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
        </ComposableMap>
      </div>

      {/* Tooltip */}
      {tooltipContent && (
        <div
          className="fixed pointer-events-none z-[9999] bg-gray-900 text-white px-5 py-4 rounded-2xl shadow-2xl max-w-xs"
          style={{
            left: tooltipPosition.x + 15,
            top: tooltipPosition.y - 10,
            transform: 'translateY(-50%)',
          }}
        >
          <div className="text-sm font-medium text-gray-400 mb-1">{tooltipContent.name}</div>
          <div className="text-xl font-bold mb-2" style={{ color: tooltipContent.color }}>
            {tooltipContent.rangoli}
          </div>
          <div className="text-sm text-gray-300">{tooltipContent.description}</div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-w-5xl mx-auto px-4">
        {Object.entries(stateRangoliMap).map(([state, { rangoli, color }]) => (
          <div
            key={state}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 cursor-pointer ${
              hoveredState === state 
                ? 'bg-gray-100 border-gray-300 scale-[1.02] shadow-md' 
                : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300'
            }`}
            onMouseEnter={() => setHoveredState(state)}
            onMouseLeave={() => setHoveredState(null)}
          >
            <div
              className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm"
              style={{ backgroundColor: color }}
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs text-gray-500 truncate">{state}</div>
              <div className="text-sm font-semibold text-gray-900 truncate">{rangoli}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(IndiaMap);

