import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorScreenProps {
  error: string;
  onRetry?: () => void;
}

const ErrorScreen: React.FC<ErrorScreenProps> = ({ error, onRetry }) => {
  return (
    <div className="mesaas-flex mesaas-flex-col mesaas-items-center mesaas-justify-center mesaas-h-full mesaas-p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mesaas-text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="mesaas-inline-flex mesaas-items-center mesaas-justify-center mesaas-w-16 mesaas-h-16 mesaas-bg-red-100 mesaas-rounded-full mesaas-mb-4"
        >
          <AlertCircle className="mesaas-w-8 mesaas-h-8 mesaas-text-red-600" />
        </motion.div>
        
        <h3 className="mesaas-text-lg mesaas-font-medium mesaas-text-gray-900 mesaas-mb-2">
          Connection Error
        </h3>
        
        <p className="mesaas-text-sm mesaas-text-gray-600 mesaas-mb-6 mesaas-max-w-xs">
          {error || "Unable to connect to chat service. Please try again."}
        </p>
        
        {onRetry && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRetry}
            className="
              mesaas-inline-flex mesaas-items-center mesaas-space-x-2
              mesaas-px-4 mesaas-py-2 mesaas-bg-primary mesaas-text-white
              mesaas-rounded-lg mesaas-font-medium mesaas-text-sm
              hover:mesaas-bg-primary/90 mesaas-transition-colors
            "
          >
            <RefreshCw className="mesaas-w-4 mesaas-h-4" />
            <span>Try Again</span>
          </motion.button>
        )}
      </motion.div>
    </div>
  );
};

export default ErrorScreen;
