// Todo se guarda en localStorage: vive solo en este navegador/dispositivo.
const LOG_KEY = 'aqua_log_v1';
const SETTINGS_KEY = 'aqua_settings_v1';

const DEFAULT_SETTINGS = {
  defaultMl: 1250, // cantidad que se suma en cada toque de la pegatina (botella de 1250 ml)
  goalMl: 2000      // objetivo diario
};

function getEntries() {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    const entries = raw ? JSON.parse(raw) : [];
    return entries.sort((a, b) => b.ts - a.ts);
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(LOG_KEY, JSON.stringify(entries));
}

function addEntry(ml, ts = Date.now()) {
  const entries = getEntries();
  const entry = { id: `${ts}-${Math.random().toString(36).slice(2, 7)}`, ts, ml };
  entries.push(entry);
  saveEntries(entries);
  return entry;
}

function deleteEntry(id) {
  const entries = getEntries();
  saveEntries(entries.filter((e) => e.id !== id));
}

function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
