import React from 'react';
import './KolamBackground.css';

const KolamBackground = () => {
  return (
    <div className="kolam-background">
      {/* Animated Kolam Pattern 1 - Traditional Circular */}
      <svg className="kolam-svg kolam-1" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kolamGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor: '#FFD700', stopOpacity: 0.8}} />
            <stop offset="50%" style={{stopColor: '#FFA500', stopOpacity: 0.9}} />
            <stop offset="100%" style={{stopColor: '#FF6347', stopOpacity: 0.8}} />
          </linearGradient>
        </defs>
        {/* Outer ring */}
        <circle cx="100" cy="100" r="90" fill="none" stroke="url(#kolamGrad1)" strokeWidth="2" />
        <circle cx="100" cy="100" r="75" fill="none" stroke="url(#kolamGrad1)" strokeWidth="1.5" />
        {/* Petals */}
        {[...Array(8)].map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const x = 100 + 60 * Math.cos(angle);
          const y = 100 + 60 * Math.sin(angle);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="15" fill="none" stroke="url(#kolamGrad1)" strokeWidth="2" />
              <circle cx={x} cy={y} r="8" fill="url(#kolamGrad1)" opacity="0.6" />
            </g>
          );
        })}
        {/* Center flower */}
        <circle cx="100" cy="100" r="20" fill="none" stroke="url(#kolamGrad1)" strokeWidth="2" />
        <circle cx="100" cy="100" r="10" fill="url(#kolamGrad1)" opacity="0.8" />
        {/* Dots */}
        {[...Array(16)].map((_, i) => {
          const angle = (i * 22.5 * Math.PI) / 180;
          const x = 100 + 50 * Math.cos(angle);
          const y = 100 + 50 * Math.sin(angle);
          return <circle key={`dot-${i}`} cx={x} cy={y} r="3" fill="#FFD700" opacity="0.9" />;
        })}
      </svg>

      {/* Animated Kolam Pattern 2 - Square Diamond */}
      <svg className="kolam-svg kolam-2" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kolamGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{stopColor: '#FF69B4', stopOpacity: 0.8}} />
            <stop offset="50%" style={{stopColor: '#FFD700', stopOpacity: 0.9}} />
            <stop offset="100%" style={{stopColor: '#FF69B4', stopOpacity: 0.8}} />
          </linearGradient>
        </defs>
        <rect x="50" y="50" width="100" height="100" fill="none" stroke="url(#kolamGrad2)" strokeWidth="2" transform="rotate(45 100 100)" />
        <rect x="60" y="60" width="80" height="80" fill="none" stroke="url(#kolamGrad2)" strokeWidth="1.5" transform="rotate(45 100 100)" />
        <rect x="70" y="70" width="60" height="60" fill="none" stroke="url(#kolamGrad2)" strokeWidth="1.5" transform="rotate(45 100 100)" />
        {/* Corner decorations */}
        {[0, 90, 180, 270].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const x = 100 + 70 * Math.cos(rad);
          const y = 100 + 70 * Math.sin(rad);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="10" fill="none" stroke="url(#kolamGrad2)" strokeWidth="2" />
              <circle cx={x} cy={y} r="5" fill="#FFD700" opacity="0.8" />
            </g>
          );
        })}
        <circle cx="100" cy="100" r="15" fill="url(#kolamGrad2)" opacity="0.7" />
      </svg>

      {/* Animated Kolam Pattern 3 - Lotus */}
      <svg className="kolam-svg kolam-3" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kolamGrad3" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" style={{stopColor: '#00CED1', stopOpacity: 0.8}} />
            <stop offset="50%" style={{stopColor: '#FFD700', stopOpacity: 0.9}} />
            <stop offset="100%" style={{stopColor: '#FF1493', stopOpacity: 0.8}} />
          </linearGradient>
        </defs>
        {/* Petals */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 100;
          const y1 = 100;
          const x2 = 100 + 70 * Math.cos(angle);
          const y2 = 100 + 70 * Math.sin(angle);
          return (
            <ellipse
              key={i}
              cx={(x1 + x2) / 2}
              cy={(y1 + y2) / 2}
              rx="8"
              ry="35"
              fill="none"
              stroke="url(#kolamGrad3)"
              strokeWidth="2"
              transform={`rotate(${i * 30} ${(x1 + x2) / 2} ${(y1 + y2) / 2})`}
              opacity="0.8"
            />
          );
        })}
        <circle cx="100" cy="100" r="25" fill="url(#kolamGrad3)" opacity="0.6" />
        <circle cx="100" cy="100" r="15" fill="none" stroke="url(#kolamGrad3)" strokeWidth="2" />
      </svg>

      {/* Animated Kolam Pattern 4 - Star */}
      <svg className="kolam-svg kolam-4" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kolamGrad4" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{stopColor: '#FFD700', stopOpacity: 0.9}} />
            <stop offset="100%" style={{stopColor: '#FFA500', stopOpacity: 0.8}} />
          </linearGradient>
        </defs>
        {[...Array(8)].map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const x = 100 + 80 * Math.cos(angle);
          const y = 100 + 80 * Math.sin(angle);
          return (
            <line
              key={i}
              x1="100"
              y1="100"
              x2={x}
              y2={y}
              stroke="url(#kolamGrad4)"
              strokeWidth="2"
              opacity="0.7"
            />
          );
        })}
        {[...Array(8)].map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const x = 100 + 60 * Math.cos(angle);
          const y = 100 + 60 * Math.sin(angle);
          return <circle key={i} cx={x} cy={y} r="8" fill="url(#kolamGrad4)" opacity="0.8" />;
        })}
        <circle cx="100" cy="100" r="20" fill="none" stroke="url(#kolamGrad4)" strokeWidth="3" />
      </svg>

      {/* Floating Dots */}
      {[...Array(20)].map((_, i) => (
        <div
          key={`floating-dot-${i}`}
          className="floating-dot"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${15 + Math.random() * 10}s`,
          }}
        />
      ))}
    </div>
  );
};

export default KolamBackground;
