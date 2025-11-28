import { 
  MesaasConfig, 
  InitSessionResponse, 
  SendMessageResponse, 
  BotConfig,
  Conversation,
  Message,
  ApiError 
} from '../types';

// URL backend par défaut - client n'a pas besoin de la spécifier
const DEFAULT_API_URL = 'http://localhost:3001';

class MesaasApiClient {
  private apiKey: string;
  private chatbotId: string;
  private apiUrl: string;
  private sessionToken?: string;
  private visitorId?: string;

  constructor(config: MesaasConfig) {
    this.apiKey = config.apiKey;
    this.chatbotId = config.chatbotId;
    this.apiUrl = DEFAULT_API_URL; // URL fixe dans le SDK
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T | ApiError> {
    const url = `${this.apiUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey,
      ...options.headers as Record<string, string>,
    };

    // Ajouter token session si disponible
    if (this.sessionToken) {
      headers['Authorization'] = `Bearer ${this.sessionToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}`,
          code: data.code,
        };
      }

      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  /**
   * Initialiser session visiteur
   */
  async initSession(metadata: {
    pageUrl: string;
    userAgent: string;
    referrer?: string;
    fingerprint: string;
  }): Promise<InitSessionResponse | ApiError> {
    const result = await this.request<InitSessionResponse>('/api/public/widget/init', {
      method: 'POST',
      body: JSON.stringify({
        chatbotId: this.chatbotId,
        ...metadata,
      }),
    });

    // Stocker token et visitor ID si succès
    if (result.success && result.visitor) {
      this.sessionToken = result.visitor.sessionToken;
      this.visitorId = result.visitor.id;
    }

    return result;
  }

  /**
   * Obtenir configuration du bot
   */
  async getBotConfig(): Promise<BotConfig | ApiError> {
    return this.request<BotConfig>(`/api/public/widget/bot/${this.chatbotId}/config`);
  }

  /**
   * Créer nouvelle conversation
   */
  async createConversation(): Promise<Conversation | ApiError> {
    return this.request<Conversation>('/api/public/widget/conversations', {
      method: 'POST',
      body: JSON.stringify({
        chatbotId: this.chatbotId,
        visitorId: this.visitorId,
      }),
    });
  }

  /**
   * Envoyer message
   */
  async sendMessage(
    conversationId: string, 
    content: string, 
    attachments?: File[]
  ): Promise<SendMessageResponse | ApiError> {
    // Si attachments, utiliser FormData
    if (attachments && attachments.length > 0) {
      const formData = new FormData();
      formData.append('conversationId', conversationId);
      formData.append('content', content);
      
      attachments.forEach((file, index) => {
        formData.append(`attachment_${index}`, file);
      });

      return this.request<SendMessageResponse>('/api/public/widget/messages', {
        method: 'POST',
        body: formData,
        headers: {}, // Pas de Content-Type pour FormData
      });
    }

    // Message texte simple
    return this.request<SendMessageResponse>('/api/public/widget/messages', {
      method: 'POST',
      body: JSON.stringify({
        conversationId,
        content,
      }),
    });
  }

  /**
   * Récupérer messages d'une conversation
   */
  async getMessages(
    conversationId: string, 
    page = 1, 
    limit = 50
  ): Promise<{ messages: Message[]; hasMore: boolean } | ApiError> {
    return this.request<{ messages: Message[]; hasMore: boolean }>(
      `/api/public/widget/conversations/${conversationId}/messages?page=${page}&limit=${limit}`
    );
  }

  /**
   * Récupérer conversations du visiteur
   */
  async getConversations(
    page = 1, 
    limit = 20
  ): Promise<{ conversations: Conversation[]; total: number } | ApiError> {
    return this.request<{ conversations: Conversation[]; total: number }>(
      `/api/public/widget/conversations?visitorId=${this.visitorId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Mettre à jour infos visiteur
   */
  async updateVisitor(data: {
    name?: string;
    email?: string;
    phone?: string;
    customFields?: Record<string, any>;
  }): Promise<{ success: boolean } | ApiError> {
    return this.request<{ success: boolean }>(`/api/public/widget/visitor/${this.visitorId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Tracker activité
   */
  async trackActivity(type: string, data?: Record<string, any>): Promise<{ success: boolean } | ApiError> {
    return this.request<{ success: boolean }>('/api/public/widget/track', {
      method: 'POST',
      body: JSON.stringify({
        visitorId: this.visitorId,
        type,
        data,
      }),
    });
  }

  // Getters
  getSessionToken(): string | undefined {
    return this.sessionToken;
  }

  getVisitorId(): string | undefined {
    return this.visitorId;
  }
}

export default MesaasApiClient;
