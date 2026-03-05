import React from 'react';
import { motion } from 'motion/react';

interface KolamLoaderProps {
  message?: string;
  className?: string;
}

const KolamLoader: React.FC<KolamLoaderProps> = ({ message = 'Loading sacred patterns...', className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center space-y-4 py-10 ${className}`}>
      <motion.div
        className="kolam-loader relative w-24 h-24"
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
      >
        <div className="kolam-loader__ring kolam-loader__ring--outer" />
        <div className="kolam-loader__ring kolam-loader__ring--inner" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="kolam-loader__dot" />
        </div>
      </motion.div>
      <p className="text-sm text-muted-foreground max-w-xs">{message}</p>
    </div>
  );
};

export default KolamLoader;

