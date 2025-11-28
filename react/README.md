# @mesaas/chat-widget

Embeddable React chat widget for MesaaS AI platform. Add intelligent customer support to your website in minutes.

## 🚀 Quick Start

### Installation

```bash
npm install @mesaas/chat-widget
# or
yarn add @mesaas/chat-widget
```

### Basic Usage

```tsx
import { MesaasWidget } from '@mesaas/chat-widget';
import '@mesaas/chat-widget/dist/styles.css';

function App() {
  return (
    <div>
      {/* Your app content */}
      
      <MesaasWidget
        apiKey="your-api-key"
        chatbotId="your-chatbot-id"
      />
    </div>
  );
}
```

That's it! The widget will automatically:
- Initialize visitor session
- Connect to MesaaS backend
- Provide AI-powered responses
- Enable live agent handoff

## 🎨 Customization

### Theme Configuration

```tsx
<MesaasWidget
  apiKey="your-api-key"
  chatbotId="your-chatbot-id"
  theme={{
    primaryColor: '#10b981',
    logo: 'https://yoursite.com/logo.png',
    brandName: 'Your Support',
    welcomeMessage: 'Hi there 👋 How can we help?',
    position: 'bottom-right'
  }}
/>
```

### Advanced Options

```tsx
<MesaasWidget
  apiKey="your-api-key"
  chatbotId="your-chatbot-id"
  
  // UI Options
  autoOpen={false}
  showAgentPhotos={true}
  enableFileUpload={true}
  position="bottom-right"
  
  // Theme
  theme={{
    primaryColor: '#10b981',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    userMessageBg: '#10b981',
    agentMessageBg: '#f3f4f6',
    logo: 'https://yoursite.com/logo.png',
    brandName: 'Your Support',
    fontFamily: 'Inter, sans-serif',
    borderRadius: '0.5rem',
    welcomeMessage: 'Hi there 👋',
    offlineMessage: 'We\'re currently offline',
    replyTimeMessage: 'We typically reply in a few hours'
  }}
  
  // Callbacks
  onReady={() => console.log('Widget ready!')}
  onMessageSent={(message) => console.log('Message sent:', message)}
  onAgentJoined={(agent) => console.log('Agent joined:', agent.name)}
  onConversationStarted={(id) => console.log('Conversation started:', id)}
/>
```

## 🎯 Features

### ✅ Core Features
- **One-line integration** - Just API key + chatbot ID
- **AI-powered responses** - Automatic intelligent replies
- **Live agent handoff** - Seamless escalation to human agents
- **Real-time messaging** - WebSocket-based instant communication
- **Multi-conversation** - Support for multiple conversation threads
- **File uploads** - Send images, documents, and attachments
- **Typing indicators** - See when agents are typing
- **Agent photos** - Display agent avatars and status
- **Mobile responsive** - Works perfectly on all devices

### 🎨 Customization
- **Full theming** - Colors, fonts, logos, messages
- **Position control** - Bottom-right or bottom-left
- **Brand integration** - Your logo and brand colors
- **Custom messages** - Welcome, offline, and reply time messages
- **Dark mode** - Automatic dark theme support

### 🔧 Developer Experience
- **TypeScript** - Full type safety included
- **React hooks** - Use `useMesaasChat` for custom implementations
- **Event callbacks** - React to widget events
- **Error handling** - Graceful fallbacks and error states
- **No backend required** - Everything handled by MesaaS

## 📚 API Reference

### MesaasWidget Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `apiKey` | `string` | ✅ | Your MesaaS API key |
| `chatbotId` | `string` | ✅ | Your chatbot ID |
| `theme` | `MesaasTheme` | ❌ | Theme customization |
| `position` | `'bottom-right' \| 'bottom-left'` | ❌ | Widget position |
| `autoOpen` | `boolean` | ❌ | Auto-open widget on load |
| `showAgentPhotos` | `boolean` | ❌ | Show agent avatars |
| `enableFileUpload` | `boolean` | ❌ | Enable file attachments |
| `onReady` | `() => void` | ❌ | Called when widget is ready |
| `onMessageSent` | `(message: Message) => void` | ❌ | Called when message is sent |
| `onAgentJoined` | `(agent: Agent) => void` | ❌ | Called when agent joins |
| `onConversationStarted` | `(id: string) => void` | ❌ | Called when conversation starts |

### MesaasTheme Interface

```typescript
interface MesaasTheme {
  // Colors
  primaryColor?: string;        // Main brand color
  secondaryColor?: string;      // Secondary accent color
  backgroundColor?: string;     // Widget background
  textColor?: string;          // Text color
  userMessageBg?: string;      // User message bubble color
  userMessageText?: string;    // User message text color
  agentMessageBg?: string;     // Agent message bubble color
  agentMessageText?: string;   // Agent message text color
  
  // Branding
  logo?: string;               // Your logo URL
  brandName?: string;          // Brand name in header
  
  // Typography
  fontFamily?: string;         // Custom font
  fontSize?: string;           // Base font size
  
  // Layout
  borderRadius?: string;       // Border radius for elements
  
  // Messages
  welcomeMessage?: string;     // Welcome message text
  offlineMessage?: string;     // Offline message text
  replyTimeMessage?: string;   // Reply time expectation
}
```

## 🔌 Integration Examples

### Next.js

```tsx
// pages/_app.tsx
import { MesaasWidget } from '@mesaas/chat-widget';
import '@mesaas/chat-widget/dist/styles.css';

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <MesaasWidget
        apiKey={process.env.NEXT_PUBLIC_MESAAS_API_KEY}
        chatbotId={process.env.NEXT_PUBLIC_MESAAS_CHATBOT_ID}
      />
    </>
  );
}
```

### Vue.js

```vue
<template>
  <div>
    <!-- Your app -->
    <MesaasWidget
      :api-key="apiKey"
      :chatbot-id="chatbotId"
      :theme="theme"
    />
  </div>
</template>

<script>
import { MesaasWidget } from '@mesaas/chat-widget';
import '@mesaas/chat-widget/dist/styles.css';

export default {
  components: { MesaasWidget },
  data() {
    return {
      apiKey: 'your-api-key',
      chatbotId: 'your-chatbot-id',
      theme: {
        primaryColor: '#10b981'
      }
    };
  }
};
</script>
```

### Vanilla JavaScript

```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="https://unpkg.com/@mesaas/chat-widget/dist/styles.css">
</head>
<body>
  <!-- Your content -->
  
  <div id="mesaas-widget"></div>
  
  <script type="module">
    import { MesaasWidget } from 'https://unpkg.com/@mesaas/chat-widget/dist/index.esm.js';
    import { createRoot } from 'https://unpkg.com/react-dom/client';
    import { createElement } from 'https://unpkg.com/react';
    
    const root = createRoot(document.getElementById('mesaas-widget'));
    root.render(createElement(MesaasWidget, {
      apiKey: 'your-api-key',
      chatbotId: 'your-chatbot-id'
    }));
  </script>
</body>
</html>
```

## 🔧 Advanced Usage

### Custom Hook

```tsx
import { useMesaasChat } from '@mesaas/chat-widget';

function CustomChatComponent() {
  const {
    isInitialized,
    isLoading,
    error,
    sendMessage,
    startConversation,
  } = useMesaasChat({
    apiKey: 'your-api-key',
    chatbotId: 'your-chatbot-id'
  });

  // Build your own UI
  return (
    <div>
      {/* Custom chat interface */}
    </div>
  );
}
```

### Store Access

```tsx
import { useChatStore } from '@mesaas/chat-widget';

function ChatStatus() {
  const { 
    isWidgetOpen, 
    unreadCount, 
    currentAgent 
  } = useChatStore();

  return (
    <div>
      Status: {isWidgetOpen ? 'Open' : 'Closed'}
      Unread: {unreadCount}
      Agent: {currentAgent?.name || 'None'}
    </div>
  );
}
```

## 🛠️ Development

### Setup

```bash
git clone https://github.com/mesaas-ai/chat-widget.git
cd chat-widget
npm install
```

### Build

```bash
npm run build
```

### Development

```bash
npm run dev
```

## 📄 License

MIT License - see [LICENSE](LICENSE) file.

## 🆘 Support

- 📧 Email: support@mesaas.ai
- 📖 Documentation: https://docs.mesaas.ai
- 🐛 Issues: https://github.com/mesaas-ai/chat-widget/issues

---

Made with ❤️ by [MesaaS AI](https://mesaas.ai)
