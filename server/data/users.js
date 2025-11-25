import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'users.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(data);
      return { users: parsed.users || [], userIdCounter: parsed.userIdCounter || 1 };
    }
  } catch (error) {
    console.error('[usersDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty data
  const initial = { users: [], userIdCounter: 1 };
  writeData(initial);
  return initial;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[usersDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[usersDb] Error writing file:', error);
    throw error;
  }
}

// Initialize data
let { users, userIdCounter } = readData();

export const usersDb = {
  getAll: () => {
    const data = readData();
    users = data.users;
    return users.map(u => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });
  },
  getById: (id) => {
    const data = readData();
    users = data.users;
    const user = users.find(u => u.id === id);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  },
  getByUsername: (username) => {
    const data = readData();
    users = data.users;
    return users.find(u => u.username === username);
  },
  create: (userData) => {
    const data = readData();
    users = data.users;
    userIdCounter = data.userIdCounter;
    
    const user = {
      id: userIdCounter++,
      ...userData,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    writeData({ users, userIdCounter });
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },
  update: (id, updates) => {
    const data = readData();
    users = data.users;
    userIdCounter = data.userIdCounter;
    
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      writeData({ users, userIdCounter });
      const { password, ...userWithoutPassword } = users[index];
      return userWithoutPassword;
    }
    return null;
  },
  delete: (id) => {
    const data = readData();
    users = data.users;
    userIdCounter = data.userIdCounter;
    
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users.splice(index, 1);
      writeData({ users, userIdCounter });
      return true;
    }
    return false;
  }
};
