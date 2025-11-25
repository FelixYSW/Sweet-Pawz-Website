const API_BASE = '/api';

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'customer';
  name: string;
  email: string;
  createdAt: string;
}

export const fetchUsers = async (token: string): Promise<User[]> => {
  const response = await fetch(`${API_BASE}/auth/users`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Failed to fetch users');
  const data = await response.json();
  return data.users;
};

export const createAdmin = async (token: string, username: string, password: string, name: string, email: string): Promise<User> => {
  const response = await fetch(`${API_BASE}/auth/create-admin`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ username, password, name, email }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create admin');
  }
  const data = await response.json();
  return data.user;
};

