import React from 'react';
import { CheckCircle, XCircle, AlertCircle, MapPin, Sparkles, Download } from 'lucide-react';

export default function ResultsDisplay({ results, onExport }) {
  if (!results) return null;

  const { gemini, mistral, final } = results;
  const typeClass = final.finalType ? final.finalType.toLowerCase().replace(/\s+/g, '-').replace(/\//g, '-') : '';

  return (
    <div className="results-container animate-fadeIn">
      {/* Final Decision Card */}
      <div className={`final-decision-card ${typeClass}`}>
        <div className="decision-header">
          <div className="decision-title-section">
            <h2 className="decision-title">
              {final.agreement ? (
                <CheckCircle className="decision-icon success" />
              ) : (
                <AlertCircle className="decision-icon warning" />
              )}
              <span>
                Final Decision: <span className="decision-type">{final.finalType}</span>
              </span>
            </h2>
            
            {final.regionalInfo && (
              <div className="decision-region">
                <MapPin className="decision-region-icon" />
                <span>{final.regionalInfo.region}</span>
                <span className="decision-emoji">{final.regionalInfo.examples}</span>
              </div>
            )}
          </div>
          
          <button onClick={onExport} className="btn-export">
            <Download className="export-icon" />
            Export
          </button>
        </div>

        {/* Confidence Section */}
        <div className="confidence-section">
          <div className="confidence-header-row">
            <p className="confidence-label">Confidence Level</p>
            <p className="confidence-value">{final.confidence.toFixed(1)}%</p>
          </div>
          <div className="confidence-bar-container">
            <div
              className="confidence-bar-fill"
              style={{ width: `${final.confidence}%` }}
            >
              {final.confidence > 20 && (
                <span className="confidence-bar-text">
                  {final.confidence.toFixed(0)}%
                </span>
              )}
            </div>
          </div>
          <p className="confidence-reasoning">{final.reasoning}</p>
          
          {final.agreement ? (
            <div className="agreement-badge success">
              <CheckCircle className="badge-icon" />
              <span className="badge-text">Both AI systems agree on this classification</span>
            </div>
          ) : (
            <div className="agreement-badge warning">
              <AlertCircle className="badge-icon" />
              <span className="badge-text">AI systems provided different assessments</span>
            </div>
          )}
        </div>

        {/* Detected Features */}
        {final.detectedFeatures && final.detectedFeatures.length > 0 && (
          <div className="features-section">
            <h4 className="features-title">
              <Sparkles className="features-icon" />
              Detected Features
            </h4>
            <div className="features-list">
              {final.detectedFeatures.map((feature, idx) => (
                <span key={idx} className={`feature-badge ${typeClass}`}>
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Pattern Characteristics */}
        {final.characteristics && (
          <div className="characteristics-section">
            <h4 className="characteristics-title">Pattern Characteristics</h4>
            <div className="characteristics-grid">
              <div className="characteristic-card blue">
                <p className="characteristic-label">Has Dots</p>
                <p className="characteristic-value blue">
                  {final.characteristics.hasDots ? '● Yes' : '○ No'}
                </p>
              </div>
              
              {final.characteristics.hasVerticalLines && (
                <div className="characteristic-card red">
                  <p className="characteristic-label">Vertical Lines</p>
                  <p className="characteristic-value red">
                    {final.characteristics.verticalLineCount || 'Yes'}
                  </p>
                </div>
              )}
              
              {final.characteristics.hasLoopKnots && (
                <div className="characteristic-card orange">
                  <p className="characteristic-label">Loop Knots</p>
                  <p className="characteristic-value orange">∞ Yes</p>
                </div>
              )}
              
              {final.characteristics.hasElephants && (
                <div className="characteristic-card green">
                  <p className="characteristic-label">Elephants</p>
                  <p className="characteristic-value green">🐘 Yes</p>
                </div>
              )}
              
              <div className="characteristic-card purple">
                <p className="characteristic-label">Symmetry</p>
                <p className="characteristic-value purple small">
                  {final.characteristics.symmetryType}
                </p>
              </div>
              
              <div className="characteristic-card pink">
                <p className="characteristic-label">Color</p>
                <p className="characteristic-value pink small">
                  {final.characteristics.colorScheme.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Regional Information */}
        {final.regionalInfo && (
          <div className="regional-info-section">
            <h4 className="regional-info-title">{final.regionalInfo.description}</h4>
            <div className="regional-info-grid">
              <div>
                <p className="regional-info-section-title">Unique Features:</p>
                <ul className="regional-info-list">
                  {final.regionalInfo.uniqueFeatures.slice(0, 4).map((feature, idx) => (
                    <li key={idx}>{feature}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="regional-info-section-title">Occasions:</p>
                <p className="regional-info-text">{final.regionalInfo.characteristics.occasions}</p>
                <p className="regional-info-section-title" style={{ marginTop: '0.5rem' }}>Color Usage:</p>
                <p className="regional-info-text">{final.regionalInfo.characteristics.colorUsage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Alternative Possibilities */}
        {final.alternatives && final.alternatives.length > 0 && (
          <div className="alternatives-section">
            <h4 className="alternatives-title">Alternative Possibilities</h4>
            <div className="alternatives-list">
              {final.alternatives.map((alt, idx) => (
                <div key={idx} className="alternative-item">
                  <div className="alternative-content">
                    <span className="alternative-type">{alt.type}</span>
                    <p className="alternative-reason">{alt.reason}</p>
                  </div>
                  <span className="alternative-probability">{alt.probability}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Individual AI Results */}
      <div className="ai-results-grid">
        {/* Gemini Result */}
        <div className="ai-result-card gemini">
          <h3 className="ai-result-header gemini">
            <div className="ai-indicator gemini"></div>
            Gemini AI Analysis
          </h3>
          {gemini ? (
            <div className="ai-result-content">
              <div className="ai-result-classification gemini">
                <p className="ai-classification-type gemini">{gemini.regionalType}</p>
                <p className="ai-classification-confidence gemini">
                  Confidence: {gemini.confidence}%
                </p>
              </div>
              
              <div className="ai-features-section">
                <p className="ai-features-label">Detected Features:</p>
                <div className="ai-features-tags">
                  {gemini.detectedFeatures.slice(0, 5).map((feature, idx) => (
                    <span key={idx} className="ai-feature-tag gemini">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="ai-reasoning-box">
                <p className="ai-reasoning-label">Analysis:</p>
                <p className="ai-reasoning-text">{gemini.reasoning}</p>
              </div>
            </div>
          ) : (
            <p className="ai-error">
              <XCircle className="ai-error-icon" />
              Failed to get response
            </p>
          )}
        </div>

        {/* Mistral Result */}
        <div className="ai-result-card mistral">
          <h3 className="ai-result-header mistral">
            <div className="ai-indicator mistral"></div>
            Mistral AI Analysis
          </h3>
          {mistral ? (
            <div className="ai-result-content">
              <div className="ai-result-classification mistral">
                <p className="ai-classification-type mistral">{mistral.regionalType}</p>
                <p className="ai-classification-confidence mistral">
                  Confidence: {mistral.confidence}%
                </p>
              </div>
              
              <div className="ai-features-section">
                <p className="ai-features-label">Detected Features:</p>
                <div className="ai-features-tags">
                  {mistral.detectedFeatures.slice(0, 5).map((feature, idx) => (
                    <span key={idx} className="ai-feature-tag mistral">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="ai-reasoning-box">
                <p className="ai-reasoning-label">Analysis:</p>
                <p className="ai-reasoning-text">{mistral.reasoning}</p>
              </div>
            </div>
          ) : (
            <p className="ai-error">
              <XCircle className="ai-error-icon" />
              Failed to get response
            </p>
          )}
        </div>
      </div>
    </div>
  );
}