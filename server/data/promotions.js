import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'promotions.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(data);
      return { promotions: parsed.promotions || [], promotionIdCounter: parsed.promotionIdCounter || 1 };
    }
  } catch (error) {
    console.error('[promotionsDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty data
  const initial = { promotions: [], promotionIdCounter: 1 };
  writeData(initial);
  return initial;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[promotionsDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[promotionsDb] Error writing file:', error);
    throw error;
  }
}

// Initialize data
let { promotions, promotionIdCounter } = readData();

export const promotionsDb = {
  create: (promotionData) => {
    const data = readData();
    promotions = data.promotions;
    promotionIdCounter = data.promotionIdCounter;
    
    const promotion = {
      id: `PROMO-${promotionIdCounter++}`,
      ...promotionData,
      isActive: promotionData.isActive !== undefined ? promotionData.isActive : true,
      createdAt: new Date().toISOString()
    };
    promotions.push(promotion);
    writeData({ promotions, promotionIdCounter });
    return promotion;
  },
  getAll: () => {
    const data = readData();
    promotions = data.promotions;
    return promotions;
  },
  getById: (id) => {
    const data = readData();
    promotions = data.promotions;
    return promotions.find(p => p.id === id);
  },
  getActive: () => {
    const data = readData();
    promotions = data.promotions;
    return promotions.find(p => p.isActive) || null;
  },
  getAllActive: () => {
    const data = readData();
    promotions = data.promotions;
    return promotions.filter(p => p.isActive);
  },
  update: (id, updates) => {
    const data = readData();
    promotions = data.promotions;
    promotionIdCounter = data.promotionIdCounter;
    
    const index = promotions.findIndex(p => p.id === id);
    if (index !== -1) {
      promotions[index] = { ...promotions[index], ...updates };
      writeData({ promotions, promotionIdCounter });
      return promotions[index];
    }
    return null;
  },
  delete: (id) => {
    const data = readData();
    promotions = data.promotions;
    promotionIdCounter = data.promotionIdCounter;
    
    const index = promotions.findIndex(p => p.id === id);
    if (index !== -1) {
      promotions.splice(index, 1);
      writeData({ promotions, promotionIdCounter });
      return true;
    }
    return false;
  }
};
