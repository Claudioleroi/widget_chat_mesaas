export interface MesaasConfig {
  // Requis - seulement ces 2 champs
  apiKey: string;
  chatbotId: string;
  
  // Optionnels
  theme?: MesaasTheme;
  position?: 'bottom-right' | 'bottom-left';
  autoOpen?: boolean;
  showAgentPhotos?: boolean;
  enableFileUpload?: boolean;
  
  // Callbacks
  onReady?: () => void;
  onMessageSent?: (message: Message) => void;
  onAgentJoined?: (agent: Agent) => void;
  onConversationStarted?: (conversationId: string) => void;
}

export interface MesaasTheme {
  // Couleurs principales
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  
  // Messages
  userMessageBg?: string;
  userMessageText?: string;
  agentMessageBg?: string;
  agentMessageText?: string;
  
  // Branding
  logo?: string;
  brandName?: string;
  
  // Layout
  borderRadius?: string;
  fontFamily?: string;
  fontSize?: string;
  
  // Messages personnalisés
  welcomeMessage?: string;
  offlineMessage?: string;
  replyTimeMessage?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  senderType: 'user' | 'agent' | 'bot' | 'system';
  senderId?: string;
  senderName?: string;
  timestamp: Date;
  attachments?: Attachment[];
  metadata?: Record<string, any>;
  isOptimistic?: boolean;
}

export interface Conversation {
  id: string;
  status: 'active' | 'pending' | 'resolved';
  lastMessage?: Message;
  unreadCount: number;
  agent?: Agent;
  createdAt: Date;
  updatedAt: Date;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  photo?: string;
  status: 'online' | 'away' | 'offline';
  lastActive?: Date;
  skills?: string[];
}

export interface Visitor {
  id: string;
  sessionToken: string;
  fingerprint: string;
  name?: string;
  email?: string;
  phone?: string;
  customFields?: Record<string, any>;
}

export interface BotConfig {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  theme: MesaasTheme;
  features: {
    aiEnabled: boolean;
    fileUpload: boolean;
    emojiPicker: boolean;
    gifPicker: boolean;
  };
  agents: Agent[];
  status: 'online' | 'offline';
  welcomeMessage: string;
  offlineMessage: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}

export interface TypingIndicator {
  conversationId: string;
  agentId: string;
  agentName: string;
  isTyping: boolean;
}

// API Response Types
export interface InitSessionResponse {
  success: boolean;
  visitor: Visitor;
  botConfig: BotConfig;
  existingConversations?: Conversation[];
}

export interface SendMessageResponse {
  success: boolean;
  message: Message;
  aiResponse?: Message;
  agentAssigned?: boolean;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
}
