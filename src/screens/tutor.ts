import { aiEnabled, tutorPhotoReply, tutorReply as aiTutor, type Source } from '../ai/hybrid';
import { pickConceptQuestion } from '../ai/conceptQuestions';
import { $, I, K, esc, toast } from '../core/dom';
import { rich } from '../core/math';
import { runPlaceholder } from '../core/typewriter';
import { ago, deleteChat, loadChats, putChats, upsertChat, type Msg } from '../core/chats';
import { mySubjects, windowOf } from '../core/progress';
import { defineAction, defineScreen, go, onRender, render } from '../core/router';
import { S } from '../core/state';
import { normalizeLocale } from '../core/languages';
import { isVoiceOn, speakText } from '../core/voice';
import { concept, conceptsOf } from '../data/concepts';
import type { Question } from '../data/types';
import { trapFor } from '../ai/schemas';
import { buildTutorCtx, failMessage, formatQuestion, isCorrect, looksLikeAnswer, pickedText, type LastAnswer } from '../core/tutorLogic';
import { localizeQuestion } from '../i18n/questions';

/** KOVA AI chat. Answers to practice questions are graded by fixed rules; the model only talks. */
type Mode = '' | 'working' | 'confirm';
interface Run { chat: Msg[]; id: string | null; topic: string; conceptId: string; pend: Question | null; mode: Mode; img: { url: string; file: File } | null; busy: boolean; seen: string[]; last: LastAnswer | null }
const R: Run = { chat: [], id: null, topic: '', conceptId: '', pend: null, mode: '', img: null, busy: false, seen: [], last: null };

const ST: Array<[string, string, string]> = [['worst', 'target', 'Help me practice my worst topics'], ['test', 'flag', 'Help me practice for my test'], ['working', 'camera', 'Explain this working']];

function say(role: 'me' | 'ai', text: string, extra: Partial<Msg> = {}): void {
  R.chat.push({ role, text, ts: Date.now(), ...extra });
  R.id = upsertChat(R.id, R.chat, R.topic);
  if (role === 'ai' && text.trim() && isVoiceOn()) void speakText(text);
}

/** Concepts to practise: ones the learner struggled with, then this week's module. */
function weakConcepts(): string[] {
  const out: string[] = [];
  const add = (id: string | undefined): void => { if (id && concept(id) && !out.includes(id)) out.push(id); };
  for (const s of mySubjects()) for (const c of conceptsOf(s)) if (S.mastery[c.id] === 'gap' || S.mastery[c.id] === 'shaky') add(c.id);
  for (const s of mySubjects()) add(windowOf(s).now?.id);
  if (!out.length) add(conceptsOf('Mathematics')[0]?.id);
  return out.slice(0, 3);
}

function knownConcepts(): string[] {
  const ids = mySubjects().flatMap((s) => conceptsOf(s)).filter((c) => S.mastery[c.id] === 'mastered' || S.mastery[c.id] === 'inferred').map((c) => c.id);
  return ids.length ? ids : weakConcepts();
}

/** Put the next practice question for a concept into the chat (fixed bank, instant). */
function askQuestion(conceptId: string): string {
  const q = pickConceptQuestion(conceptId, 2, R.seen) ?? pickConceptQuestion(conceptId, 1, R.seen) ?? pickConceptQuestion(conceptId, 3);
  const c = concept(conceptId);
  R.topic = c?.name ?? R.topic;
  R.conceptId = conceptId;
  if (!q) return 'I do not have a practice question for that topic yet. Tell me what is confusing you instead.';
  const presentation = localizeQuestion(q, normalizeLocale(S.lang || 'en'));
  R.pend = presentation;
  R.seen.push(q.id);
  return formatQuestion(presentation);
}

function grade(text: string): string {
  const q = R.pend as Question;
  R.pend = null;
  const ok = isCorrect(q, text);
  const mine = pickedText(q, text);
  const trap = ok ? null : trapFor(q, mine);
  R.last = { q: q.q, answer: q.answer, picked: mine, ok, ...(trap ? { trap } : {}) };
  return `${ok ? 'Correct! ' : `Not quite. You said ${mine}. ${trap ? `You may have ${trap}. ` : ''}The answer is ${q.answer}. `}${q.why} Type "next" for another question.`;
}

/** Offline help from stored lesson text when the AI is not available. */
function offlineHelp(): string {
  const c = R.conceptId ? concept(R.conceptId) : undefined;
  return c ? ` Here is the idea from your lesson: ${c.idea} Type "practice" for a question.` : ' Type "practice" and I will give you a question, or use a starter button.';
}

async function freeReply(t: string): Promise<void> {
  const subject = R.conceptId ? concept(R.conceptId)?.subject ?? null : null;
  R.busy = true;
  redraw();
  const r = await aiTutor(subject, t, buildTutorCtx({ chat: R.chat, conceptId: R.conceptId, mastery: S.mastery, subjects: mySubjects(), last: R.last, pend: R.pend }));
  R.busy = false;
  if (r.text) say('ai', r.text.trim(), r.source ? { src: r.source } : {});
  else say('ai', failMessage(r.error) + offlineHelp());
  redraw();
  
}

/** Encode a photo for multimodal Gemini, shrinking large phone camera shots so uploads stay light on mobile data. */
function readPhoto(file: File): Promise<{ data: string; mimeType: string }> {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onerror = () => rej(new Error('read-failed'));
    reader.onload = () => {
      const url = String(reader.result ?? '');
      const img = new Image();
      img.onload = () => {
        const max = 1280;
        const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx2d = cv.getContext('2d');
        if (ctx2d) {
          ctx2d.drawImage(img, 0, 0, w, h);
          const out = cv.toDataURL('image/jpeg', 0.82);
          res({ data: out.split(',')[1] ?? '', mimeType: 'image/jpeg' });
          return;
        }
        res({ data: url.split(',')[1] ?? '', mimeType: file.type || 'image/jpeg' });
      };
      img.onerror = () => res({ data: url.split(',')[1] ?? '', mimeType: file.type || 'image/jpeg' });
      img.src = url;
    };
    reader.readAsDataURL(file);
  });
}

async function photoReply(t: string, file: File): Promise<void> {
  const subject = R.conceptId ? concept(R.conceptId)?.subject ?? null : null;
  R.busy = true;
  redraw();
  try {
    const { data, mimeType } = await readPhoto(file);
    const r = await tutorPhotoReply(subject, t, data, mimeType, buildTutorCtx({ chat: R.chat, conceptId: R.conceptId, mastery: S.mastery, subjects: mySubjects(), last: R.last, pend: R.pend }));
    R.busy = false;
    if (r.text) say('ai', r.text.trim(), r.source ? { src: r.source } : {});
    else { R.mode = 'working'; say('ai', failMessage(r.error) + ' You can also type your steps in the box above and I will check them offline.'); }
  } catch {
    R.busy = false;
    R.mode = 'working';
    say('ai', 'I could not read that photo. Type your final answer and steps in the box above and I will check them.');
  }
  redraw();
}

function reply(kind: string, text: string): string | null {
  if (kind === 'worst') {
    const ids = weakConcepts();
    const names = ids.map((i) => concept(i)?.name ?? '');
    return `Let's work on your trickiest topics, starting with ${names[0]}${names[1] ? `, then ${names.slice(1).join(' and ')}` : ''}. First question:\n${askQuestion(ids[0] as string)}`;
  }
  if (kind === 'test') {
    const ids = knownConcepts();
    const id = ids[R.seen.length % ids.length] as string;
    return `Let's get ready for your ${S.goal === 'exam' ? S.f.exam + ' exam' : 'next test'}. I'll mix questions from topics you've covered. First question (${concept(id)?.name}):\n${askQuestion(id)}`;
  }
  if (kind === 'working') return 'Paste your working below, one step per line. I will read it back so you can confirm it before I check anything.';
  const t = text.trim();
  if (R.mode === 'confirm' && /^(yes|y|correct)/i.test(t)) {
    R.mode = '';
    return 'Thanks for confirming. Check that each line follows from the one before, then redo the final calculation once more. Which step are you least sure about? Tell me and I will explain it.';
  }
  if (/^(next|practice|another|similar|skip)\b/i.test(t)) {
    const id = R.conceptId || (weakConcepts()[0] as string);
    return `Here's another one (${concept(id)?.name}):\n${askQuestion(id)}`;
  }
  if (R.pend && looksLikeAnswer(R.pend, t)) return grade(t);
  return null; // free question: goes to the AI
}

function startChat(kind: string): void {
  R.chat = []; R.id = null; R.pend = null; R.topic = ''; R.conceptId = ''; R.seen = []; R.img = null; R.last = null;
  R.mode = kind === 'working' ? 'working' : '';
  say('me', ST.find((s) => s[0] === kind)?.[2] ?? 'Help me');
  say('ai', reply(kind, '') ?? '');
  render();
}

function newChat(): void {
  R.chat = []; R.id = null; R.pend = null; R.topic = ''; R.conceptId = ''; R.seen = []; R.mode = ''; R.img = null; R.last = null;
  render();
}

/** Called from the Explain modal: start a chat about the question just answered. */
export function seedChat(q: Question, picked: string): void {
  R.chat = []; R.id = null; R.pend = null; R.mode = ''; R.img = null; R.seen = [q.id]; { const ok = picked.trim().toLowerCase() === q.answer.trim().toLowerCase(); const trap = ok ? null : trapFor(q, picked); R.last = { q: q.q, answer: q.answer, picked, ok, ...(trap ? { trap } : {}) }; }
  R.conceptId = q.concept ?? ''; R.topic = q.topic;
  say('me', `Can you explain this? ${q.q} I answered ${picked || 'nothing'}.`);
  say('ai', `${R.last?.trap ? `You may have ${R.last.trap}. ` : ''}${q.why} The correct answer is ${q.answer}. Ask me anything about it, or type "practice" for a similar question.`);
  S.cfm = '';
  go('tutor');
}

/** Called from a lesson: start a chat about the module being studied. */
export function seedModuleChat(conceptId: string, name: string, idea: string): void {
  R.chat = []; R.id = null; R.pend = null; R.mode = ''; R.img = null; R.seen = []; R.last = null;
  R.conceptId = conceptId; R.topic = name;
  say('me', `Can you explain ${name}?`);
  say('ai', `${idea} Ask me anything about it, or type "practice" for a question.`);
  S.cfm = '';
  go('tutor');
}

function keepFocus(): void { $<HTMLInputElement>('#cmsg')?.focus({ preventScroll: true }); }

/** Redraw without moving the page: same scroll position, focus stays in the box, newest message only nudged into view. */
function redraw(): void {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
  keepFocus();
  // Keep the newest messages and the box visible, only moving the page if they are off screen (clear of the bottom bar).
  const comp = $('.comp');
  if (comp) { comp.style.scrollMarginBottom = '96px'; comp.scrollIntoView({ block: 'nearest' }); }
}

function send(): void {
  const el = $<HTMLInputElement>('#cmsg');
  if (!el || R.busy) return;
  const t = el.value.trim(), im = R.img;
  if (!t && !im) return;
  say('me', t || 'Here is a photo of my working.', im ? { photo: true } : {});
  if (im) {
    R.img = null;
    if (R.pend && t && looksLikeAnswer(R.pend, t)) {
      say('ai', grade(t) + '\nLook at your photo again and find the line where your steps first differ.');
      redraw();
      return;
    }
    if (aiEnabled()) { void photoReply(t, im.file); return; }
    R.mode = 'working';
    say('ai', 'Your photo stays on this device. I cannot read handwriting offline without keys. To check it, type your final answer and the steps from your photo, one per line, in the box above. I will read them back so you can confirm, then tell you if it is right and explain why.');
    redraw();
    return;
  }
  const r = reply('free', t);
  if (r !== null) { say('ai', r); redraw(); return; }
  void freeReply(t);
}

function checkWork(): void {
  const t = ($<HTMLTextAreaElement>('#wtxt')?.value ?? '').trim();
  if (!t) { toast('Type or paste your working first'); return; }
  const L = t.split(/\n+/);
  let v = '';
  if (R.pend) {
    const fin = (L[L.length - 1] as string).split('=').pop()?.trim() ?? '';
    v = grade(fin).replace(' Type "next" for another question.', '') + '\n\n';
  }
  say('me', t);
  say('ai', `${v}Here's what I read:\n${L.map((l, i) => `${i + 1}. ${l}`).join('\n')}\nIs this what you meant? Type "yes" and I will go through the steps with you, or send a corrected version.`);
  R.mode = 'confirm';
  redraw();
}

const chip = (s: Source): string => `<br><span class="chip">${s === 'on_device' ? I('shield', 'sm') + ' On device' : I('globe', 'sm') + ' Cloud'}</span>`;

const bubble = (m: Msg, url?: string): string =>
  `<div class="bub msg ${m.role}">${url ? `<img src="${esc(url)}" alt="Photo of my working">` : m.photo ? `<small class="phn">${I('camera', 'sm')} Photo (not saved)</small><br>` : ''}${m.role === 'ai' ? rich(m.text) : esc(m.text)}${m.role === 'ai' && m.src ? chip(m.src) : ''}</div>`;

/** Archived chats: a modal opened from the icon beside the page title. Rows are plain text; tap one to expand it. */
const A = { ex: null as string | null, cfm: '' };
let amOpener: HTMLElement | null = null;

function drawArchive(): void {
  const body = $('#am .xd .ab');
  if (!body) return;
  const l = loadChats();
  const rows = l.map((c) => {
    const open = A.ex === c.id;
    const head = `<button class="crow" data-a="arch-toggle" data-id="${esc(c.id)}" aria-expanded="${open}"><span style="flex:1;min-width:0"><b>${esc(c.title)}</b><br><small>${c.topic ? esc(c.topic) + ' · ' : ''}${ago(c.updatedAt)} · ${c.messages.length} messages</small></span><small class="mut">${open ? 'Hide' : 'Show'}</small></button>`;
    if (!open) return head;
    const foot = A.cfm === 'del:' + c.id
      ? `<div class="warn">Delete this chat? This can’t be undone.</div><div class="row"><button class="btn sm" style="background:var(--bad);box-shadow:0 4px 0 #9d2f2f;color:#fff" data-a="arch-del" data-id="${esc(c.id)}">Delete</button><button class="btn ghost sm" data-a="arch-cancel">Cancel</button></div>`
      : `<div class="row"><button class="btn sm" data-a="chat-cont" data-id="${esc(c.id)}">Continue this chat</button><button class="btn ghost sm" data-a="arch-del-ask" data-id="${esc(c.id)}">Delete</button></div>`;
    return `${head}<div class="chat" role="log" style="padding:0 var(--s2)">${c.messages.map((m) => bubble(m)).join('')}</div>${foot}`;
  }).join('');
  const clear = !l.length ? '' : A.cfm === 'all'
    ? `<div class="warn">Delete all saved chats? This can’t be undone.</div><div class="row"><button class="btn sm" style="background:var(--bad);box-shadow:0 4px 0 #9d2f2f;color:#fff" data-a="arch-clear">Delete all</button><button class="btn ghost sm" data-a="arch-cancel">Cancel</button></div>`
    : `<button class="link" data-a="arch-clear-ask">Clear all chats</button>`;
  body.innerHTML = (l.length ? rows : '<p class="mut">No saved chats yet. Start one and it will appear here.</p>') + clear;
}

function closeArchive(): void {
  document.getElementById('am')?.remove();
  document.removeEventListener('keydown', onArchKey, true);
  amOpener?.focus({ preventScroll: true });
  amOpener = null;
}

function onArchKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); closeArchive(); return; }
  if (e.key !== 'Tab') return;
  const f = [...document.querySelectorAll<HTMLElement>('#am button')];
  if (!f.length) return;
  const first = f[0] as HTMLElement, last = f[f.length - 1] as HTMLElement;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function openArchive(): void {
  document.getElementById('am')?.remove();
  amOpener = document.activeElement as HTMLElement | null;
  A.ex = null; A.cfm = '';
  const m = document.createElement('div');
  m.id = 'am'; m.className = 'xm';
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Archived chats');
  m.innerHTML = `<div class="xd"><div class="row" style="justify-content:space-between"><h2>Archived chats</h2><button class="ib" data-a="arch-close" aria-label="Close">${I('x')}</button></div><small>${I('shield', 'sm')} Chats are saved on this device only.</small><div class="ab" style="display:grid;gap:12px"></div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', (e) => { if (e.target === m) closeArchive(); });
  document.addEventListener('keydown', onArchKey, true);
  drawArchive();
  (m.querySelector('.ib') as HTMLElement | null)?.focus({ preventScroll: true });
}

defineScreen('tutor', () => {
  const em = !R.chat.length;
  const starters = em ? `<div class="opts">${ST.map(([k, ic, t]) => `<button class="pick" data-a="chat-start" data-k="${k}"><span class="tico">${I(ic)}</span><b>${t}</b></button>`).join('')}</div>` : '';
  const thread = em ? '' : `<div class="chat" role="log" aria-live="polite">${R.chat.map((m) => bubble(m)).join('')}${R.busy ? `<div class="bub msg ai"><small class="mut">KOVA AI is thinking…</small></div>` : ''}</div>`;
  const work = R.mode === 'working' ? `<div class="card"><h3>Your working</h3><label>Paste or type each step on its own line<textarea id="wtxt" rows="4"></textarea></label><small>Keep faces, names and addresses out of photos. Photos stay on this device. I read your typed steps back to you so you can confirm them before I check anything.</small><button class="btn" data-a="chat-work">Check my working</button></div>` : '';
  const img = R.img ? `<div class="row" style="flex-wrap:nowrap"><img class="thm" src="${esc(R.img.url)}" alt="Photo of your working"><small style="flex:1">${aiEnabled() ? 'Tapping Send shares this photo with KOVA Cloud AI. Keep faces and names out.' : 'Photo added · stays on this device'}</small><button class="ib" data-a="chat-noimg" aria-label="Remove photo">${I('x', 'sm')}</button></div>` : '';
  return `<div class="mcol" style="max-width:720px;width:100%;margin:0 auto"><div class="row" style="flex-wrap:nowrap;gap:12px">${K('masc" style="width:64px;height:64px;animation:none')}<div style="flex:1;min-width:0"><h1 style="font-size:32px">What would you like to study today?</h1><p class="mut">Pick a starting point or ask your own question.</p></div><div class="row" style="flex-wrap:nowrap;gap:8px"><button class="ib" data-a="chat-arch" aria-label="Archived chats" title="Archived chats">${I('file')}</button>${em ? '' : `<button class="ib" data-a="chat-new" aria-label="New chat" title="New chat">${I('plus')}</button>`}</div></div>${thread}${work}${starters}
${img}
<div class="comp"><input type="text" id="cmsg" placeholder="${em ? '' : 'Type your question or take a picture'}" ${em ? 'data-anim="1"' : ''} aria-label="Message to KOVA AI"><input type="file" id="cimg" accept="image/*" capture="environment" hidden data-change="chat-img"><button class="btn ghost sqb" data-a="chat-pickimg" aria-label="Add a photo of your working" title="Add a photo">${I('camera')}</button><button class="btn" data-a="chat-send" aria-label="Send message">${I('arrow')}</button></div>
<p class="aim">AI can make mistakes. Check with your teacher.</p></div>
`;
});

/** Keep what the learner has typed when the screen redraws. */
const keepText = (fn: () => void): void => {
  const v = $<HTMLInputElement>('#cmsg')?.value ?? '';
  fn();
  const e = $<HTMLInputElement>('#cmsg');
  if (e && v) e.value = v;
};

defineAction('chat-start', (el) => startChat(el.dataset.k as string));
defineAction('chat-new', newChat);
defineAction('chat-send', send);
defineAction('chat-work', checkWork);
defineAction('chat-pickimg', () => $('#cimg')?.click());
defineAction('chat-img', (el) => {
  const inp = el as HTMLInputElement;
  const f = inp.files?.[0];
  if (!f) return;
  if (!/^image\//.test(f.type)) { toast('Please choose an image'); return; }
  keepText(() => { R.img = { url: URL.createObjectURL(f), file: f }; render(); });
  inp.value = '';
  keepFocus();
});
defineAction('chat-noimg', () => { keepText(() => { R.img = null; render(); }); });
defineAction('chat-arch', openArchive);
defineAction('arch-close', closeArchive);
defineAction('arch-toggle', (el) => { A.ex = A.ex === el.dataset.id ? null : (el.dataset.id ?? null); A.cfm = ''; drawArchive(); });
defineAction('chat-cont', (el) => {
  const c = loadChats().find((x) => x.id === el.dataset.id);
  if (!c) return;
  R.chat = c.messages.map((m) => ({ ...m })); R.id = c.id; R.topic = c.topic; R.pend = null; R.mode = ''; R.img = null; R.conceptId = ''; R.seen = []; R.last = null;
  closeArchive();
  go('tutor');
});
defineAction('arch-del-ask', (el) => { A.cfm = 'del:' + el.dataset.id; drawArchive(); });
defineAction('arch-cancel', () => { A.cfm = ''; drawArchive(); });
defineAction('arch-del', (el) => {
  const id = el.dataset.id as string;
  deleteChat(id);
  A.ex = null; A.cfm = '';
  if (R.id === id) { R.chat = []; R.id = null; R.pend = null; R.last = null; R.mode = ''; render(); }
  drawArchive();
  toast('Chat deleted');
});
defineAction('arch-clear-ask', () => { A.cfm = 'all'; drawArchive(); });
defineAction('arch-clear', () => {
  putChats([]);
  A.ex = null; A.cfm = '';
  R.chat = []; R.id = null; R.pend = null; R.last = null; R.mode = '';
  closeArchive(); render();
  toast('All chats deleted');
});

// Enter sends, as in v4. On an empty chat the placeholder types example questions in the learner's own voice.
let stopPh: (() => void) | null = null;
onRender(() => {
  const e = $<HTMLInputElement>('#cmsg');
  stopPh?.(); stopPh = null;
  if (e?.dataset.anim) stopPh = runPlaceholder(e, matchMedia('(prefers-reduced-motion:reduce)').matches);
  if (e) e.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); send(); } };
});
