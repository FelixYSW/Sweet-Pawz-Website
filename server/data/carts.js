import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'carts.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[cartsDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty data
  const initial = {};
  writeData(initial);
  return initial;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[cartsDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[cartsDb] Error writing file:', error);
    throw error;
  }
}

// Structure: { userId: { items: [...], total: number, updatedAt: string } }
let carts = readData();

export const cartsDb = {
  // Get cart for a specific user
  getByUserId: (userId) => {
    carts = readData();
    return carts[userId] || { items: [], total: 0, updatedAt: new Date().toISOString() };
  },
  
  // Add item to user's cart
  addItem: (userId, productId, quantity, price) => {
    carts = readData();
    
    if (!carts[userId]) {
      carts[userId] = { items: [], total: 0, updatedAt: new Date().toISOString() };
    }
    
    const cart = carts[userId];
    const existingItem = cart.items.find(item => item.productId === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ productId, quantity, price });
    }
    
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();
    
    writeData(carts);
    return cart;
  },
  
  // Update item quantity in user's cart
  updateItem: (userId, productId, quantity) => {
    carts = readData();
    
    if (!carts[userId]) {
      return null;
    }
    
    const cart = carts[userId];
    const item = cart.items.find(item => item.productId === productId);
    
    if (!item) {
      return null;
    }
    
    if (quantity <= 0) {
      cart.items = cart.items.filter(item => item.productId !== productId);
    } else {
      item.quantity = quantity;
    }
    
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();
    
    writeData(carts);
    return cart;
  },
  
  // Remove item from user's cart
  removeItem: (userId, productId) => {
    carts = readData();
    
    if (!carts[userId]) {
      return null;
    }
    
    const cart = carts[userId];
    cart.items = cart.items.filter(item => item.productId !== productId);
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();
    
    writeData(carts);
    return cart;
  },
  
  // Clear user's cart
  clearCart: (userId) => {
    carts = readData();
    
    if (carts[userId]) {
      carts[userId] = { items: [], total: 0, updatedAt: new Date().toISOString() };
      writeData(carts);
    }
    
    return carts[userId] || { items: [], total: 0, updatedAt: new Date().toISOString() };
  },
  
  // Get all carts (for admin purposes)
  getAll: () => {
    carts = readData();
    return carts;
  }
};

