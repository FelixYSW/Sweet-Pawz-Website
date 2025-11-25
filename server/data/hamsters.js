import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'hamsters.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[hamstersDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty array
  const emptyData = [];
  writeData(emptyData);
  return emptyData;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[hamstersDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[hamstersDb] Error writing file:', error);
    throw error;
  }
}

// Initialize data
let hamsters = readData();

export const hamstersDb = {
  getAll: () => {
    hamsters = readData(); // Always read fresh data
    return hamsters;
  },
  getById: (id) => {
    hamsters = readData();
    return hamsters.find(h => h.id === id);
  },
  create: (hamsterData) => {
    hamsters = readData();
    const hamster = {
      ...hamsterData,
      id: `hamster-${Date.now()}`,
      category: 'hamster'
    };
    hamsters.push(hamster);
    writeData(hamsters);
    return hamster;
  },
  update: (id, updates) => {
    hamsters = readData();
    const index = hamsters.findIndex(h => h.id === id);
    if (index !== -1) {
      hamsters[index] = { ...hamsters[index], ...updates };
      writeData(hamsters);
      console.log(`[hamstersDb] Updated hamster ${id}:`, hamsters[index]);
      return hamsters[index];
    }
    return null;
  },
  delete: (id) => {
    hamsters = readData();
    const index = hamsters.findIndex(h => h.id === id);
    if (index !== -1) {
      hamsters.splice(index, 1);
      writeData(hamsters);
      return true;
    }
    return false;
  }
};
