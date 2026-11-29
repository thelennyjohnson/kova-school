import asyncio, json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:5199/'
SEED=r'''(()=>{const d=new Date(),p=n=>(n<10?'0':'')+n,t=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
const mm={'m-number':'mastered','m-addsub':'mastered','m-multdiv':'mastered','m-factors':'mastered','m-fractions':'mastered','m-decimals':'gap','m-fracops':'shaky'};
const pl={subject:'Mathematics',asked:12,confidence:.82,accuracy:'high',skipped:false,level:2,strengths:['m-fractions'],rootGaps:['m-decimals'],gaps:['m-decimals'],status:mm};
localStorage.setItem('kova.progress.v1',JSON.stringify({xp:340,streak:4,goal:'exam',subj:['Mathematics'],f:{country:'Nigeria',level:'Secondary',year:'SS 2',exam:'WAEC',date:''},pl:{Mathematics:pl},mastery:mm,lp:{},mins:30,gp:0,gxp:{d:'',n:0},aw:{best:4,perfect:0,explain:0,comeback:0,placed:1,passed:[],fails:{},dates:{},fresh:[],last:t,latest:null}}));})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':844})
        pg=await ctx.new_page()
        errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'fonts' not in m.text and 'TUNNEL' not in m.text else None)
        await pg.goto(URL); await pg.evaluate(SEED); await pg.reload()
        await pg.evaluate("document.querySelector('#app')") 
        async def nav(r): await pg.evaluate("(r)=>{const b=document.createElement('button');b.dataset.go=r;document.body.appendChild(b);b.click();b.remove()}",r); await pg.wait_for_timeout(250)
        await pg.evaluate("window.__kovaAI({generate: async (prompt)=>{ if(prompt.includes('KOVA')&&prompt.includes('quiz game')) return {text:'Option B looks most likely because it matches the pattern.',source:'on_device'}; return {text:'Think about place value first. What is 7.1 written with two decimals?',source:'in_cloud'}}})")
        res={}
        # GAME
        await nav('game')
        await pg.click('[data-a="g-start"][data-s="Mathematics"]'); await pg.wait_for_selector('[data-a="g-opt"]',timeout=15000)
        async def right():
            return await pg.evaluate("(()=>{const q=document.querySelector('.q');return q?q.textContent:''})()")
        await pg.click('[data-a="g-fifty"]'); 
        hidden=await pg.evaluate("[...document.querySelectorAll('[data-a=g-opt]')].filter(b=>b.style.visibility==='hidden').length"); res['fifty_hidden']=hidden
        await pg.click('[data-a="g-ask"]'); await pg.wait_for_selector('.bub.msg.ai .chip',timeout=5000); res['ask_chip']=await pg.inner_text('.bub.msg.ai .chip')
        res['ask_disabled']=await pg.evaluate("document.querySelector('[data-a=g-ask]').disabled")
        await pg.click('[data-a="g-skip"]'); res['skip_disabled']=await pg.evaluate("document.querySelector('[data-a=g-skip]').disabled")
        # pick wrong or right unknown: click first visible opt then lock
        await pg.click('[data-a="g-opt"]:not([style*="hidden"])'); await pg.click('[data-a="g-lock"]'); await pg.wait_for_timeout(200)
        res['after_lock']=await pg.evaluate("document.querySelector('.card[role=status], .warn[role=status]')?.innerText.slice(0,80)")
        await pg.screenshot(path='/tmp/q_game_m.png',full_page=True)
        # walk away or end
        if await pg.query_selector('[data-a="g-next"]'):
            await pg.click('[data-a="g-next"]'); await pg.click('[data-a="g-walk"]')
        res['gp_after']=await pg.evaluate("JSON.parse(localStorage.getItem('kova.progress.v1')).gp")
        await pg.reload(); await nav('report'); res['report_gp']=await pg.evaluate("document.body.innerText.includes('Game points')")
        await pg.evaluate("window.__kovaAI({generate: async ()=>({text:'Think about place value first. What is 7.1 written with two decimals?',source:'in_cloud'})})")
        # TUTOR
        await nav('tutor')
        await pg.click('[data-a="chat-start"][data-k="worst"]'); await pg.wait_for_timeout(200)
        await pg.fill('#cmsg','a'); await pg.press('#cmsg','Enter'); await pg.wait_for_timeout(200)
        res['graded']=await pg.evaluate("[...document.querySelectorAll('.msg.ai')].pop().innerText.slice(0,70)")
        await pg.fill('#cmsg','How do I add decimals?'); await pg.press('#cmsg','Enter'); await pg.wait_for_selector('.msg.ai .chip',timeout=5000)
        res['tutor_chip']=await pg.inner_text('.msg.ai .chip')
        await pg.screenshot(path='/tmp/q_tutor_m.png',full_page=True)
        await pg.click('[data-a="chat-new"]'); res['archived_n']=await pg.evaluate("document.querySelectorAll('.crow').length")
        await pg.click('.crow'); await pg.wait_for_timeout(200); res['view_msgs']=await pg.evaluate("document.querySelectorAll('.chat .msg').length")
        await pg.click('[data-a="chat-cont"]'); await pg.wait_for_timeout(200); res['cont_msgs']=await pg.evaluate("document.querySelectorAll('.chat .msg').length")
        await pg.reload(); await nav('tutor'); res['archived_after_reload']=await pg.evaluate("document.querySelectorAll('.crow').length")
        # AI fail message
        await pg.evaluate("window.__kovaAI({generate: async ()=>{throw new Error('Failed to fetch')}})")
        await pg.click('[data-a="chat-new"]') if await pg.query_selector('[data-a="chat-new"]') else None
        await pg.click('[data-a="chat-start"][data-k="test"]'); await pg.fill('#cmsg','what is a ratio?'); await pg.press('#cmsg','Enter'); await pg.wait_for_timeout(800)
        res['fail_msg']=await pg.evaluate("[...document.querySelectorAll('.msg.ai')].pop().innerText.slice(0,120)")
        # delete + clear
        await nav('tutor'); 
        await pg.click('.crow'); await pg.click('[data-a="chat-del-ask"]'); await pg.click('[data-a="chat-del"]'); await pg.wait_for_timeout(200)
        res['after_del']=await pg.evaluate("document.querySelectorAll('.crow').length")
        # overflow checks
        for r in ['menu','tutor','game','report','tracks']:
            await nav(r); res['ovf_'+r]=await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        # dark
        await pg.click('[data-a=pm-toggle]'); await pg.click('[data-a=pm-theme]'); await pg.keyboard.press('Escape'); await nav('game'); await pg.screenshot(path='/tmp/q_dark_m.png')
        print(json.dumps(res,indent=1)); print('ERRS',errs)
        await b.close()
asyncio.run(main())
