import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X,  Maximize2, Minimize2 } from 'lucide-react';
import { MesaasConfig } from '../types';
import { useMesaasChat } from '../hooks/useMesaasChat';
import { useChatStore } from '../stores/chat-store';
import ChatContainer from './ChatContainer';
import HomeScreen from './HomeScreen';
import LoadingScreen from './LoadingScreen';
import ErrorScreen from './ErrorScreen';
import './MesaasWidget.css';

interface MesaasWidgetProps extends MesaasConfig {
  className?: string;
}

const MesaasWidget: React.FC<MesaasWidgetProps> = ({
  className = '',
  ...config
}) => {
  const {
    isInitialized,
    isLoading,
    error,
    botConfig,
    startConversation,
    sendMessage,
    sendTyping,
  } = useMesaasChat(config);

  const {
    isWidgetOpen,
    isMinimized,
    unreadCount,
    currentConversationId,
    openWidget,
    closeWidget,
    minimize,
    maximize,
  } = useChatStore();

  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => setIsExpanded((prev) => !prev);

  // Appliquer le thème CSS
  useEffect(() => {
    if (config.theme) {
      const root = document.documentElement;
      
      if (config.theme.primaryColor) {
        root.style.setProperty('--mesaas-primary', config.theme.primaryColor);
      }
      if (config.theme.backgroundColor) {
        root.style.setProperty('--mesaas-bg', config.theme.backgroundColor);
      }
      if (config.theme.textColor) {
        root.style.setProperty('--mesaas-text', config.theme.textColor);
      }
      if (config.theme.userMessageBg) {
        root.style.setProperty('--mesaas-user-msg', config.theme.userMessageBg);
      }
      if (config.theme.agentMessageBg) {
        root.style.setProperty('--mesaas-agent-msg', config.theme.agentMessageBg);
      }
      if (config.theme.fontFamily) {
        root.style.setProperty('--mesaas-font', config.theme.fontFamily);
      }
      if (config.theme.borderRadius) {
        root.style.setProperty('--mesaas-radius', config.theme.borderRadius);
      }
    }
  }, [config.theme]);

  // Auto-open si configuré
  useEffect(() => {
    if (config.autoOpen && isInitialized && !isWidgetOpen) {
      openWidget();
    }
  }, [config.autoOpen, isInitialized, isWidgetOpen, openWidget]);

  // Position du widget
  const position = config.position || 'bottom-right';
  const positionClasses = {
    'bottom-right': 'mesaas-bottom-4 mesaas-right-4',
    'bottom-left': 'mesaas-bottom-4 mesaas-left-4',
  };

  // Rendu conditionnel du contenu
  const renderContent = () => {
    if (isLoading) {
      return <LoadingScreen />;
    }

    if (error) {
      return <ErrorScreen error={error} />;
    }

    if (!isInitialized || !botConfig) {
      return <LoadingScreen />;
    }

    // Écran d'accueil ou chat
    if (!currentConversationId) {
      return <HomeScreen onStartConversation={startConversation} />;
    }

    return <ChatContainer onSendMessage={sendMessage} onSendTyping={sendTyping} />;
  };

  return (
    <div 
      className="mesaas-widget-container"
      style={{
        '--mesaas-primary': config.theme?.primaryColor || '#3b82f6',
        '--mesaas-bg': config.theme?.backgroundColor || '#ffffff',
        '--mesaas-text': config.theme?.textColor || '#1f2937',
        '--mesaas-user-msg': config.theme?.userMessageBg || '#3b82f6',
        '--mesaas-agent-msg': config.theme?.agentMessageBg || '#f8fafc',
        '--mesaas-font': config.theme?.fontFamily || '-apple-system, BlinkMacSystemFont, sans-serif',
        '--mesaas-radius': config.theme?.borderRadius || '12px',
      } as React.CSSProperties}
      data-theme="light"
    >
      <AnimatePresence>
        {isWidgetOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, ease: [0.4, 0.0, 0.2, 1] }}
            className="mesaas-widget-main"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05)',
              width: isExpanded ? '28rem' : '24rem',
              height: isExpanded ? '36rem' : '32rem',
              maxHeight: isExpanded ? '90vh' : '80vh'
            }}
          >
            {/* Header avec gradient */}
            <div 
              className="mesaas-widget-header"
              style={{
                background: `linear-gradient(135deg, ${config.theme?.primaryColor || '#3b82f6'} 0%, ${config.theme?.primaryColor || '#3b82f6'}dd 100%)`
              }}
            >
              <div className="mesaas-flex mesaas-items-center mesaas-space-x-3">
                {config.theme?.logo && (
                  <div className="mesaas-relative">
                    <img 
                      src={config.theme.logo} 
                      alt="Logo" 
                      className="mesaas-w-10 mesaas-h-10 mesaas-rounded-full mesaas-border-2 mesaas-border-white/20"
                    />
                    <div 
                      className="mesaas-absolute -mesaas-bottom-1 -mesaas-right-1 mesaas-w-4 mesaas-h-4 mesaas-rounded-full mesaas-border-2 mesaas-border-white"
                      style={{ background: config.theme?.primaryColor || '#3b82f6' }}
                    ></div>
                  </div>
                )}
                <div>
                  <h3 className="mesaas-font-semibold mesaas-text-base">
                    {config.theme?.brandName || botConfig?.name || 'Support'}
                  </h3>
                  <div className="mesaas-text-xs mesaas-opacity-90 mesaas-flex mesaas-items-center mesaas-gap-1">
                    <div 
                      className="mesaas-w-2 mesaas-h-2 mesaas-rounded-full"
                      style={{ background: config.theme?.primaryColor || '#3b82f6' }}
                    ></div>
                    <span>Généralement en ligne</span>
                  </div>
                </div>
              </div>
              
              <div className="mesaas-flex mesaas-items-center mesaas-space-x-1">
                <button
                  onClick={toggleExpanded}
                  className="mesaas-p-2 mesaas-rounded-lg mesaas-hover:bg-white/10 mesaas-transition-all mesaas-duration-200"
                  title={isExpanded ? 'Réduire la fenêtre' : 'Agrandir la fenêtre'}
                >
                  {isExpanded ? (
                    <Minimize2 className="mesaas-w-4 mesaas-h-4" />
                  ) : (
                    <Maximize2 className="mesaas-w-4 mesaas-h-4" />
                  )}
                </button>
                
                <button
                  onClick={() => closeWidget()}
                  className="mesaas-p-2 mesaas-rounded-lg mesaas-hover:bg-white/10 mesaas-transition-all mesaas-duration-200"
                >
                  <X className="mesaas-w-4 mesaas-h-4" />
                </button>
              </div>
            </div>

            {/* Contenu */}
            {!isMinimized && (
              <div className="mesaas-flex mesaas-flex-col mesaas-flex-1 mesaas-overflow-hidden">
                {renderContent()}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bouton flottant avec design moderne */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => isWidgetOpen ? closeWidget() : openWidget()}
        className="mesaas-widget-button"
        style={{
          background: `linear-gradient(135deg, ${config.theme?.primaryColor || '#3b82f6'} 0%, ${config.theme?.primaryColor || '#3b82f6'}dd 100%)`,
          boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.5), 0 10px 10px -5px rgba(59, 130, 246, 0.04)'
        }}
      >
        <AnimatePresence mode="wait">
          {isWidgetOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -180, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 180, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <X className="mesaas-w-6 mesaas-h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 180, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -180, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mesaas-relative"
            >
              <MessageCircle className="mesaas-w-7 mesaas-h-7 mesaas-group-hover:scale-110 mesaas-transition-transform" />
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="
                    mesaas-absolute -mesaas-top-2 -mesaas-right-2 mesaas-bg-red-500
                    mesaas-text-white mesaas-text-xs mesaas-rounded-full
                    mesaas-w-6 mesaas-h-6 mesaas-flex mesaas-items-center
                    mesaas-justify-center mesaas-font-semibold mesaas-shadow-lg
                    mesaas-border-2 mesaas-border-white
                  "
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </motion.span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default MesaasWidget;
