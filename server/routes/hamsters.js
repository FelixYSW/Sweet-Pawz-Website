import express from 'express';
import { db } from '../data/database.js';

export const hamstersRouter = express.Router();

// Get all hamsters
hamstersRouter.get('/', (req, res) => {
  const hamsters = db.hamsters.getAll();
  res.json(hamsters);
});

// Get hamster by ID
hamstersRouter.get('/:id', (req, res) => {
  const hamster = db.hamsters.getById(req.params.id);
  if (hamster) {
    res.json(hamster);
  } else {
    res.status(404).json({ error: 'Hamster not found' });
  }
});

// Create hamster (admin)
hamstersRouter.post('/', (req, res) => {
  const hamster = db.hamsters.create(req.body);
  res.status(201).json(hamster);
});

// Update hamster (admin)
hamstersRouter.put('/:id', (req, res) => {
  try {
    console.log(`[Hamsters API] Updating hamster ${req.params.id} with:`, req.body);
    const hamster = db.hamsters.update(req.params.id, req.body);
    if (hamster) {
      console.log(`[Hamsters API] Hamster updated successfully:`, hamster.name);
      res.json(hamster);
    } else {
      console.log(`[Hamsters API] Hamster not found: ${req.params.id}`);
      res.status(404).json({ error: 'Hamster not found' });
    }
  } catch (error) {
    console.error('[Hamsters API] Update error:', error);
    res.status(500).json({ error: 'Failed to update hamster', details: error.message });
  }
});

// Delete hamster (admin)
hamstersRouter.delete('/:id', (req, res) => {
  const success = db.hamsters.delete(req.params.id);
  if (success) {
    res.json({ message: 'Hamster deleted' });
  } else {
    res.status(404).json({ error: 'Hamster not found' });
  }
});

