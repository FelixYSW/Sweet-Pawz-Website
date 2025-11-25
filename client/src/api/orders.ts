import { Order } from '../types';

const API_BASE = '/api';

export const createOrder = async (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> => {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  if (!response.ok) throw new Error('Failed to create order');
  return response.json();
};

export const fetchOrders = async (): Promise<Order[]> => {
  const response = await fetch(`${API_BASE}/orders`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
};

export const fetchOrder = async (id: string): Promise<Order> => {
  const response = await fetch(`${API_BASE}/orders/${id}`);
  if (!response.ok) throw new Error('Failed to fetch order');
  return response.json();
};

export const updateOrderStatus = async (id: string, status: Order['status']): Promise<Order> => {
  const response = await fetch(`${API_BASE}/orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update order status');
  return response.json();
};

export const fetchCustomerOrders = async (email: string): Promise<Order[]> => {
  const allOrders = await fetchOrders();
  return allOrders.filter(order => order.email.toLowerCase() === email.toLowerCase());
};

