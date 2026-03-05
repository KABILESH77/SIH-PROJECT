import React from 'react';
import { 
  Palette, 
  Grid3X3, 
  Lightbulb, 
  Info,
  Settings
} from 'lucide-react';
import '../../styles/generator-layout.css';

interface GeneratorLayoutProps {
  // Left Sidebar Content
  leftSidebar: React.ReactNode;
  
  // Center Canvas Content
  canvas: React.ReactNode;
  showPlaceholder?: boolean;
  placeholderText?: string;
  
  // Right Sidebar Content
  rightSidebar: React.ReactNode;
  
  // Optional: Custom class names
  className?: string;
  
  // Optional: Larger canvas size
  largeCanvas?: boolean;
}

/**
 * GeneratorLayout - Consistent 3-column layout for all generator pages
 * 
 * Structure:
 * - Left Sidebar: Drawing Tools, Color Scheme, Grid/Pattern Settings, Quick Start
 * - Center Canvas: Main drawing area with dotted grid background
 * - Right Sidebar: Pattern Properties, Pro Tips
 */
export const GeneratorLayout: React.FC<GeneratorLayoutProps> = ({
  leftSidebar,
  canvas,
  showPlaceholder = false,
  placeholderText = "Start Creating Your Kolam",
  rightSidebar,
  className = '',
  largeCanvas = false
}) => {
  return (
    <div className={`generator-layout ${className}`}>
      {/* Left Sidebar */}
      <aside className="generator-sidebar">
        {leftSidebar}
      </aside>

      {/* Center Canvas */}
      <main className="generator-canvas" data-large-canvas={largeCanvas ? "true" : undefined}>
        <div className="generator-canvas-content">
          {showPlaceholder && !canvas ? (
            <div className="generator-canvas-placeholder">
              <h3>{placeholderText}</h3>
              <p>Use the controls on the left to configure your pattern</p>
            </div>
          ) : (
            canvas
          )}
        </div>
      </main>

      {/* Right Sidebar */}
      <aside className="generator-properties">
        {rightSidebar}
      </aside>
    </div>
  );
};

/**
 * Section Components for consistent styling
 */
export const GeneratorSection: React.FC<{
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, icon, children, className = '' }) => {
  return (
    <div className={`generator-section ${className}`}>
      <h3 className="generator-section-title">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
};

/**
 * Quick Start Panel Component
 */
export const QuickStartPanel: React.FC<{
  tips: string[];
}> = ({ tips }) => {
  return (
    <div className="generator-quick-start">
      <div className="generator-quick-start-title">
        <Lightbulb size={16} />
        Quick Start
      </div>
      <ul className="generator-quick-start-list">
        {tips.map((tip, index) => (
          <li key={index}>{tip}</li>
        ))}
      </ul>
    </div>
  );
};

/**
 * Pro Tips Component
 */
export const ProTipsPanel: React.FC<{
  tips: string[];
}> = ({ tips }) => {
  return (
    <div className="generator-pro-tips">
      <div className="generator-pro-tips-title">
        <Info size={16} />
        Tips for Better Kolam Patterns
      </div>
      <div className="generator-pro-tips-content">
        {tips.map((tip, index) => (
          <p key={index} style={{ marginBottom: '8px' }}>
            {tip}
          </p>
        ))}
      </div>
    </div>
  );
};

/**
 * Pattern Property Item Component
 */
export const PatternProperty: React.FC<{
  label: string;
  value: string | number;
}> = ({ label, value }) => {
  return (
    <div className="generator-property-item">
      <span className="generator-property-label">{label}</span>
      <span className="generator-property-value">{value}</span>
    </div>
  );
};

