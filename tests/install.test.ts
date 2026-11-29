import { describe, expect, it } from 'vitest';

// Browser stand-ins, set before the modules load (they read these at call time).
const g = globalThis as unknown as Record<string, unknown>;
const win = new EventTarget();
const mem = new Map<string, string>();
const setUa = (userAgent: string, platform: string): void => { Object.defineProperty(g, 'navigator', { value: { userAgent, platform, maxTouchPoints: 5 }, configurable: true }); };
g.window = win;
g.matchMedia = () => ({ matches: false, addEventListener: () => undefined });
g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
setUa('Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/139', 'Linux armv8l');

const { installCardHtml, offlineRowHtml } = await import('../src/screens/install');
const { registerPwa, install, dismissInstall, canInstall, DISMISS_KEY } = await import('../src/core/pwa');
registerPwa();

const fire = (type: string, extra: object = {}): void => { win.dispatchEvent(Object.assign(new Event(type), extra)); };

describe('Menu install card and footer row', () => {
  it('shows no card while the browser has not offered an install', () => {
    expect(installCardHtml()).not.toMatch(/Install KOVA/);
    expect(canInstall()).toBe(false);
  });

  it('shows the card with an Install button once the browser offers it', async () => {
    let prompted = 0;
    fire('beforeinstallprompt', { prompt: async () => { prompted++; }, userChoice: Promise.resolve({ outcome: 'accepted' }) });
    const html = installCardHtml();
    expect(html).toMatch(/Install KOVA to learn offline/);
    expect(html).toMatch(/data-a="pwa-install"/);
    expect(html).toMatch(/data-a="pwa-dismiss"/);
    expect(html).toMatch(/YouTube videos and cloud AI still need internet/);
    expect(await install()).toBe('accepted');
    expect(prompted).toBe(1);
    expect(canInstall()).toBe(false);
    expect(await install()).toBe('unavailable');
    expect(installCardHtml()).not.toMatch(/Install KOVA/);
  });

  it('on iPhone shows the manual steps instead of a button', () => {
    setUa('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1', 'iPhone');
    const html = installCardHtml();
    expect(html).toMatch(/Tap Share, then Add to Home Screen/);
    expect(html).not.toMatch(/pwa-install/);
  });

  it('stays gone once dismissed, and remembers it', () => {
    dismissInstall();
    expect(mem.get(DISMISS_KEY)).toBe('1');
    expect(installCardHtml()).not.toMatch(/Install KOVA/);
  });

  it('the footer row says "not yet" until files are really saved, with the honest limits', () => {
    const row = offlineRowHtml();
    expect(row).toMatch(/Offline: not yet/);
    expect(row).toMatch(/YouTube videos and cloud AI still need internet/);
    expect(row).toMatch(/already downloaded/);
  });

  it('after the app is installed there is no card, even on iPhone', () => {
    fire('appinstalled');
    expect(installCardHtml()).not.toMatch(/Install KOVA/);
  });
});
