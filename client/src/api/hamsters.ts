import { Product } from '../types';

const API_BASE = '/api';

export const fetchHamsters = async (): Promise<Product[]> => {
  const response = await fetch(`${API_BASE}/hamsters`);
  if (!response.ok) throw new Error('Failed to fetch hamsters');
  return response.json();
};

export const fetchHamster = async (id: string): Promise<Product> => {
  const response = await fetch(`${API_BASE}/hamsters/${id}`);
  if (!response.ok) throw new Error('Failed to fetch hamster');
  return response.json();
};

export const createHamster = async (hamsterData: Omit<Product, 'id'>): Promise<Product> => {
  const response = await fetch(`${API_BASE}/hamsters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(hamsterData),
  });
  if (!response.ok) throw new Error('Failed to create hamster');
  return response.json();
};

export const updateHamster = async (id: string, hamsterData: Partial<Product>): Promise<Product> => {
  const response = await fetch(`${API_BASE}/hamsters/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(hamsterData),
  });
  if (!response.ok) throw new Error('Failed to update hamster');
  return response.json();
};

export const deleteHamster = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/hamsters/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete hamster');
};

