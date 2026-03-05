import React from 'react';

const AripanGenPage: React.FC = () => {
  return (
    <iframe
      src="/aripan-gen/kolam_animator.html"
      title="Aripan Animator"
      style={{ width: '100vw', height: '100vh', border: 'none' }}
      sandbox="allow-scripts allow-same-origin allow-forms"
    />
  );
};

export default AripanGenPage;
