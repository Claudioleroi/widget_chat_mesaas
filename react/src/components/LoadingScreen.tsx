import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="mesaas-flex mesaas-flex-col mesaas-items-center mesaas-justify-center mesaas-h-full mesaas-p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="mesaas-text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="mesaas-inline-block mesaas-mb-4"
        >
          <Loader2 className="mesaas-w-8 mesaas-h-8 mesaas-text-primary" />
        </motion.div>
        
        <h3 className="mesaas-text-lg mesaas-font-medium mesaas-text-gray-900 mesaas-mb-2">
          Initializing Chat
        </h3>
        
        <p className="mesaas-text-sm mesaas-text-gray-600">
          Connecting to support team...
        </p>
        
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="mesaas-mt-4 mesaas-h-1 mesaas-bg-primary mesaas-rounded-full"
        />
      </motion.div>
    </div>
  );
};

export default LoadingScreen;
