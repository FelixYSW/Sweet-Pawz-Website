import express from 'express';
import { db } from '../data/database.js';

export const appointmentsRouter = express.Router();

// Get all appointments
appointmentsRouter.get('/', (req, res) => {
  const appointments = db.appointments.getAll();
  res.json(appointments);
});

// Get appointment by ID
appointmentsRouter.get('/:id', (req, res) => {
  const appointment = db.appointments.getById(req.params.id);
  if (appointment) {
    res.json(appointment);
  } else {
    res.status(404).json({ error: 'Appointment not found' });
  }
});

// Create appointment request
appointmentsRouter.post('/', (req, res) => {
  const appointment = db.appointments.create(req.body);
  res.status(201).json(appointment);
});

// Update appointment (approve/reject)
appointmentsRouter.put('/:id', (req, res) => {
  const appointment = db.appointments.update(req.params.id, req.body);
  if (appointment) {
    res.json(appointment);
  } else {
    res.status(404).json({ error: 'Appointment not found' });
  }
});

// Delete appointment
appointmentsRouter.delete('/:id', (req, res) => {
  const success = db.appointments.delete(req.params.id);
  if (success) {
    res.json({ message: 'Appointment deleted' });
  } else {
    res.status(404).json({ error: 'Appointment not found' });
  }
});

