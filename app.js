const el = {
  manualBtn: document.getElementById('manualBtn'),
  waveLevel: document.getElementById('waveLevel'),
  todayMl: document.getElementById('todayMl'),
  todayPct: document.getElementById('todayPct'),
  weekAvg: document.getElementById('weekAvg'),
  weekBars: document.getElementById('weekBars'),
  historyList: document.getElementById('historyList'),
  toast: document.getElementById('toast'),
  toastText: document.getElementById('toastText'),
  toastEdit: document.getElementById('toastEdit'),
  toastUndo: document.getElementById('toastUndo'),
  amountModal: document.getElementById('amountModal'),
  amountConfirm: document.getElementById('amountConfirm'),
  amountCancel: document.getElementById('amountCancel'),
  customAmountInput: document.getElementById('customAmountInput'),
  settingsBtn: document.getElementById('settingsBtn'),
  settingsModal: document.getElementById('settingsModal'),
  settingsSave: document.getElementById('settingsSave'),
  settingsCancel: document.getElementById('settingsCancel'),
  defaultMlInput: document.getElementById('defaultMlInput'),
  goalMlInput: document.getElementById('goalMlInput'),
};

let settings = getSettings();
let toastTimer = null;

// ---------- Render ----------

function render() {
  const entries = getEntries();
  const total = todayTotal(entries);
  const pct = Math.min(100, Math.round((total / settings.goalMl) * 100));

  el.todayMl.textContent = total;
  el.todayPct.textContent = `${pct}% del objetivo`;
  document.getElementById('waveRing').style.setProperty('--level', `${pct}%`);
  el.waveLevel.setAttribute('y', 200 - (200 * pct) / 100);

  const avg = weekAverage(entries);
  el.weekAvg.textContent = `${avg} ml / día`;
  renderWeekBars(entries);
  renderHistory(entries);
}

function renderWeekBars(entries) {
  const days = lastSevenDays(entries);
  const max = Math.max(settings.goalMl, ...days.map((d) => d.ml), 1);
  el.weekBars.innerHTML = '';
  days.forEach((d) => {
    const bar = document.createElement('div');
    bar.className = 'week-bar' + (d.isToday ? ' week-bar--today' : '');
    const heightPct = Math.max(3, Math.round((d.ml / max) * 100));
    bar.innerHTML = `
      <div class="week-bar__fill" style="height:${heightPct}%"></div>
      <span class="week-bar__label">${d.label}</span>
    `;
    el.weekBars.appendChild(bar);
  });
}

function renderHistory(entries) {
  const items = todayEntries(entries).sort((a, b) => b.ts - a.ts);
  if (items.length === 0) {
    el.historyList.innerHTML = '<li class="history-empty">Aún no has registrado agua hoy.</li>';
    return;
  }
  el.historyList.innerHTML = '';
  items.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    const time = new Date(entry.ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    li.innerHTML = `
      <span class="history-item__time">${time}</span>
      <span class="history-item__ml">${entry.ml} ml</span>
      <button class="history-item__del" data-id="${entry.id}" aria-label="Eliminar">✕</button>
    `;
    el.historyList.appendChild(li);
  });
}

// ---------- Registro de consumo ----------

function logWater(ml) {
  const entry = addEntry(ml);
  render();
  showToast(entry);
}

function showToast(entry) {
  el.toastText.textContent = `Añadidos ${entry.ml} ml`;
  el.toast.hidden = false;
  el.toast.dataset.entryId = entry.id;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.toast.hidden = true; }, 5000);
}

el.toastUndo.addEventListener('click', () => {
  const id = el.toast.dataset.entryId;
  if (id) deleteEntry(id);
  el.toast.hidden = true;
  render();
});

el.toastEdit.addEventListener('click', () => {
  el.toast.hidden = true;
  openAmountModal();
});

// ---------- Registro manual ----------

el.manualBtn.addEventListener('click', openAmountModal);

function openAmountModal() {
  el.customAmountInput.hidden = true;
  el.customAmountInput.value = '';
  el.amountConfirm.hidden = true;
  document.querySelectorAll('.amount-chip').forEach((c) => c.classList.remove('is-selected'));
  el.amountModal.hidden = false;
}

document.querySelectorAll('.amount-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.amount-chip').forEach((c) => c.classList.remove('is-selected'));
    chip.classList.add('is-selected');
    if (chip.dataset.ml === 'custom') {
      el.customAmountInput.hidden = false;
      el.customAmountInput.focus();
      el.amountConfirm.hidden = false;
    } else {
      el.customAmountInput.hidden = true;
      logWater(Number(chip.dataset.ml));
      el.amountModal.hidden = true;
    }
  });
});

el.amountConfirm.addEventListener('click', () => {
  const val = Number(el.customAmountInput.value);
  if (val > 0) {
    logWater(val);
    el.amountModal.hidden = true;
  }
});

el.amountCancel.addEventListener('click', () => { el.amountModal.hidden = true; });

// ---------- Historial: borrar entrada ----------

el.historyList.addEventListener('click', (evt) => {
  const btn = evt.target.closest('.history-item__del');
  if (!btn) return;
  deleteEntry(btn.dataset.id);
  render();
});

// ---------- Ajustes ----------

el.settingsBtn.addEventListener('click', () => {
  el.defaultMlInput.value = settings.defaultMl;
  el.goalMlInput.value = settings.goalMl;
  el.settingsModal.hidden = false;
});

el.settingsCancel.addEventListener('click', () => { el.settingsModal.hidden = true; });

el.settingsSave.addEventListener('click', () => {
  const defaultMl = Number(el.defaultMlInput.value) || settings.defaultMl;
  const goalMl = Number(el.goalMlInput.value) || settings.goalMl;
  settings = { defaultMl, goalMl };
  saveSettings(settings);
  el.settingsModal.hidden = true;
  render();
});

// ---------- Detección de toque NFC ----------
// La pegatina lleva escrita una URL como: https://tuusuario.github.io/aqua-web/?tap=1
// Al abrirse la web con ese parámetro, registramos el consumo automáticamente
// y luego limpiamos la URL para que un simple refresco no vuelva a sumar.

function handleNfcTapIfPresent() {
  const params = new URLSearchParams(window.location.search);
  if (params.has('tap')) {
    logWater(settings.defaultMl);
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);
  }
}

// ---------- Service worker (instalable / funciona offline) ----------

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(() => { /* opcional */ });
  });
}

// ---------- Arranque ----------

render();
handleNfcTapIfPresent();
