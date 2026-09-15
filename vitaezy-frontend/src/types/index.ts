export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: 'GITHUB' | 'GOOGLE' | 'LOCAL';
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}
