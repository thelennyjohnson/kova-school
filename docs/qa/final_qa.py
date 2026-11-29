"""KOVA final QA against the PRODUCTION build.  Run:  npm run build && npx vite preview --port 4173 &  python3 docs/qa/final_qa.py
Checks: real service worker, offline reload, 360px and 1280px, light and dark, horizontal overflow, keyboard reach, reduced motion, page errors."""
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
SEED = r'''(()=>{const d=new Date(),p=n=>(n<10?'0':'')+n,t=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
const mm={'m-number':'mastered','m-addsub':'mastered','m-multdiv':'mastered','m-factors':'mastered','m-fractions':'mastered','m-decimals':'gap','m-fracops':'shaky'};
const pl={subject:'Mathematics',asked:12,confidence:.82,accuracy:'high',skipped:false,level:2,strengths:['m-fractions'],rootGaps:['m-decimals'],gaps:['m-decimals'],status:mm};
localStorage.setItem('kova.progress.v1',JSON.stringify({xp:340,streak:4,goal:'exam',subj:['Mathematics'],f:{country:'Nigeria',level:'Secondary',year:'SS 2',exam:'WAEC',date:''},pl:{Mathematics:pl},mastery:mm,lp:{},mins:30,gp:0,gxp:{d:'',n:0},aw:{best:4,perfect:0,explain:0,comeback:0,placed:1,passed:[],fails:{},dates:{},fresh:[],last:t,latest:null}}));})()'''
ROUTES = ['menu', 'tracks', 'tutor', 'game', 'report', 'privacy', 'parent', 'schools', 'guide']
R = {}; errs = []
async def nav(pg, r):
    await pg.evaluate("(r)=>{const b=document.createElement('button');b.dataset.go=r;document.body.appendChild(b);b.click();b.remove()}", r)
    await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # 1) service worker on the real build, then offline
        ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, service_workers='allow')
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PE ' + str(e)))
        await pg.goto(URL); await pg.evaluate(SEED); await pg.reload()
        await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
        await pg.wait_for_timeout(1500)
        R['sw_active'] = await pg.evaluate("!!navigator.serviceWorker.controller || navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))")
        R['cache_names'] = await pg.evaluate("caches.keys()")
        R['cached_files'] = await pg.evaluate("caches.keys().then(async k=>{const n=k.find(x=>x.startsWith('kova-shell-'));return n?(await (await caches.open(n)).keys()).length:0})")
        R['no_api_cached'] = await pg.evaluate("caches.keys().then(async ks=>{for(const k of ks){for(const r of await (await caches.open(k)).keys()){if(/firebase|googleapis|youtube|recaptcha/.test(new URL(r.url).host))return false}}return true})")
        await pg.reload(); await pg.wait_for_timeout(500)
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_selector('#app *', timeout=8000)
        R['offline_reload_ok'] = await pg.evaluate("document.querySelector('#app').innerText.length>20")
        await nav(pg, 'tutor'); R['offline_tutor_ok'] = await pg.evaluate("document.querySelector('#app').innerText.length>20")
        await nav(pg, 'game'); R['offline_game_ok'] = await pg.evaluate("document.querySelector('#app').innerText.length>20")
        await ctx.set_offline(False); await ctx.close()
        # 2) viewport x theme x route sweep (+ reduced motion on the 360 pass)
        for vw, vh in [(360, 740), (1280, 800)]:
            for theme in ['light', 'dark']:
                ctx = await b.new_context(viewport={'width': vw, 'height': vh}, service_workers='block',
                                          reduced_motion='reduce' if vw == 360 else 'no-preference', color_scheme=theme)
                pg = await ctx.new_page()
                pg.on('pageerror', lambda e: errs.append('PE ' + str(e)))
                await pg.goto(URL); await pg.evaluate(SEED); await pg.reload()
                await pg.evaluate("(t)=>{document.documentElement.dataset.theme=t}", theme)
                for r in ROUTES:
                    await nav(pg, r)
                    ovf = await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                    txt = await pg.evaluate("document.querySelector('#app').innerText.length")
                    if ovf > 0 or txt < 20: R.setdefault('layout_problems', []).append(f'{vw}/{theme}/{r}: overflow={ovf} text={txt}')
                await nav(pg, 'menu')
                if theme == 'light': await pg.screenshot(path=f'/tmp/final_{vw}_menu_{theme}.png', full_page=True)
                if theme == 'dark': await pg.screenshot(path=f'/tmp/final_{vw}_menu_{theme}.png', full_page=True)
                if vw == 360 and theme == 'light':
                    R['reduced_motion_css'] = await pg.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
                await ctx.close()
        # 3) keyboard only: Tab from the top reaches footer AI button and opens its modal with Enter
        ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, service_workers='block')
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append('PE ' + str(e)))
        await pg.goto(URL); await pg.evaluate(SEED); await pg.reload(); await nav(pg, 'menu')
        seen = []; opened = False
        for i in range(80):
            await pg.keyboard.press('Tab')
            d = await pg.evaluate("(()=>{const a=document.activeElement;return a?{t:a.tagName,l:(a.getAttribute('aria-label')||a.innerText||'').slice(0,30),o:getComputedStyle(a).outlineStyle+'/'+getComputedStyle(a).outlineWidth+'/'+getComputedStyle(a).boxShadow.slice(0,10)}:null})()")
            seen.append(d)
            if d and d['t'] == 'BUTTON' and 'AI' in d['l'] and await pg.evaluate("!!document.activeElement.closest('#aif')"):
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
                opened = await pg.evaluate("!!document.querySelector('[role=dialog]:not(#qz)') && document.body.innerText.includes('Offline')")
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
                R['modal_closes_on_escape'] = await pg.evaluate("!document.body.innerText.includes('Honest limits')") 
                break
        R['kbd_tab_stops'] = len(seen); R['kbd_footer_modal_opens'] = opened
        R['kbd_no_focus_ring'] = [s['l'] for s in seen if s and s['o'].startswith('none/') and 'none' in s['o'][-10:]][:5]
        await ctx.close(); await b.close()
    print(json.dumps(R, indent=1)); print('PAGE ERRORS:', errs)
asyncio.run(main())
