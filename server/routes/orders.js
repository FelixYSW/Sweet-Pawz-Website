import express from 'express';
import { db } from '../data/database.js';

export const ordersRouter = express.Router();

// Create order
ordersRouter.post('/', (req, res) => {
  const order = db.orders.create(req.body);
  res.status(201).json(order);
});

// Get all orders
ordersRouter.get('/', (req, res) => {
  const orders = db.orders.getAll();
  res.json(orders);
});

// Get order by ID
ordersRouter.get('/:id', (req, res) => {
  const order = db.orders.getById(req.params.id);
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// Update order status (admin)
ordersRouter.put('/:id', (req, res) => {
  const order = db.orders.getById(req.params.id);
  if (order) {
    const updatedOrder = db.orders.update(req.params.id, req.body);
    res.json(updatedOrder);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

