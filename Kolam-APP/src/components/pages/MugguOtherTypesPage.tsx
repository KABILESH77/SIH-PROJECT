/**
 * Muggu Other Types Pattern Generator Page
 * Embeds the original muggu-kolam frontend directly
 */

import React from 'react';
import { API_BASE_URL } from '../../config';

interface MugguOtherTypesPageProps {
  onPageChange?: (page: string) => void;
}

const MugguOtherTypesPage: React.FC<MugguOtherTypesPageProps> = () => {
  return (
    <div style={{ 
      width: '100%', 
      height: 'calc(100vh - 64px)', 
      overflow: 'hidden' 
    }}>
      <iframe
        src={`${API_BASE_URL}/muggu/`}
        title="Muggu Kolam Pattern Designer"
        style={{
          width: '100%',
          height: '100%',
          border: 'none'
        }}
        allow="fullscreen"
      />
    </div>
  );
};

export default MugguOtherTypesPage;
