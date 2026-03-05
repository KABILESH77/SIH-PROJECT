import React from 'react';
import { Info, MapPin } from 'lucide-react';
import { REGIONAL_PATTERNS } from '../data/regionalPatterns';

export default function RegionalTypeInfo() {
  const getClassName = (type) => {
    return type.toLowerCase().replace(/\s+/g, '-').replace(/\//g, '-');
  };

  return (
    <div className="info-container">
      <h3 className="info-header">
        <Info className="info-icon" />
        Regional Pattern Types
      </h3>
      
      <div className="info-list">
        {Object.entries(REGIONAL_PATTERNS).map(([type, info]) => (
          <div key={type} className={`info-item ${getClassName(type)}`}>
            <div className="info-item-header">
              <h4 className="info-item-title">{type}</h4>
              <span className="info-item-emoji">{info.examples}</span>
            </div>
            
            <div className="info-item-region">
              <MapPin className="region-icon" />
              <span>{info.region}</span>
            </div>
            
            <p className="info-item-description">{info.description}</p>
            
            <div className="info-item-features">
              <p className="info-item-features-title">Key Features:</p>
              <ul className="info-item-features-list">
                {info.uniqueFeatures.slice(0, 3).map((feature, idx) => (
                  <li key={idx}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      
      <div className="info-note">
        <p className="info-note-text">
          <strong>How it works:</strong> Your image is analyzed by Gemini and Mistral AI. 
          Each identifies unique regional features, then results are compared for the most accurate classification.
        </p>
      </div>
    </div>
  );
}