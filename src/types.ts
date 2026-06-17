export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'other';
  timestamp: string;
  image?: string;
  voice?: string;
  status?: 'sent' | 'delivered' | 'read';
  reaction?: string;
  file?: {
    name: string;
    size: string;
    type: string;
  };
}

export interface ChatProfile {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'typing';
  subtitleEn: string;
  subtitleHi: string;
  isAI?: boolean;
  isGroup?: boolean;
}

export interface AppThemeColor {
  name: string;
  id: string;
  hex: string;
  tailwindClass: string;
  bgTailwindClass: string;
  textTailwindClass: string;
  borderTailwindClass: string;
}
