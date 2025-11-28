import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Check, CheckCheck } from 'lucide-react';
import { Message } from '../types';
import AgentAvatar from './AgentAvatar';

interface MessageBubbleProps {
  message: Message;
  isConsecutive?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  isConsecutive = false 
}) => {
  const isUser = message.senderType === 'user';
  const isBot = message.senderType === 'bot';
  const isSystem = message.senderType === 'system';

  // Formatage du timestamp
  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  if (isSystem) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ display: 'flex', justifyContent: 'center', margin: '1rem 0' }}
      >
        <div className="mesaas-message-bubble mesaas-message-system">
          {message.content}
        </div>
      </motion.div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'flex-end', 
      gap: '0.5rem',
      flexDirection: isUser ? 'row-reverse' : 'row',
      marginTop: isConsecutive ? '0.25rem' : '1rem'
    }}>
      {/* Avatar */}
      {!isUser && !isConsecutive && (
        <div style={{ flexShrink: 0 }}>
          {isBot ? (
            <div style={{
              width: '2rem',
              height: '2rem',
              background: 'var(--mesaas-primary, #3b82f6)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Bot size={16} color="white" />
            </div>
          ) : (
            <AgentAvatar
              agent={{
                id: message.senderId || '',
                name: message.senderName || 'Agent',
                email: '',
                status: 'online'
              }}
              size="sm"
            />
          )}
        </div>
      )}

      {/* Spacer pour messages consécutifs */}
      {!isUser && isConsecutive && (
        <div style={{ width: '2rem' }} />
      )}

      {/* Message bubble */}
      <div className={`
        mesaas-message-bubble
        ${isUser ? 'mesaas-message-user' : 'mesaas-message-agent'}
      `} style={{ opacity: message.isOptimistic ? 0.7 : 1 }}>
        {/* Sender name pour agents (si pas consécutif) */}
        {!isUser && !isConsecutive && message.senderName && (
          <div style={{ fontSize: '0.75rem', fontWeight: 500, color: '#6b7280', marginBottom: '0.25rem' }}>
            {message.senderName}
          </div>
        )}

        {/* Contenu du message */}
        <div style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
          {message.content}
        </div>

        {/* Métadonnées */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '0.25rem',
          fontSize: '0.75rem',
          color: isUser ? 'rgba(255, 255, 255, 0.7)' : '#6b7280'
        }}>
          <span>{formatTime(message.timestamp)}</span>
          
          {/* Status pour messages utilisateur */}
          {isUser && (
            <div style={{ marginLeft: '0.5rem' }}>
              {message.isOptimistic ? (
                <Check size={12} />
              ) : (
                <CheckCheck size={12} />
              )}
            </div>
          )}

          {/* Confidence pour IA */}
          {isBot && message.metadata?.confidence && (
            <div style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>
              AI {Math.round(message.metadata.confidence * 100)}%
            </div>
          )}
        </div>

        {/* Sources pour IA (si disponibles) */}
        {isBot && message.metadata?.retrieved_sources && (
          <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #e5e7eb' }}>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
              Sources: {message.metadata.retrieved_sources.length} documents
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
