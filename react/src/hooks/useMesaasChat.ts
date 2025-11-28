import { useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore } from '../stores/chat-store';
import MesaasApiClient from '../api/client';
import { MesaasConfig, Message, Agent, ApiError } from '../types';
import { generateFingerprint } from '../utils/fingerprint';

const isApiError = (response: unknown): response is ApiError => {
  return !!response && typeof response === 'object' && 'success' in response && (response as ApiError).success === false;
};

export const useMesaasChat = (config: MesaasConfig) => {
  const socketRef = useRef<Socket | null>(null);
  const apiClientRef = useRef<MesaasApiClient | null>(null);
  
  const {
    isInitialized,
    isLoading,
    error,
    botConfig,
    visitor,
    currentConversationId,
    setInitialized,
    setLoading,
    setError,
    setBotConfig,
    setVisitor,
    setConversations,
    addConversation,
    setCurrentConversation,
    addMessage,
    removeOptimisticMessage,
    setAvailableAgents,
    setCurrentAgent,
    updateAgentStatus,
    setTyping,
    clearTyping,
    setOnlineAgents,
    addOnlineAgent,
    removeOnlineAgent,
    incrementUnreadCount,
    isWidgetOpen
  } = useChatStore();

  // Initialiser API client
  useEffect(() => {
    apiClientRef.current = new MesaasApiClient(config);
  }, [config.apiKey, config.chatbotId]);

  // Initialiser session
  const initializeSession = useCallback(async () => {
    if (!apiClientRef.current || isInitialized) return;

    setLoading(true);
    setError(null);

    try {
      const fingerprint = await generateFingerprint();
      
      const result = await apiClientRef.current.initSession({
        pageUrl: window.location.href,
        userAgent: navigator.userAgent,
        referrer: document.referrer,
        fingerprint,
      });

      if (isApiError(result)) {
        throw new Error(result.error);
      }

      // Stocker données session
      setBotConfig(result.botConfig);
      setVisitor(result.visitor);
      setAvailableAgents(result.botConfig.agents);

      // Charger conversations existantes
      if (result.existingConversations) {
        setConversations(result.existingConversations);
      }

      // Initialiser Socket.io
      await initializeSocket();

      setInitialized(true);
      
      // Callback onReady
      config.onReady?.();

      // Tracker initialisation
      await apiClientRef.current.trackActivity('widget_opened', {
        page_url: window.location.href
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Initialization failed';
      setError(errorMessage);
      console.error('MesaaS Chat initialization error:', err);
    } finally {
      setLoading(false);
    }
  }, [
    config.apiKey,
    config.chatbotId,
    config.onReady,
    isInitialized,
  ]);

  // Initialiser Socket.io
  const initializeSocket = useCallback(async () => {
    if (!apiClientRef.current || !visitor) return;

    const socketUrl = 'http://localhost:3001'; // URL fixehttps://api.mesaas.ai
    
    socketRef.current = io(socketUrl, {
      auth: {
        token: visitor.sessionToken,
        type: 'visitor',
        visitorId: visitor.id,
      },
      transports: ['websocket', 'polling']
    });

    // Événements de connexion
    socketRef.current.on('connect', () => {
      console.log('✅ MesaaS Socket connected');
    });

    socketRef.current.on('disconnect', (reason) => {
      console.log('❌ MesaaS Socket disconnected:', reason);
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('🔌 MesaaS Socket error:', error);
    });

    // Événements de messages
    socketRef.current.on('message_received', (message: Message) => {
      addMessage({
        ...message,
        timestamp: new Date(message.timestamp)
      });

      // Incrémenter unread si widget fermé
      if (!isWidgetOpen) {
        incrementUnreadCount();
      }

      // Callback onMessageSent
      config.onMessageSent?.(message);
    });

    // Événements d'agents
    socketRef.current.on('agent_joined', (data: { agent: Agent; conversationId: string }) => {
      setCurrentAgent(data.agent);
      updateAgentStatus(data.agent.id, 'online');
      
      // Callback onAgentJoined
      config.onAgentJoined?.(data.agent);
    });

    socketRef.current.on('agent_left', (data: { agentId: string; conversationId: string }) => {
      setCurrentAgent(null);
      clearTyping(data.conversationId, data.agentId);
    });

    // Typing indicators
    socketRef.current.on('agent_typing_start', (data: { 
      conversationId: string; 
      agentId: string; 
      agentName: string; 
    }) => {
      setTyping({
        conversationId: data.conversationId,
        agentId: data.agentId,
        agentName: data.agentName,
        isTyping: true
      });
    });

    socketRef.current.on('agent_typing_stop', (data: { 
      conversationId: string; 
      agentId: string; 
    }) => {
      clearTyping(data.conversationId, data.agentId);
    });

    // Présence agents
    socketRef.current.on('agents_online', (agentIds: string[]) => {
      setOnlineAgents(agentIds);
    });

    socketRef.current.on('agent_online', (agentId: string) => {
      addOnlineAgent(agentId);
      updateAgentStatus(agentId, 'online');
    });

    socketRef.current.on('agent_offline', (agentId: string) => {
      removeOnlineAgent(agentId);
      updateAgentStatus(agentId, 'offline');
    });

  }, [
    visitor?.id,
    visitor?.sessionToken,
    config.onMessageSent,
    config.onAgentJoined,
    isWidgetOpen,
  ]);

  // Créer nouvelle conversation
  const startConversation = useCallback(async () => {
    if (!apiClientRef.current) {
      throw new Error('API client not initialized');
    }

    const result = await apiClientRef.current.createConversation();

    if (isApiError(result)) {
      throw new Error(result.error);
    }

    addConversation(result);
    setCurrentConversation(result.id);

    // Rejoindre room Socket.io
    if (socketRef.current) {
      socketRef.current.emit('join_conversation', { 
        conversationId: result.id 
      });
    }

    // Callback onConversationStarted
    config.onConversationStarted?.(result.id);

    return result;
  }, [config.onConversationStarted]);

  // Envoyer message
  const sendMessage = useCallback(async (
    content: string, 
    attachments?: File[]
  ) => {
    if (!apiClientRef.current || !currentConversationId) {
      throw new Error('No active conversation');
    }

    // Message optimiste
    const optimisticMessage: Message = {
      id: `optimistic-${Date.now()}`,
      conversationId: currentConversationId,
      content: content.trim(),
      senderType: 'user',
      timestamp: new Date(),
      isOptimistic: true,
    };

    addMessage(optimisticMessage);

    try {
      // Envoyer via Socket.io si connecté
      if (socketRef.current?.connected) {
        socketRef.current.emit('send_message', {
          conversationId: currentConversationId,
          content: content.trim(),
          attachments: attachments?.map(f => f.name) || [],
        });
      } else {
        // Fallback HTTP
        const result = await apiClientRef.current.sendMessage(
          currentConversationId,
          content.trim(),
          attachments
        );

        if (isApiError(result)) {
          throw new Error(result.error);
        }

        // Remplacer message optimiste
        removeOptimisticMessage(currentConversationId, optimisticMessage.id);
        addMessage(result.message);

        // Ajouter réponse IA si présente
        if (result.aiResponse) {
          addMessage(result.aiResponse);
        }
      }

    } catch (error) {
      // Supprimer message optimiste en cas d'erreur
      removeOptimisticMessage(currentConversationId, optimisticMessage.id);
      throw error;
    }
  }, [currentConversationId]);

  // Rejoindre conversation existante
  const joinConversation = useCallback((conversationId: string) => {
    setCurrentConversation(conversationId);
    
    if (socketRef.current) {
      socketRef.current.emit('join_conversation', { conversationId });
    }
  }, []);

  // Quitter conversation
  const leaveConversation = useCallback(() => {
    if (currentConversationId && socketRef.current) {
      socketRef.current.emit('leave_conversation', { 
        conversationId: currentConversationId 
      });
    }
    
    setCurrentConversation(null);
  }, [currentConversationId]);

  // Envoyer typing indicator
  const sendTyping = useCallback((isTyping: boolean) => {
    if (!currentConversationId || !socketRef.current) return;

    socketRef.current.emit(
      isTyping ? 'typing_start' : 'typing_stop',
      { conversationId: currentConversationId }
    );
  }, [currentConversationId]);

  // Mettre à jour infos visiteur
  const updateVisitorInfo = useCallback(async (data: {
    name?: string;
    email?: string;
    phone?: string;
  }) => {
    if (!apiClientRef.current) {
      throw new Error('API client not initialized');
    }

    const result = await apiClientRef.current.updateVisitor(data);

    if (isApiError(result)) {
      throw new Error(result.error);
    }

    // Mettre à jour store local
    if (visitor) {
      setVisitor({ ...visitor, ...data });
    }
  }, [visitor]);

  // Cleanup à la fermeture
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Auto-initialisation
  useEffect(() => {
    if (!isInitialized && config.apiKey && config.chatbotId) {
      initializeSession();
    }
  }, [config.apiKey, config.chatbotId, isInitialized, initializeSession]);

  return {
    // État
    isInitialized,
    isLoading,
    error,
    botConfig,
    visitor,
    
    // Actions
    initializeSession,
    startConversation,
    sendMessage,
    joinConversation,
    leaveConversation,
    sendTyping,
    updateVisitorInfo,
    
    // Socket status
    isSocketConnected: socketRef.current?.connected || false,
  };
};
