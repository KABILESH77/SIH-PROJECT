import React, { Suspense, lazy } from 'react';

// Lazy load the Sikku-Kolam editor component
const KolamEditor = lazy(() => 
  import('../../SikkuKolamComponents/KolamEditor').then(module => ({
    default: module.KolamEditor
  }))
);

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#1a1a1a]">
    <div className="flex flex-col items-center space-y-4">
      <div className="w-12 h-12 border-4 border-[#DAA520] border-t-transparent rounded-full animate-spin"></div>
      <p className="text-[#DAA520] font-medium">Loading Sikku-Kolam Recreator...</p>
    </div>
  </div>
);

const SikkuKolamPage: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <KolamEditor />
    </Suspense>
  );
};

export default SikkuKolamPage;
