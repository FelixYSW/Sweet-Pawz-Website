import { Cart, CartItem } from '../types';
import { useAuthStore } from '../store/authStore';

const API_BASE = '/api';

// Helper to get auth headers
const getAuthHeaders = () => {
  const { token } = useAuthStore.getState();
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const fetchCart = async (sessionId?: string): Promise<Cart> => {
  const url = sessionId ? `${API_BASE}/cart/${sessionId}` : `${API_BASE}/cart`;
  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Failed to fetch cart');
  return response.json();
};

export const addToCart = async (sessionId: string | undefined, productId: string, quantity: number): Promise<Cart> => {
  const url = sessionId ? `${API_BASE}/cart/${sessionId}/items` : `${API_BASE}/cart/items`;
  const response = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ productId, quantity, sessionId }),
  });
  if (!response.ok) throw new Error('Failed to add to cart');
  return response.json();
};

export const updateCartItem = async (sessionId: string | undefined, productId: string, quantity: number): Promise<Cart> => {
  const url = sessionId ? `${API_BASE}/cart/${sessionId}/items/${productId}` : `${API_BASE}/cart/items/${productId}`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ quantity, sessionId }),
  });
  if (!response.ok) throw new Error('Failed to update cart');
  return response.json();
};

export const removeFromCart = async (sessionId: string | undefined, productId: string): Promise<Cart> => {
  const url = sessionId ? `${API_BASE}/cart/${sessionId}/items/${productId}` : `${API_BASE}/cart/items/${productId}`;
  const response = await fetch(url, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Failed to remove from cart');
  return response.json();
};

export const clearCart = async (sessionId?: string): Promise<Cart> => {
  const url = sessionId ? `${API_BASE}/cart/${sessionId}` : `${API_BASE}/cart`;
  const response = await fetch(url, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Failed to clear cart');
  return response.json();
};

