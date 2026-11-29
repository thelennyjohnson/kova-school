/**
 * Chat history on the device (`kova.chats.v1`). Pure storage helpers, unit-tested.
 * Photos are never stored: a message only remembers that it had one.
 */
export const CHAT_KEY = 'kova.chats.v1';
export const CHAT_MAX = 50;

export type Role = 'me' | 'ai';
export interface Msg {
  role: Role;
  text: string;
  ts: number;
  /** Message had a photo (the photo itself is not saved). */
  photo?: boolean;
  /** AI replies only: where the SDK said the answer was generated. */
  src?: 'on_device' | 'in_cloud';
}
export interface Chat { id: string; title: string; topic: string; createdAt: number; updatedAt: number; messages: Msg[] }

type Store = Pick<Storage, 'getItem' | 'setItem'>;
const store = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

const okMsg = (m: unknown): m is Msg => {
  const x = m as Msg | null;
  return !!x && (x.role === 'me' || x.role === 'ai') && typeof x.text === 'string';
};

export function loadChats(st: Store | null = store()): Chat[] {
  try {
    const a = JSON.parse(st?.getItem(CHAT_KEY) ?? '[]') as unknown;
    if (!Array.isArray(a)) return [];
    return a
      .filter((c): c is Chat => !!c && typeof (c as Chat).id === 'string' && Array.isArray((c as Chat).messages))
      .map((c) => ({ ...c, title: String(c.title ?? 'Chat'), topic: String(c.topic ?? ''), updatedAt: Number(c.updatedAt) || 0, createdAt: Number(c.createdAt) || 0, messages: c.messages.filter(okMsg) }));
  } catch { return []; }
}

/** Returns false when the browser refused to store (full or blocked). */
export function putChats(a: readonly Chat[], st: Store | null = store()): boolean {
  try { st?.setItem(CHAT_KEY, JSON.stringify(a.slice(0, CHAT_MAX))); return !!st; } catch { return false; }
}

export const titleOf = (messages: readonly Msg[]): string => {
  const t = messages.find((m) => m.role === 'me')?.text.trim() || 'New chat';
  return t.length > 40 ? t.slice(0, 39) + '…' : t;
};

/** Insert or update one chat; newest first; capped. Returns the saved chat's id. */
export function upsertChat(id: string | null, messages: readonly Msg[], topic: string, now = Date.now(), st: Store | null = store()): string | null {
  if (!messages.length) return id;
  const all = loadChats(st);
  let c = id ? all.find((x) => x.id === id) : undefined;
  if (!c) {
    c = { id: 'c' + now, title: titleOf(messages), topic: '', createdAt: now, updatedAt: now, messages: [] };
    all.unshift(c);
  }
  c.topic = topic || c.topic;
  c.updatedAt = now;
  c.messages = messages.map((m) => ({ role: m.role, text: m.text, ts: m.ts, photo: !!m.photo, ...(m.src ? { src: m.src } : {}) }));
  all.sort((a, b) => b.updatedAt - a.updatedAt);
  putChats(all, st);
  return c.id;
}

export const deleteChat = (id: string, st: Store | null = store()): void => { putChats(loadChats(st).filter((c) => c.id !== id), st); };

export function ago(ts: number, now = Date.now()): string {
  const m = Math.floor((now - ts) / 6e4);
  if (m < 1) return 'Just now';
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' h ago';
  if (h < 48) return 'Yesterday';
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
