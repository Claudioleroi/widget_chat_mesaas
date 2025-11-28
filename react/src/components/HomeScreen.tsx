import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, CheckCircle, ArrowRight, Home, MessageCircle } from 'lucide-react';
import { useChatStore } from '../stores/chat-store';

interface HomeScreenProps {
  onStartConversation?: () => Promise<any>;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartConversation }) => {
  const {
    botConfig,
    conversations,
    availableAgents,
    setCurrentConversation,
  } = useChatStore();

  // Dernière conversation
  const lastConversation = conversations && conversations.length > 0 
    ? conversations[0] 
    : null;

  const botLogo = botConfig?.logo || botConfig?.theme?.logo;

  // Gérer le démarrage d'une nouvelle conversation
  const handleStartConversation = async () => {
    try {
      if (onStartConversation) {
        await onStartConversation();
      }
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  // Gérer la continuation d'une conversation existante
  const handleContinueConversation = (conversationId: string) => {
    console.log('Continue conversation:', conversationId);
  };

  // Formatage du temps
  const formatTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="mesaas-home-container">
      {/* Header avec logo et agents */}
      <div className="mesaas-home-logo">
        {botLogo && (
          <img 
            src={botLogo} 
            alt="Logo" 
          />
        )}
        
        {availableAgents && availableAgents.length > 0 && (
          <div className="mesaas-agents-row">
            {availableAgents.slice(0, 3).map((agent, index) => (
              <img
                key={agent.id}
                src={agent.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(agent.name)}&background=10b981&color=fff`}
                alt={agent.name}
                className="mesaas-agent-avatar"
                style={{ zIndex: 3 - index }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Message de bienvenue */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mesaas-welcome-message"
      >
        <h2 className="mesaas-home-title">
          {botConfig?.welcomeMessage || "Hi there 👋"}
        </h2>
        <p className="mesaas-home-subtitle">
          How can we help?
        </p>
      </motion.div>

      {/* Dernière conversation si disponible */}
      {lastConversation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mesaas-recent-message"
          onClick={() => handleContinueConversation(lastConversation.id)}
          style={{ cursor: 'pointer' }}
        >
          <div className="mesaas-recent-message-header">
            <img
              src={`https://ui-avatars.com/api/?name=Agent&background=10b981&color=fff`}
              alt="Agent"
              className="mesaas-recent-message-avatar"
            />
            <span className="mesaas-recent-message-name">
              Hi, How can we help you?
            </span>
            <span className="mesaas-recent-message-time">
              {formatTime(lastConversation.updatedAt)}
            </span>
            <ArrowRight style={{ width: '1rem', height: '1rem', marginLeft: 'auto', color: 'var(--mesaas-primary, #3b82f6)' }} />
          </div>
        </motion.div>
      )}

      {/* Bouton nouvelle conversation */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleStartConversation}
        className="mesaas-send-message-btn"
      >
        <MessageSquare style={{ width: '1.25rem', height: '1.25rem' }} />
        <span>Send us a message</span>
        <ArrowRight style={{ width: '1rem', height: '1rem' }} />
      </motion.button>

      {/* Temps de réponse */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mesaas-reply-time"
      >
        We typically reply in a few hours
      </motion.p>

      {/* Status système */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mesaas-status-indicator"
      >
        <CheckCircle className="mesaas-status-icon" />
        <div>
          <div className="mesaas-status-text">Status: All Systems Operational</div>
          <div className="mesaas-status-time">
            Updated {new Date().toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        </div>
      </motion.div>

      {/* Navigation bottom */}
      <div className="mesaas-bottom-nav">
        <button className="mesaas-nav-item active">
          <Home className="mesaas-nav-icon" />
          <span className="mesaas-nav-label">Home</span>
        </button>
        <button className="mesaas-nav-item">
          <MessageCircle className="mesaas-nav-icon" />
          <span className="mesaas-nav-label">Messages</span>
        </button>
      </div>
    </div>
  );
};

export default HomeScreen;
