// Import styles
import './index.css';

// Export principal du SDK
export { default as MesaasWidget } from './components/MesaasWidget';

// Export des hooks
export { useMesaasChat } from './hooks/useMesaasChat';

// Export des stores
export { useChatStore } from './stores/chat-store';

// Export des types
export type {
  MesaasConfig,
  MesaasTheme,
  Message,
  Conversation,
  Agent,
  Visitor,
  BotConfig,
  Attachment,
  TypingIndicator,
  InitSessionResponse,
  SendMessageResponse,
  ApiError,
} from './types';

// Export des composants individuels (pour usage avancé)
export { default as HomeScreen } from './components/HomeScreen';
export { default as AgentAvatar } from './components/AgentAvatar';

// Export des utilitaires
export { 
  generateFingerprint, 
  getOrCreateVisitorId as getVisitorId, 
  clearVisitorData 
} from './utils/fingerprint';

// Export de l'API client (pour usage avancé)
export { default as MesaasApiClient } from './api/client';

// Version du package
export const version = '1.0.0';
