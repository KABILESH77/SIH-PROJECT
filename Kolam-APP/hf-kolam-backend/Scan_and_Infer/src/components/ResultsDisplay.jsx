import React from 'react';
import { CheckCircle, AlertCircle, XCircle, MapPin, Sparkles, Download, AlertTriangle } from 'lucide-react';

export default function ResultsDisplay({ results, onExport }) {
  if (!results) return null;

  const { final } = results;

  // Handle NOT_KOLAM case - when image is not a Kolam pattern
  if (final.finalType === 'NOT_KOLAM' || final.isKolam === false) {
    return (
      <div className="results-container animate-fadeIn">
        <div className="final-decision-card" style={{ borderTopColor: '#ef4444' }}>
          <div className="decision-header">
            <div className="decision-title-section">
              <h2 className="decision-title">
                <XCircle className="decision-icon" style={{ color: '#ef4444' }} />
                <span style={{ color: '#ef4444' }}>Not a Kolam Pattern</span>
              </h2>
            </div>
          </div>

          <div className="confidence-section">
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              <AlertTriangle className="alert-icon" />
              <div>
                <p className="alert-title">Invalid Image Detected</p>
                <p className="alert-message">{final.reasoning}</p>
              </div>
            </div>

            <div style={{ 
              background: '#fef2f2', 
              borderRadius: 'var(--border-radius-xl)', 
              padding: '1.5rem',
              border: '2px solid #fca5a5',
              marginBottom: '1rem'
            }}>
              <h4 style={{ 
                fontWeight: 'bold', 
                marginBottom: '0.75rem', 
                color: '#991b1b',
                fontSize: '1.125rem'
              }}>
                ✋ Please upload an image containing:
              </h4>
              <ul style={{ 
                listStyle: 'disc', 
                listStylePosition: 'inside', 
                color: '#7f1d1d',
                fontSize: '0.875rem',
                lineHeight: '1.8',
                paddingLeft: '1rem'
              }}>
                <li>Traditional Indian floor art (Kolam/Rangoli/Alpana)</li>
                <li>Geometric patterns with dots, lines, or curves</li>
                <li>Symmetrical designs drawn on floor or ground</li>
                <li>Cultural or ritual decorative patterns</li>
                <li>Hand-drawn traditional motifs</li>
              </ul>
            </div>

            <div style={{ 
              padding: '1.25rem', 
              background: 'var(--gray-50)', 
              borderRadius: 'var(--border-radius-lg)',
              border: '1px solid var(--gray-200)'
            }}>
              <p style={{ 
                fontSize: '0.875rem', 
                color: 'var(--gray-700)',
                fontWeight: '600',
                marginBottom: '0.75rem'
              }}>
                <strong>Examples of valid Kolam patterns:</strong>
              </p>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                gap: '1rem', 
                marginTop: '0.75rem'
              }}>
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: '#dbeafe',
                  borderRadius: 'var(--border-radius)',
                  border: '2px solid #93c5fd'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>🦉</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#1e40af' }}>Alpana</div>
                  <div style={{ fontSize: '0.65rem', color: '#3b82f6' }}>West Bengal</div>
                </div>
                
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: '#ede9fe',
                  borderRadius: 'var(--border-radius)',
                  border: '2px solid #c4b5fd'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>🔯</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b21a8' }}>Aripan</div>
                  <div style={{ fontSize: '0.65rem', color: '#8b5cf6' }}>Bihar</div>
                </div>
                
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: '#fee2e2',
                  borderRadius: 'var(--border-radius)',
                  border: '2px solid #fca5a5'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>|||||</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#991b1b' }}>Aipan</div>
                  <div style={{ fontSize: '0.65rem', color: '#dc2626' }}>Uttarakhand</div>
                </div>
                
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: '#d1fae5',
                  borderRadius: 'var(--border-radius)',
                  border: '2px solid #6ee7b7'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>🐘</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#065f46' }}>Jhoti</div>
                  <div style={{ fontSize: '0.65rem', color: '#059669' }}>Odisha</div>
                </div>
                
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: '#fed7aa',
                  borderRadius: 'var(--border-radius)',
                  border: '2px solid #fb923c'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>∞</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#9a3412' }}>Muggu</div>
                  <div style={{ fontSize: '0.65rem', color: '#ea580c' }}>Andhra Pradesh</div>
                </div>
                
                <div style={{
                  textAlign: 'center',
                  padding: '0.75rem',
                  background: '#fce7f3',
                  borderRadius: 'var(--border-radius)',
                  border: '2px solid #f9a8d4'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>• • •</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#9f1239' }}>Kolam</div>
                  <div style={{ fontSize: '0.65rem', color: '#db2777' }}>Tamil Nadu</div>
                </div>
              </div>
            </div>

            <div style={{
              marginTop: '1rem',
              padding: '1rem',
              background: '#fef3c7',
              borderRadius: 'var(--border-radius-lg)',
              border: '1px solid #fbbf24'
            }}>
              <p style={{ fontSize: '0.875rem', color: '#78350f' }}>
                <strong>💡 Tip:</strong> Make sure the image clearly shows the floor pattern. 
                Avoid images with too much background, people, or objects covering the design.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Normal Kolam classification display
  const typeClass = final.finalType ? final.finalType.toLowerCase().replace(/\s+/g, '-').replace(/\//g, '-') : '';

  return (
    <div className="results-container animate-fadeIn">
      {/* Show warning if uncertain classification */}
      {final.uncertain && (
        <div className="alert" style={{ 
          background: '#fef3c7', 
          borderLeft: '4px solid #f59e0b',
          marginBottom: '1.5rem',
          color: '#78350f'
        }}>
          <AlertTriangle className="alert-icon" style={{ color: '#f59e0b' }} />
          <div>
            <p className="alert-title" style={{ color: '#78350f' }}>⚠️ Uncertain Classification</p>
            <p className="alert-message" style={{ color: '#92400e' }}>
              One AI system questioned if this is a traditional Kolam pattern. 
              The classification may be less reliable. Please verify the image shows floor art.
            </p>
          </div>
        </div>
      )}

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
              <span className="badge-text">AI systems provided different assessments - showing highest confidence result</span>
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
              
              {final.characteristics.hasYantraSymbols && (
                <div className="characteristic-card purple">
                  <p className="characteristic-label">Yantra Symbols</p>
                  <p className="characteristic-value purple">🔯 Yes</p>
                </div>
              )}
              
              {final.characteristics.hasRitualObjects && (
                <div className="characteristic-card pink">
                  <p className="characteristic-label">Ritual Objects</p>
                  <p className="characteristic-value pink">🦉 Yes</p>
                </div>
              )}
              
              <div className="characteristic-card purple">
                <p className="characteristic-label">Symmetry</p>
                <p className="characteristic-value purple small">
                  {final.characteristics.symmetryType}
                </p>
              </div>
              
              <div className="characteristic-card pink">
                <p className="characteristic-label">Color Type</p>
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
    </div>
  );
}