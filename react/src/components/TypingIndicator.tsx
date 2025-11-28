import React from 'react';
import { motion } from 'framer-motion';

interface TypingIndicatorProps {
  agentName: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ agentName }) => {
  return (
    <div className="mesaas-typing-indicator">
      <div className="mesaas-typing-dots">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="mesaas-typing-dot"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
      <span>{agentName} is typing...</span>
    </div>
  );
};

export default TypingIndicator;
