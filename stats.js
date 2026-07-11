function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function todayTotal(entries) {
  const key = dayKey(Date.now());
  return entries.filter((e) => dayKey(e.ts) === key).reduce((sum, e) => sum + e.ml, 0);
}

function todayEntries(entries) {
  const key = dayKey(Date.now());
  return entries.filter((e) => dayKey(e.ts) === key);
}

function lastSevenDays(entries) {
  const days = [];
  const labels = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = dayKey(d.getTime());
    const ml = entries.filter((e) => dayKey(e.ts) === key).reduce((sum, e) => sum + e.ml, 0);
    days.push({ label: labels[d.getDay()], ts: d.getTime(), ml, isToday: i === 0 });
  }
  return days;
}

function weekAverage(entries) {
  const days = lastSevenDays(entries);
  const total = days.reduce((sum, d) => sum + d.ml, 0);
  return Math.round(total / days.length);
}
