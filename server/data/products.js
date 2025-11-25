import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'products.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[productsDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty array
  const emptyData = [];
  writeData(emptyData);
  return emptyData;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[productsDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[productsDb] Error writing file:', error);
    throw error;
  }
}

// Initialize data
let products = readData();

export const productsDb = {
  getAll: () => {
    products = readData(); // Always read fresh data
    return products;
  },
  getById: (id) => {
    products = readData();
    return products.find(p => p.id === id);
  },
  create: (productData) => {
    products = readData();
    const product = {
      ...productData,
      id: `product-${Date.now()}`,
      category: 'product'
    };
    products.push(product);
    writeData(products);
    return product;
  },
  update: (id, updates) => {
    products = readData();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updates };
      writeData(products);
      console.log(`[productsDb] Updated product ${id}:`, products[index]);
      return products[index];
    }
    return null;
  },
  delete: (id) => {
    products = readData();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products.splice(index, 1);
      writeData(products);
      return true;
    }
    return false;
  }
};
