import React from 'react';
import { motion } from 'framer-motion';

const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-dark-950">
      <motion.div
        className="relative w-16 h-16"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <div className="w-full h-full border-4 border-dark-700 border-t-cyan-500 rounded-full" />
      </motion.div>
      <motion.div
        className="ml-4 text-cyan-500 text-lg font-bold neon-text"
        animate={{ opacity: [0.5, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        Cargando...
      </motion.div>
    </div>
  );
};

export default LoadingSpinner;
