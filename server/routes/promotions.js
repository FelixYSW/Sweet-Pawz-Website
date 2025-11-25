import express from 'express';
import { db } from '../data/database.js';

export const promotionsRouter = express.Router();

// Get all promotions
promotionsRouter.get('/', (req, res) => {
  const promotions = db.promotions.getAll();
  res.json(promotions);
});

// Get active promotion (single - for backward compatibility)
promotionsRouter.get('/active', (req, res) => {
  const promotion = db.promotions.getActive();
  res.json(promotion);
});

// Get all active promotions
promotionsRouter.get('/active/all', (req, res) => {
  const activePromotions = db.promotions.getAllActive();
  res.json(activePromotions);
});

// Create promotion
promotionsRouter.post('/', (req, res) => {
  try {
    // Validate required fields
    if (!req.body.title || !req.body.description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }
    
    const promotion = db.promotions.create(req.body);
    res.status(201).json(promotion);
  } catch (error) {
    console.error('Error creating promotion:', error);
    res.status(500).json({ error: 'Failed to create promotion', details: error.message });
  }
});

// Update promotion
promotionsRouter.put('/:id', (req, res) => {
  const promotion = db.promotions.update(req.params.id, req.body);
  if (promotion) {
    res.json(promotion);
  } else {
    res.status(404).json({ error: 'Promotion not found' });
  }
});

// Delete promotion
promotionsRouter.delete('/:id', (req, res) => {
  const success = db.promotions.delete(req.params.id);
  if (success) {
    res.json({ message: 'Promotion deleted' });
  } else {
    res.status(404).json({ error: 'Promotion not found' });
  }
});

