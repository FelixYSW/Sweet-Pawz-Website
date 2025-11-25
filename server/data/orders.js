import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'orders.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(data);
      return { orders: parsed.orders || [], orderIdCounter: parsed.orderIdCounter || 1000 };
    }
  } catch (error) {
    console.error('[ordersDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty data
  const initial = { orders: [], orderIdCounter: 1000 };
  writeData(initial);
  return initial;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[ordersDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[ordersDb] Error writing file:', error);
    throw error;
  }
}

// Initialize data
let { orders, orderIdCounter } = readData();

export const ordersDb = {
  create: (orderData) => {
    const data = readData();
    orders = data.orders;
    orderIdCounter = data.orderIdCounter;
    
    const order = {
      id: `ORD-${orderIdCounter++}`,
      ...orderData,
      status: 'pending collection',
      createdAt: new Date().toISOString()
    };
    orders.push(order);
    writeData({ orders, orderIdCounter });
    return order;
  },
  getAll: () => {
    const data = readData();
    orders = data.orders;
    return orders;
  },
  getById: (id) => {
    const data = readData();
    orders = data.orders;
    return orders.find(o => o.id === id);
  },
  update: (id, updates) => {
    const data = readData();
    orders = data.orders;
    orderIdCounter = data.orderIdCounter;
    
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders[index] = { ...orders[index], ...updates };
      writeData({ orders, orderIdCounter });
      return orders[index];
    }
    return null;
  },
  delete: (id) => {
    const data = readData();
    orders = data.orders;
    orderIdCounter = data.orderIdCounter;
    
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders.splice(index, 1);
      writeData({ orders, orderIdCounter });
      return true;
    }
    return false;
  }
};
