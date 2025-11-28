import React from 'react';
import { User } from 'lucide-react';
import { Agent } from '../types';

interface AgentAvatarProps {
  agent?: Agent | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showStatus?: boolean;
  className?: string;
}

const AgentAvatar: React.FC<AgentAvatarProps> = ({
  agent,
  size = 'md',
  showStatus = false,
  className = '',
}) => {
  const sizeClasses = {
    xs: 'mesaas-w-4 mesaas-h-4',
    sm: 'mesaas-w-6 mesaas-h-6',
    md: 'mesaas-w-8 mesaas-h-8',
    lg: 'mesaas-w-12 mesaas-h-12',
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'var(--mesaas-primary, #3b82f6)';
      case 'away':
        return '#eab308'; // yellow-500
      case 'offline':
        return '#9ca3af'; // gray-400
      default:
        return '#9ca3af';
    }
  };

  const statusSizes = {
    xs: 'mesaas-w-1 mesaas-h-1',
    sm: 'mesaas-w-1.5 mesaas-h-1.5',
    md: 'mesaas-w-2 mesaas-h-2',
    lg: 'mesaas-w-3 mesaas-h-3',
  };

  return (
    <div className={`mesaas-relative mesaas-inline-block ${className}`}>
      {agent?.photo ? (
        <img
          src={agent.photo}
          alt={agent.name}
          className={`
            ${sizeClasses[size]} mesaas-rounded-full mesaas-object-cover
            mesaas-border-2 mesaas-border-white mesaas-shadow-sm
          `}
        />
      ) : (
        <div className={`
          ${sizeClasses[size]} mesaas-rounded-full
          mesaas-bg-gray-200 mesaas-flex mesaas-items-center mesaas-justify-center
          mesaas-border-2 mesaas-border-white mesaas-shadow-sm
        `}>
          <User className={`
            ${size === 'xs' ? 'mesaas-w-2 mesaas-h-2' : 
              size === 'sm' ? 'mesaas-w-3 mesaas-h-3' :
              size === 'md' ? 'mesaas-w-4 mesaas-h-4' : 'mesaas-w-6 mesaas-h-6'}
            mesaas-text-gray-500
          `} />
        </div>
      )}
      
      {showStatus && agent?.status && (
        <div 
          className={`
            mesaas-absolute mesaas-bottom-0 mesaas-right-0
            ${statusSizes[size]} mesaas-rounded-full
            mesaas-border mesaas-border-white
          `}
          style={{ background: getStatusColor(agent.status) }}
        />
      )}
    </div>
  );
};

export default AgentAvatar;
