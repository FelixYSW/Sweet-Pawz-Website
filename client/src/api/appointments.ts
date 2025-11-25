const API_BASE = '/api';

export interface Appointment {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  purpose: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export const createAppointment = async (appointmentData: Omit<Appointment, 'id' | 'status' | 'createdAt'>): Promise<Appointment> => {
  const response = await fetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(appointmentData),
  });
  if (!response.ok) throw new Error('Failed to create appointment');
  return response.json();
};

export const fetchAppointments = async (): Promise<Appointment[]> => {
  const response = await fetch(`${API_BASE}/appointments`);
  if (!response.ok) throw new Error('Failed to fetch appointments');
  return response.json();
};

export const updateAppointmentStatus = async (id: string, status: 'approved' | 'rejected'): Promise<Appointment> => {
  const response = await fetch(`${API_BASE}/appointments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update appointment');
  return response.json();
};

export const fetchCustomerAppointments = async (email: string): Promise<Appointment[]> => {
  const allAppointments = await fetchAppointments();
  return allAppointments.filter(appointment => appointment.email.toLowerCase() === email.toLowerCase());
};

