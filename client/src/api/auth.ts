const API_BASE = '/api';

export interface LoginResponse {
  success: boolean;
  user?: {
    id: number;
    username: string;
    role: 'customer' | 'admin';
    name: string;
  };
  token?: string;
  error?: string;
}

export const login = async (username: string, password: string, sessionId?: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, sessionId }),
  });
  return response.json();
};

export const register = async (username: string, password: string, name: string, email: string, sessionId?: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, name, email, sessionId }),
  });
  return response.json();
};

export const verifyToken = async (token: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE}/auth/verify`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return response.json();
};

