import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { 
  Message, 
  Conversation, 
  Agent, 
  BotConfig, 
  Visitor,
  TypingIndicator 
} from '../types';

interface ChatState {
  // État général
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Configuration
  botConfig: BotConfig | null;
  visitor: Visitor | null;
  
  // Conversations
  conversations: Conversation[];
  currentConversationId: string | null;
  
  // Messages
  messages: Record<string, Message[]>; // Par conversation ID
  
  // Agents
  availableAgents: Agent[];
  currentAgent: Agent | null;
  
  // Temps réel
  typingIndicators: TypingIndicator[];
  onlineAgents: string[]; // IDs des agents en ligne
  
  // UI
  isWidgetOpen: boolean;
  isMinimized: boolean;
  unreadCount: number;
  
  // Actions
  setInitialized: (initialized: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setBotConfig: (config: BotConfig) => void;
  setVisitor: (visitor: Visitor) => void;
  
  // Conversations
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  setCurrentConversation: (id: string | null) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  
  // Messages
  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, updates: Partial<Message>) => void;
  removeOptimisticMessage: (conversationId: string, optimisticId: string) => void;
  
  // Agents
  setAvailableAgents: (agents: Agent[]) => void;
  setCurrentAgent: (agent: Agent | null) => void;
  updateAgentStatus: (agentId: string, status: Agent['status']) => void;
  
  // Typing
  setTyping: (indicator: TypingIndicator) => void;
  clearTyping: (conversationId: string, agentId?: string) => void;
  
  // Online status
  setOnlineAgents: (agentIds: string[]) => void;
  addOnlineAgent: (agentId: string) => void;
  removeOnlineAgent: (agentId: string) => void;
  
  // UI
  openWidget: () => void;
  closeWidget: () => void;
  toggleWidget: () => void;
  minimize: () => void;
  maximize: () => void;
  markAsRead: (conversationId: string) => void;
  incrementUnreadCount: () => void;
  resetUnreadCount: () => void;
}

export const useChatStore = create<ChatState>()(
  subscribeWithSelector((set, get) => ({
    // État initial
    isInitialized: false,
    isLoading: false,
    error: null,
    
    botConfig: null,
    visitor: null,
    
    conversations: [],
    currentConversationId: null,
    
    messages: {},
    
    availableAgents: [],
    currentAgent: null,
    
    typingIndicators: [],
    onlineAgents: [],
    
    isWidgetOpen: false,
    isMinimized: false,
    unreadCount: 0,
    
    // Actions de base
    setInitialized: (initialized) => set({ isInitialized: initialized }),
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    setBotConfig: (config) => set({ botConfig: config }),
    setVisitor: (visitor) => set({ visitor }),
    
    // Conversations
    setConversations: (conversations) => set({ conversations }),
    
    addConversation: (conversation) => set((state) => ({
      conversations: [conversation, ...state.conversations]
    })),
    
    setCurrentConversation: (id) => set({ currentConversationId: id }),
    
    updateConversation: (id, updates) => set((state) => ({
      conversations: state.conversations.map(conv => 
        conv.id === id ? { ...conv, ...updates } : conv
      )
    })),
    
    // Messages
    setMessages: (conversationId, messages) => set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: messages
      }
    })),
    
    addMessage: (message) => set((state) => {
      const conversationMessages = state.messages[message.conversationId] || [];
      
      // Éviter les doublons
      const exists = conversationMessages.some(msg => msg.id === message.id);
      if (exists) return state;
      
      return {
        messages: {
          ...state.messages,
          [message.conversationId]: [...conversationMessages, message]
        }
      };
    }),
    
    updateMessage: (messageId, updates) => set((state) => {
      const newMessages = { ...state.messages };
      
      Object.keys(newMessages).forEach(conversationId => {
        newMessages[conversationId] = newMessages[conversationId].map(msg =>
          msg.id === messageId ? { ...msg, ...updates } : msg
        );
      });
      
      return { messages: newMessages };
    }),
    
    removeOptimisticMessage: (conversationId, optimisticId) => set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).filter(
          msg => msg.id !== optimisticId
        )
      }
    })),
    
    // Agents
    setAvailableAgents: (agents) => set({ availableAgents: agents }),
    
    setCurrentAgent: (agent) => set({ currentAgent: agent }),
    
    updateAgentStatus: (agentId, status) => set((state) => ({
      availableAgents: state.availableAgents.map(agent =>
        agent.id === agentId ? { ...agent, status } : agent
      ),
      currentAgent: state.currentAgent?.id === agentId 
        ? { ...state.currentAgent, status }
        : state.currentAgent
    })),
    
    // Typing indicators
    setTyping: (indicator) => set((state) => {
      const existing = state.typingIndicators.find(
        t => t.conversationId === indicator.conversationId && t.agentId === indicator.agentId
      );
      
      if (existing) {
        return {
          typingIndicators: state.typingIndicators.map(t =>
            t.conversationId === indicator.conversationId && t.agentId === indicator.agentId
              ? indicator
              : t
          )
        };
      }
      
      return {
        typingIndicators: [...state.typingIndicators, indicator]
      };
    }),
    
    clearTyping: (conversationId, agentId) => set((state) => ({
      typingIndicators: state.typingIndicators.filter(t =>
        agentId 
          ? !(t.conversationId === conversationId && t.agentId === agentId)
          : t.conversationId !== conversationId
      )
    })),
    
    // Online status
    setOnlineAgents: (agentIds) => set({ onlineAgents: agentIds }),
    
    addOnlineAgent: (agentId) => set((state) => ({
      onlineAgents: state.onlineAgents.includes(agentId) 
        ? state.onlineAgents 
        : [...state.onlineAgents, agentId]
    })),
    
    removeOnlineAgent: (agentId) => set((state) => ({
      onlineAgents: state.onlineAgents.filter(id => id !== agentId)
    })),
    
    // UI Actions
    openWidget: () => set({ 
      isWidgetOpen: true, 
      isMinimized: false,
      unreadCount: 0 
    }),
    
    closeWidget: () => set({ 
      isWidgetOpen: false, 
      isMinimized: false 
    }),
    
    toggleWidget: () => set((state) => ({ 
      isWidgetOpen: !state.isWidgetOpen,
      isMinimized: false,
      unreadCount: state.isWidgetOpen ? state.unreadCount : 0
    })),
    
    minimize: () => set({ isMinimized: true }),
    maximize: () => set({ isMinimized: false }),
    
    markAsRead: (conversationId) => {
      // Marquer conversation comme lue
      get().updateConversation(conversationId, { unreadCount: 0 });
    },
    
    incrementUnreadCount: () => set((state) => ({
      unreadCount: state.unreadCount + 1
    })),
    
    resetUnreadCount: () => set({ unreadCount: 0 }),
  }))
);

// Sélecteurs utiles
export const selectCurrentMessages = (state: ChatState) => 
  state.currentConversationId ? state.messages[state.currentConversationId] || [] : [];

export const selectCurrentConversation = (state: ChatState) =>
  state.conversations.find(conv => conv.id === state.currentConversationId);

export const selectTypingInCurrentConversation = (state: ChatState) =>
  state.typingIndicators.filter(t => t.conversationId === state.currentConversationId);

export const selectOnlineAgentsCount = (state: ChatState) => state.onlineAgents.length;
