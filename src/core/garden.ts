import { checkAwards } from './awards';
import { today } from './dom';
import { S, save } from './state';

export const GARDEN_KEY = 'kova.garden.v1';
export const HALF_TREE_MS = 30 * 60 * 1000;
export const DAILY_CAP_MS = 12 * 60 * 60 * 1000;
export const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;

export interface GardenData {
  version: 1;
  startDate: string;
  days: Record<string, number>;
  updatedAt: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const validDate = (value: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(value);

export function newGarden(startDate = today()): GardenData {
  return { version: 1, startDate, days: {}, updatedAt: Date.now() };
}

export function parseGarden(raw: string | null, fallbackDate = today()): GardenData | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<GardenData>;
    if (value.version !== 1 || typeof value.startDate !== 'string' || !validDate(value.startDate) ||
      !value.days || typeof value.days !== 'object' || Array.isArray(value.days)) return null;
    const days: Record<string, number> = {};
    for (const [date, ms] of Object.entries(value.days)) {
      if (validDate(date) && typeof ms === 'number' && Number.isFinite(ms) && ms > 0) {
        days[date] = Math.min(DAILY_CAP_MS, Math.floor(ms));
      }
    }
    return {
      version: 1,
      startDate: value.startDate || fallbackDate,
      days,
      updatedAt: typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt) ? value.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export function activeUntil(now: number, lastInteraction: number, visible: boolean): number {
  return visible ? Math.max(lastInteraction, Math.min(now, lastInteraction + INACTIVITY_LIMIT_MS)) : lastInteraction;
}

export function halfTreeUnits(activeMs: number): number {
  return Math.min(24, Math.floor(Math.max(0, activeMs) / HALF_TREE_MS));
}

function localDateKey(ms: number): string {
  const date = new Date(ms);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function addActiveInterval(days: Record<string, number>, start: number, end: number): void {
  let cursor = start;
  while (cursor < end) {
    const date = new Date(cursor);
    const key = localDateKey(cursor);
    const nextMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
    const segmentEnd = Math.min(end, nextMidnight);
    const amount = Math.max(0, segmentEnd - cursor);
    days[key] = Math.min(DAILY_CAP_MS, (days[key] ?? 0) + amount);
    cursor = segmentEnd;
  }
}

function dayNumber(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  return Date.UTC(year as number, (month as number) - 1, day as number) / DAY_MS;
}

export function plantingStreak(days: Record<string, number>, todayDate = today()): number {
  let date = dayNumber(todayDate);
  if ((days[todayDate] ?? 0) <= 0) date--;
  let count = 0;
  const qualifying = new Set(Object.entries(days)
    .filter(([, ms]) => ms > 0)
    .map(([key]) => dayNumber(key)));
  while (qualifying.has(date)) { count++; date--; }
  return count;
}

export function longestPlantingStreak(days: Record<string, number>): number {
  const dates = Object.entries(days)
    .filter(([, ms]) => ms > 0)
    .map(([key]) => dayNumber(key))
    .sort((a, b) => a - b);
  let best = 0, run = 0, previous = -2;
  for (const date of dates) {
    run = date === previous + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return best;
}

export function plantingStreakText(days: number): string {
  if (days > 0) return `${days} day${days === 1 ? '' : 's'} planting streak`;
  return 'Tree planting';
}

let garden: GardenData | null = null;
let lastInteraction: number | null = null;
let lastCheck = Date.now();
let activeWindow = typeof document !== 'undefined' && !document.hidden && document.hasFocus();
let timer: number | undefined;
let lastPointer: { x: number; y: number } | null = null;

function updateStreaks(): void {
  if (!garden) return;
  const current = plantingStreak(garden.days);
  const best = longestPlantingStreak(garden.days);
  const streakChanged = S.streak !== current;
  S.streak = current;
  S.aw.best = best;
  document.querySelectorAll<HTMLElement>('[data-garden-streak]').forEach((el) => { el.textContent = plantingStreakText(current); });
  const link = document.getElementById('garden-quick');
  if (link) link.setAttribute('aria-label', `Tree planting. ${plantingStreakText(current)}. Open KOVA School Park.`);
  if (streakChanged) {
    save();
    checkAwards(0);
  }
}

function persist(): void {
  if (!garden) return;
  garden.updatedAt = Date.now();
  try { localStorage.setItem(GARDEN_KEY, JSON.stringify(garden)); } catch { /* local storage may be unavailable */ }
}

function recordInterval(start: number, end: number): void {
  if (!garden || end <= start) return;
  const date = today();
  const beforeMs = garden.days[date] ?? 0;
  const before = halfTreeUnits(beforeMs);
  addActiveInterval(garden.days, start, end);
  persist();
  updateStreaks();
  const afterMs = garden.days[date] ?? 0;
  const after = halfTreeUnits(afterMs);
  if ((beforeMs === 0 && afterMs > 0) || after > before) {
    window.dispatchEvent(new CustomEvent('kova:garden-growth', { detail: { date, halfTreeUnits: after, activeMs: afterMs } }));
  }
}

function flush(now = Date.now(), wasActive = activeWindow): void {
  if (garden && lastInteraction !== null && wasActive && S.r !== 'park') {
    const end = activeUntil(now, lastInteraction, true);
    recordInterval(Math.max(lastCheck, lastInteraction), end);
  }
  lastCheck = now;
}

function markActivity(now = Date.now()): void {
  if (!activeWindow || S.r === 'park') return;
  flush(now, true);
  lastInteraction = now;
  lastCheck = now;
}

function updateActiveWindow(): void {
  const now = Date.now();
  flush(now, activeWindow);
  activeWindow = !document.hidden && document.hasFocus();
  lastCheck = now;
}

function onPointerMove(event: PointerEvent): void {
  const next = { x: event.clientX, y: event.clientY };
  if (lastPointer && Math.abs(next.x - lastPointer.x) + Math.abs(next.y - lastPointer.y) < 3) return;
  lastPointer = next;
  markActivity();
}

export function startGardenTracking(): void {
  if (!garden) {
    let raw: string | null = null;
    try { raw = localStorage.getItem(GARDEN_KEY); } catch { /* local storage may be unavailable */ }
    garden = parseGarden(raw);
    if (!garden) {
      garden = newGarden();
      S.streak = 0;
      S.aw.best = 0;
      if (/streak/i.test(S.aw.latest?.n ?? '')) S.aw.latest = null;
      persist();
      save();
    }
  }
  updateStreaks();
  if (timer !== undefined) return;
  document.addEventListener('pointerdown', () => markActivity(), { passive: true });
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('keydown', () => markActivity());
  document.addEventListener('wheel', () => markActivity(), { passive: true });
  document.addEventListener('visibilitychange', updateActiveWindow);
  window.addEventListener('focus', updateActiveWindow);
  window.addEventListener('blur', updateActiveWindow);
  window.addEventListener('kova:garden-growth', () => {
    document.querySelectorAll<HTMLElement>('[data-garden-flash]').forEach((el) => {
      el.classList.remove('garden-flash');
      void el.offsetWidth;
      el.classList.add('garden-flash');
      window.setTimeout(() => el.classList.remove('garden-flash'), 1600);
    });
    document.querySelectorAll('.garden-growth-message').forEach((el) => el.remove());
    const message = document.createElement('div');
    message.className = 'garden-growth-message';
    message.setAttribute('role', 'status');
    message.textContent = 'Keep learning every day to grow your forest!';
    document.body.append(message);
    window.setTimeout(() => message.remove(), 1000);
  });
  timer = window.setInterval(() => flush(), 15_000);
}

export function flushGarden(): void { flush(); }

export function gardenSnapshot(): GardenData {
  return garden ?? newGarden();
}

export function formatTreeCount(units: number): string {
  const full = Math.floor(units / 2);
  const half = units % 2;
  if (full === 0 && half) return '½ tree';
  return `${full} tree${full === 1 ? '' : 's'}${half ? ' + ½ tree' : ''}`;
}
