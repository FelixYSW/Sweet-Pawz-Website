import express from 'express';
import { db } from '../data/database.js';
import { authenticateToken } from '../middleware/auth.js';

export const cartRouter = express.Router();

// Helper function to get cart identifier (userId if logged in, sessionId if guest)
const getCartId = (req) => {
  if (req.user && req.user.id) {
    return `user-${req.user.id}`;
  }
  return req.params.sessionId || req.body.sessionId;
};

// Get cart - supports both user-based and session-based
cartRouter.get('/:sessionId?', authenticateToken, (req, res) => {
  const cartId = getCartId(req);
  
  if (req.user && req.user.id) {
    // User-based cart
    const userCart = db.userCarts.getByUserId(req.user.id);
    res.json({
      items: userCart.items || [],
      total: userCart.total || 0,
      updatedAt: userCart.updatedAt
    });
  } else {
    // Session-based cart (for guests)
    const cart = db.cart.get(cartId);
    res.json(cart);
  }
});

// Add item to cart
cartRouter.post('/:sessionId?/items', authenticateToken, (req, res) => {
  const { productId, quantity } = req.body;
  const cartId = getCartId(req);
  
  // Get product to get price
  const allProducts = [...db.hamsters.getAll(), ...db.products.getAll()];
  const product = allProducts.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  if (req.user && req.user.id) {
    // User-based cart
    const cart = db.userCarts.addItem(req.user.id, productId, quantity || 1, product.price);
    res.json({
      items: cart.items || [],
      total: cart.total || 0,
      updatedAt: cart.updatedAt
    });
  } else {
    // Session-based cart (for guests)
    const cart = db.cart.add(cartId, productId, quantity || 1);
    if (cart) {
      res.json(cart);
    } else {
      res.status(404).json({ error: 'Failed to add to cart' });
    }
  }
});

// Update item quantity
cartRouter.put('/:sessionId?/items/:productId', authenticateToken, (req, res) => {
  const { quantity } = req.body;
  const cartId = getCartId(req);
  
  if (req.user && req.user.id) {
    // User-based cart
    const cart = db.userCarts.updateItem(req.user.id, req.params.productId, quantity);
    if (cart) {
      res.json({
        items: cart.items || [],
        total: cart.total || 0,
        updatedAt: cart.updatedAt
      });
    } else {
      res.status(404).json({ error: 'Cart or item not found' });
    }
  } else {
    // Session-based cart (for guests)
    const cart = db.cart.update(cartId, req.params.productId, quantity);
    if (cart) {
      res.json(cart);
    } else {
      res.status(404).json({ error: 'Cart or item not found' });
    }
  }
});

// Remove item from cart
cartRouter.delete('/:sessionId?/items/:productId', authenticateToken, (req, res) => {
  const cartId = getCartId(req);
  
  if (req.user && req.user.id) {
    // User-based cart
    const cart = db.userCarts.removeItem(req.user.id, req.params.productId);
    if (cart) {
      res.json({
        items: cart.items || [],
        total: cart.total || 0,
        updatedAt: cart.updatedAt
      });
    } else {
      res.status(404).json({ error: 'Cart not found' });
    }
  } else {
    // Session-based cart (for guests)
    const cart = db.cart.remove(cartId, req.params.productId);
    if (cart) {
      res.json(cart);
    } else {
      res.status(404).json({ error: 'Cart not found' });
    }
  }
});

// Clear cart
cartRouter.delete('/:sessionId?', authenticateToken, (req, res) => {
  const cartId = getCartId(req);
  
  if (req.user && req.user.id) {
    // User-based cart
    const cart = db.userCarts.clearCart(req.user.id);
    res.json({
      items: cart.items || [],
      total: cart.total || 0,
      updatedAt: cart.updatedAt
    });
  } else {
    // Session-based cart (for guests)
    const cart = db.cart.clear(cartId);
    res.json(cart);
  }
});

