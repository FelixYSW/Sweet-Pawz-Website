import express from 'express';
import { db } from '../data/database.js';

export const authRouter = express.Router();

// Login endpoint
authRouter.post('/login', (req, res) => {
  const { username, password, sessionId } = req.body;

  const user = db.users.getByUsername(username);

  if (user && user.password === password) {
    const token = `token-${user.id}-${Date.now()}`;
    
    // Migrate session cart to user cart if sessionId provided
    if (sessionId && user.role === 'customer') {
      try {
        const sessionCart = db.cart.get(sessionId);
        if (sessionCart && sessionCart.items && sessionCart.items.length > 0) {
          // Merge session cart items into user cart
          const allProducts = [...db.hamsters.getAll(), ...db.products.getAll()];
          sessionCart.items.forEach(item => {
            const product = allProducts.find(p => p.id === item.productId);
            if (product) {
              db.userCarts.addItem(user.id, item.productId, item.quantity, item.price);
            }
          });
          // Clear session cart after migration
          db.cart.clear(sessionId);
        }
      } catch (error) {
        console.error('Error migrating cart on login:', error);
        // Continue with login even if cart migration fails
      }
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      success: true,
      user: userWithoutPassword,
      token
    });
  } else {
    res.status(401).json({ success: false, error: 'Invalid username or password' });
  }
});

// Register customer endpoint
authRouter.post('/register', (req, res) => {
  const { username, password, name, email } = req.body;

  if (!username || !password || !name || !email) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  // Check if username already exists
  if (db.users.getByUsername(username)) {
    return res.status(400).json({ success: false, error: 'Username already exists' });
  }

  // Create customer account
  const newUser = db.users.create({
    username,
    password,
    name,
    email,
    role: 'customer'
  });

  const token = `token-${newUser.id}-${Date.now()}`;
  
  // Migrate session cart to user cart if sessionId provided
  const { sessionId } = req.body;
  if (sessionId) {
    try {
      const sessionCart = db.cart.get(sessionId);
      if (sessionCart && sessionCart.items && sessionCart.items.length > 0) {
        // Merge session cart items into user cart
        const allProducts = [...db.hamsters.getAll(), ...db.products.getAll()];
        sessionCart.items.forEach(item => {
          const product = allProducts.find(p => p.id === item.productId);
          if (product) {
            db.userCarts.addItem(newUser.id, item.productId, item.quantity, item.price);
          }
        });
        // Clear session cart after migration
        db.cart.clear(sessionId);
      }
    } catch (error) {
      console.error('Error migrating cart on registration:', error);
      // Continue with registration even if cart migration fails
    }
  }

  res.status(201).json({
    success: true,
    user: newUser,
    token
  });
});

// Create admin account (admin only)
authRouter.post('/create-admin', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token || !token.startsWith('token-')) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const userId = parseInt(token.split('-')[1]);
  const currentUser = db.users.getById(userId);
  
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Only admins can create admin accounts' });
  }

  const { username, password, name, email } = req.body;

  if (!username || !password || !name || !email) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  // Check if username already exists
  if (db.users.getByUsername(username)) {
    return res.status(400).json({ success: false, error: 'Username already exists' });
  }

  // Create admin account
  const newAdmin = db.users.create({
    username,
    password,
    name,
    email,
    role: 'admin'
  });

  res.status(201).json({
    success: true,
    user: newAdmin
  });
});

// Get all users (admin only)
authRouter.get('/users', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token || !token.startsWith('token-')) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const userId = parseInt(token.split('-')[1]);
  const currentUser = db.users.getById(userId);
  
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Only admins can view users' });
  }

  const allUsers = db.users.getAll();
  res.json({ success: true, users: allUsers });
});

// Verify token endpoint
authRouter.get('/verify', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token && token.startsWith('token-')) {
    const userId = parseInt(token.split('-')[1]);
    const user = db.users.getById(userId);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false });
    }
  } else {
    res.status(401).json({ success: false });
  }
});

