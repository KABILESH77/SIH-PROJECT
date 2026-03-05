import React, { useEffect } from 'react';
import { API_BASE_URL } from '@/config';

// Import the Kolam-Optimize App component directly
// Using dynamic import to avoid bundling issues
const KolamOptimizeApp = React.lazy(() => 
  import('../../../Kolam-Optimize/App').catch(() => {
    // Fallback if import fails
    return { default: () => <div>Loading Kolam Recreator...</div> };
  })
);

const RecreatorPage: React.FC = () => {
  // Set API_BASE_URL in window for Kolam-Optimize to use
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).API_BASE_URL = API_BASE_URL;
    }
  }, []);

  return (
    <div className="min-h-screen">
      <React.Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <div className="w-4 h-4 bg-accent rounded-full animate-pulse"></div>
            </div>
            <p className="text-muted-foreground">Loading Kolam Recreator...</p>
          </div>
        </div>
      }>
        <KolamOptimizeApp />
      </React.Suspense>
    </div>
  );
};

export default RecreatorPage;

