const API_BASE = '/api';

export interface Promotion {
  id: string;
  title: string;
  description: string;
  image?: string;
  buttonText?: string;
  buttonLink?: string;
  isActive: boolean;
  createdAt: string;
}

export const fetchPromotions = async (): Promise<Promotion[]> => {
  const response = await fetch(`${API_BASE}/promotions`);
  if (!response.ok) throw new Error('Failed to fetch promotions');
  return response.json();
};

export const fetchActivePromotion = async (): Promise<Promotion | null> => {
  const response = await fetch(`${API_BASE}/promotions/active`);
  if (!response.ok) throw new Error('Failed to fetch active promotion');
  return response.json();
};

export const fetchAllActivePromotions = async (): Promise<Promotion[]> => {
  const response = await fetch(`${API_BASE}/promotions/active/all`);
  if (!response.ok) throw new Error('Failed to fetch active promotions');
  return response.json();
};

export const createPromotion = async (promotion: Omit<Promotion, 'id' | 'createdAt'>): Promise<Promotion> => {
  const response = await fetch(`${API_BASE}/promotions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(promotion),
  });
  if (!response.ok) throw new Error('Failed to create promotion');
  return response.json();
};

export const updatePromotion = async (id: string, updates: Partial<Promotion>): Promise<Promotion> => {
  const response = await fetch(`${API_BASE}/promotions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update promotion');
  return response.json();
};

export const deletePromotion = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/promotions/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete promotion');
};

