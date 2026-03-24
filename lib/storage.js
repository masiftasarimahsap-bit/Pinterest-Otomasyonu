import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON(filename) {
  ensureDataDir();
  const filepath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filepath)) {
    return null;
  }
  const raw = fs.readFileSync(filepath, 'utf-8');
  return JSON.parse(raw);
}

function writeJSON(filename, data) {
  ensureDataDir();
  const filepath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
}

// ========== AUTH ==========

export function saveAuth(authData) {
  writeJSON('auth.json', {
    ...authData,
    saved_at: new Date().toISOString(),
  });
}

export function getAuth() {
  return readJSON('auth.json');
}

export function clearAuth() {
  const filepath = path.join(DATA_DIR, 'auth.json');
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
  }
}

// ========== PINS ==========

export function getPins() {
  return readJSON('pins.json') || [];
}

export function savePins(pins) {
  writeJSON('pins.json', pins);
}

export function addPin(pin) {
  const pins = getPins();
  pins.push({
    ...pin,
    created_at: new Date().toISOString(),
  });
  savePins(pins);
  return pin;
}

export function updatePin(pinId, updates) {
  const pins = getPins();
  const index = pins.findIndex((p) => p.id === pinId);
  if (index === -1) return null;
  pins[index] = { ...pins[index], ...updates };
  savePins(pins);
  return pins[index];
}

export function deletePin(pinId) {
  const pins = getPins();
  const filtered = pins.filter((p) => p.id !== pinId);
  savePins(filtered);
  return filtered;
}

// ========== SCHEDULE ==========

export function getScheduleConfig() {
  return readJSON('schedule.json') || {
    enabled: false,
    interval_hours: 4,
    daily_limit: 6,
    active_hours: { start: 9, end: 21 },
    last_post_at: null,
    posts_today: 0,
    posts_today_date: null,
  };
}

export function saveScheduleConfig(config) {
  writeJSON('schedule.json', config);
}

// ========== SETTINGS ==========

export function getSettings() {
  return readJSON('settings.json') || {
    etsy_store_url: process.env.ETSY_STORE_URL || '',
    default_board_id: '',
    default_board_name: '',
    pinterest_username: '',
  };
}

export function saveSettings(settings) {
  writeJSON('settings.json', settings);
}

// ========== POST HISTORY ==========

export function getPostHistory() {
  return readJSON('history.json') || [];
}

export function addToHistory(entry) {
  const history = getPostHistory();
  history.unshift({
    ...entry,
    posted_at: new Date().toISOString(),
  });
  // Son 100 kaydı tut
  if (history.length > 100) history.length = 100;
  writeJSON('history.json', history);
}
