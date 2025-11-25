// Import separate databases
import { hamstersDb } from './hamsters.js';
import { productsDb } from './products.js';
import { ordersDb } from './orders.js';
import { appointmentsDb } from './appointments.js';
import { usersDb } from './users.js';
import { promotionsDb } from './promotions.js';
import { cartsDb } from './carts.js';

// Cart (session-based, kept in main database)
let cart = {};

// Debug: Check if databases are loaded correctly
console.log('[Database] Hamsters count:', hamstersDb.getAll().length);
console.log('[Database] Products count:', productsDb.getAll().length);

export const db = {
  // Products (combines hamsters and products for backward compatibility)
  products: {
    getAll: () => {
      console.log('[Database.getAll] Function called');
      const hamsters = hamstersDb.getAll();
      console.log('[Database.getAll] hamstersDb.getAll() returned:', hamsters.length, 'items');
      const products = productsDb.getAll();
      console.log('[Database.getAll] productsDb.getAll() returned:', products.length, 'items');
      const combined = [...hamsters, ...products];
      console.log('[Database.getAll] Combined array length:', combined.length);
      console.log('[Database.getAll] Combined hamsters count:', combined.filter(p => p.category === 'hamster').length);
      console.log('[Database.getAll] Combined products count:', combined.filter(p => p.category === 'product').length);
      return combined;
    },
    getById: (id) => {
      const hamster = hamstersDb.getById(id);
      if (hamster) return hamster;
      return productsDb.getById(id);
    },
    getByCategory: (category) => {
      if (category === 'hamster') return hamstersDb.getAll();
      if (category === 'product') return productsDb.getAll();
      return [...hamstersDb.getAll(), ...productsDb.getAll()];
    },
    create: (product) => {
      if (product.category === 'hamster') {
        return hamstersDb.create(product);
      } else if (product.category === 'product') {
        return productsDb.create(product);
      }
      // Default to hamster if category not specified
      return hamstersDb.create({ ...product, category: 'hamster' });
    },
    update: (id, updates) => {
      const hamster = hamstersDb.getById(id);
      if (hamster) {
        return hamstersDb.update(id, updates);
      }
      return productsDb.update(id, updates);
    },
    delete: (id) => {
      const hamster = hamstersDb.getById(id);
      if (hamster) {
        return hamstersDb.delete(id);
      }
      return productsDb.delete(id);
    }
  },
  // Separate database access
  hamsters: hamstersDb,
  products: productsDb,
  cart: {
    get: (sessionId) => cart[sessionId] || { items: [], total: 0 },
    add: (sessionId, productId, quantity = 1) => {
      if (!cart[sessionId]) cart[sessionId] = { items: [], total: 0 };
      const allProducts = [...hamstersDb.getAll(), ...productsDb.getAll()];
      const product = allProducts.find(p => p.id === productId);
      if (!product) return null;
      
      const existingItem = cart[sessionId].items.find(item => item.productId === productId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart[sessionId].items.push({ productId, quantity, price: product.price });
      }
      db.cart.updateTotal(sessionId);
      return cart[sessionId];
    },
    remove: (sessionId, productId) => {
      if (!cart[sessionId]) return null;
      cart[sessionId].items = cart[sessionId].items.filter(item => item.productId !== productId);
      db.cart.updateTotal(sessionId);
      return cart[sessionId];
    },
    update: (sessionId, productId, quantity) => {
      if (!cart[sessionId]) return null;
      const item = cart[sessionId].items.find(item => item.productId === productId);
      if (item) {
        item.quantity = quantity;
        db.cart.updateTotal(sessionId);
      }
      return cart[sessionId];
    },
    clear: (sessionId) => {
      cart[sessionId] = { items: [], total: 0 };
      return cart[sessionId];
    },
    updateTotal: (sessionId) => {
      if (!cart[sessionId]) return;
      cart[sessionId].total = cart[sessionId].items.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
      }, 0);
    }
  },
  // Orders database
  orders: ordersDb,
  // Appointments database
  appointments: appointmentsDb,
  // Promotions database
  promotions: promotionsDb,
  // Users database
  users: usersDb,
  // User-based carts database
  userCarts: cartsDb
};

