import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Smile, Image } from 'lucide-react';
import { useChatStore, selectCurrentMessages, selectTypingInCurrentConversation } from '../stores/chat-store';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import AgentAvatar from './AgentAvatar';

interface ChatContainerProps {
  onSendMessage?: (message: string) => Promise<void>;
  onSendTyping?: (isTyping: boolean) => void;
}

const ChatContainer: React.FC<ChatContainerProps> = ({ onSendMessage, onSendTyping }) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  const {
    currentAgent,
    botConfig,
  } = useChatStore();

  const messages = useChatStore(selectCurrentMessages);
  const typingIndicators = useChatStore(selectTypingInCurrentConversation);

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingIndicators]);

  // Focus sur l'input
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Gérer typing indicators
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputMessage(value);

    // Envoyer typing start
    if (!isTyping && value.trim() && onSendTyping) {
      setIsTyping(true);
      onSendTyping(true);
    }

    // Reset timeout pour typing stop
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping && onSendTyping) {
        setIsTyping(false);
        onSendTyping(false);
      }
    }, 1000);
  };

  // Envoyer message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputMessage.trim()) return;

    const messageContent = inputMessage.trim();
    setInputMessage('');

    // Arrêter typing
    if (isTyping && onSendTyping) {
      setIsTyping(false);
      onSendTyping(false);
    }

    try {
      if (onSendMessage) {
        await onSendMessage(messageContent);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // Optionnel: afficher une notification d'erreur
    }
  };

  // Gérer upload de fichier
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    // TODO: Implémenter upload de fichier
    console.log('Files selected:', files);
  };

  return (
    <div className="mesaas-chat-container">
      {/* Header avec agent info */}
      <div className="mesaas-chat-agent-bar">
        <AgentAvatar agent={currentAgent} size="md" showStatus />
        <div className="mesaas-chat-agent-details">
          <span className="mesaas-chat-agent-name">
            {currentAgent?.name || botConfig?.name || 'Support Assistant'}
          </span>
          <span className="mesaas-chat-agent-role">
            <span className="mesaas-chat-status-dot" />
            {currentAgent?.status === 'online' ? 'En ligne maintenant' : 'AI Assistant'}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="mesaas-chat-messages">
        <AnimatePresence initial={false}>
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <MessageBubble
                message={message}
                isConsecutive={
                  index > 0 && 
                  messages[index - 1].senderType === message.senderType &&
                  new Date(message.timestamp).getTime() - new Date(messages[index - 1].timestamp).getTime() < 60000
                }
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicators */}
        <AnimatePresence>
          {typingIndicators.map((indicator) => (
            <motion.div
              key={`typing-${indicator.agentId}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <TypingIndicator agentName={indicator.agentName} />
            </motion.div>
          ))}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="mesaas-chat-input-container">
        <form onSubmit={handleSendMessage} className="mesaas-chat-input-form">
          <div className="mesaas-chat-input-shell">
            <div className="mesaas-chat-actions">
              <label className="mesaas-chat-action-btn">
                <Paperclip size={16} />
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                  accept="image/*,application/pdf,.doc,.docx"
                />
              </label>
              <button type="button" className="mesaas-chat-action-btn">
                <Image size={16} />
              </button>
              <button type="button" className="mesaas-chat-action-btn">
                <Smile size={16} />
              </button>
            </div>

            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={handleInputChange}
              placeholder="Message..."
              className="mesaas-chat-input"
            />
          </div>

          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="mesaas-chat-send-btn"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatContainer;
