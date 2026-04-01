export interface User {
  id: string;
  name: string;
  email: string;
  debateCount: number;
  createdAt: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface DebateSession {
  _id: string;
  title: string;
  topic: string;
  category: 'philosophy' | 'psychology' | 'sociology';
  messages: Message[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
