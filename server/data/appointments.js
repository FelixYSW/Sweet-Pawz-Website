import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'appointments.json');

// Helper functions to read/write JSON file
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(data);
      return { appointments: parsed.appointments || [], appointmentIdCounter: parsed.appointmentIdCounter || 100 };
    }
  } catch (error) {
    console.error('[appointmentsDb] Error reading file:', error);
  }
  // If file doesn't exist or error, initialize with empty data
  const initial = { appointments: [], appointmentIdCounter: 100 };
  writeData(initial);
  return initial;
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[appointmentsDb] Data saved to ${DATA_FILE}`);
  } catch (error) {
    console.error('[appointmentsDb] Error writing file:', error);
    throw error;
  }
}

// Initialize data
let { appointments, appointmentIdCounter } = readData();

export const appointmentsDb = {
  create: (appointmentData) => {
    const data = readData();
    appointments = data.appointments;
    appointmentIdCounter = data.appointmentIdCounter;
    
    const appointment = {
      id: `APT-${appointmentIdCounter++}`,
      ...appointmentData,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    appointments.push(appointment);
    writeData({ appointments, appointmentIdCounter });
    return appointment;
  },
  getAll: () => {
    const data = readData();
    appointments = data.appointments;
    return appointments;
  },
  getById: (id) => {
    const data = readData();
    appointments = data.appointments;
    return appointments.find(a => a.id === id);
  },
  update: (id, updates) => {
    const data = readData();
    appointments = data.appointments;
    appointmentIdCounter = data.appointmentIdCounter;
    
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index] = { ...appointments[index], ...updates };
      writeData({ appointments, appointmentIdCounter });
      return appointments[index];
    }
    return null;
  },
  delete: (id) => {
    const data = readData();
    appointments = data.appointments;
    appointmentIdCounter = data.appointmentIdCounter;
    
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments.splice(index, 1);
      writeData({ appointments, appointmentIdCounter });
      return true;
    }
    return false;
  }
};
