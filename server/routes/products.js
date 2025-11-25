import express from 'express';
import { db } from '../data/database.js';

export const productsRouter = express.Router();

// Get all products (only products, not hamsters)
productsRouter.get('/', (req, res) => {
  const products = db.products.getAll();
  res.json(products);
});

// Get product by ID
productsRouter.get('/:id', (req, res) => {
  const product = db.products.getById(req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// Create product (admin)
productsRouter.post('/', (req, res) => {
  const product = db.products.create(req.body);
  res.status(201).json(product);
});

// Update product (admin)
productsRouter.put('/:id', (req, res) => {
  try {
    console.log(`[Products API] Updating product ${req.params.id} with:`, req.body);
    const product = db.products.update(req.params.id, req.body);
    if (product) {
      console.log(`[Products API] Product updated successfully:`, product.name);
      res.json(product);
    } else {
      console.log(`[Products API] Product not found: ${req.params.id}`);
      res.status(404).json({ error: 'Product not found' });
    }
  } catch (error) {
    console.error('[Products API] Update error:', error);
    res.status(500).json({ error: 'Failed to update product', details: error.message });
  }
});

// Delete product (admin)
productsRouter.delete('/:id', (req, res) => {
  const success = db.products.delete(req.params.id);
  if (success) {
    res.json({ message: 'Product deleted' });
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

