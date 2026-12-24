// node test_app.js <part> ; app served on :8123
const {chromium,devices}=require('playwright');const part=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,m)=>{if(!c)errs.push(m)};
const open=async(dev,o={})=>{const c=await b.newContext({...devices[dev],deviceScaleFactor:1,reducedMotion:'reduce',...o});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push('console '+m.text()));await p.goto('http://localhost:8123/');return [c,p]};
const wide=async(p,w)=>{const x=await p.evaluate(()=>{const s=document.getElementById('sBody');const cut=[...document.querySelectorAll('.list,.chapter,.teach,.hero')].filter(e=>e.offsetParent&&(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+1)).map(e=>e.className+' '+e.scrollHeight+'>'+e.clientHeight);return [document.documentElement.scrollWidth-innerWidth,s.scrollWidth-s.clientWidth,[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent+'|'+Math.round(b.getBoundingClientRect().height)),cut]});ok(!x[3].length,w+' clipped '+x[3]);ok(x[0]<=0&&x[1]<=0,w+' overflow '+x.slice(0,2));ok(!x[2].length,w+' small/overflowing buttons '+x[2].slice(0,4))};
const right=p=>p.evaluate(()=>{const c=Object.values(BOOK.units).flatMap(u=>u.cards).find(c=>c.q===document.querySelector('.question').textContent);[...document.querySelectorAll('.opt')].find(x=>x.textContent===c.opts[0]).click()});
const dev=process.argv[3]||'iPhone SE';
if(part==='cards'){ // every unit in both parts, one deliberate miss each, all right after; checks layout of every card
 const [c,p]=await open(dev);const us=await p.evaluate(()=>Object.keys(BOOK.units));const mine=us.filter((u,i)=>i%2==(process.argv[4]||0));
 for(const u of mine){await p.evaluate(u=>{const pt=BOOK.units[u].part;document.querySelector('[data-tab='+pt+']').click();document.querySelector('[data-act=map]').click();document.querySelector('#sBody [data-act="unit:'+u+'"]').click()},u);await p.waitForTimeout(80);
  let i=0;while(await p.$('.opt')&&i<40){if(i===0){await p.evaluate(()=>{const c=Object.values(BOOK.units).flatMap(u=>u.cards).find(c=>c.q===document.querySelector('.question').textContent);[...document.querySelectorAll('.opt')].find(x=>x.textContent!==c.opts[0]).click()})}else await right(p);await wide(p,u+'#'+i);await p.evaluate(()=>document.getElementById('cont').click());i++}
  ok(await p.$('.done'),u+' no done');await p.evaluate(()=>document.getElementById('hm').click());await p.waitForTimeout(480);}
 const n=await p.evaluate(()=>Object.values(JSON.parse(localStorage['pokertrainer.v1']).cards).filter(c=>c.learnt).length);const e=await p.evaluate(m=>m.reduce((a,u)=>a+BOOK.units[u].cards.length,0),mine);ok(n===e,'learnt '+n+' vs '+e);console.log(mine.length,'units',n,'cards');await c.close();}
if(part==='order'){ // missed cards only come back after every other card, in units and reviews
 const [c,p]=await open(dev);
 const run=async(n,name)=>{const seen=[],tags=[];let i=0;while(await p.$('.opt')&&i<30){seen.push(await p.textContent('.question'));tags.push(await p.textContent('.phase'));const miss=i===0||i===1||i===n;
   if(miss){await p.evaluate(()=>{const c=Object.values(BOOK.units).flatMap(u=>u.cards).find(c=>c.q===document.querySelector('.question').textContent);[...document.querySelectorAll('.opt')].find(x=>x.textContent!==c.opts[0]).click()});ok(/end of the (unit|review)/.test(await p.textContent('.feedback')),name+' text')}else await right(p);await wide(p,name+i);await p.click('#cont');i++}
  ok(new Set(seen.slice(0,n)).size===n,name+' a miss came back early');ok(seen[n]===seen[0]&&seen[n+1]===seen[1]&&seen[n+2]===seen[0]&&seen.length===n+3,name+' order '+seen.length);
  ok(tags.slice(0,n).every((t,k)=>t.includes((k+1)+' of '+n)),name+' count');ok(tags.slice(n).map(t=>(t.match(/(\d+) left/)||[])[1]).join()==='2,2,1',name+' left '+tags.slice(n));ok(await p.$('.done'),name+' done')};
 const n=await p.evaluate(()=>Object.values(BOOK.units)[0].cards.length);await p.click('[data-act^="unit:"]');await run(n,'unit');
 const ids=await p.evaluate(()=>Object.values(BOOK.units).flatMap(u=>u.cards).slice(0,10).map(c=>c.id));
 await p.goto('http://localhost:8123/manifest.webmanifest');await p.evaluate(ids=>{const s={cards:{}};ids.forEach(id=>s.cards[id]={learnt:true,box:1,due:20200101});localStorage['pokertrainer.v1']=JSON.stringify(s)},ids);await p.goto('http://localhost:8123/');await p.click('[data-act=review]');await run(10,'review');await c.close();}
if(part==='trainers'){const [c,p]=await open(dev);
 // 12 different new hands first, then the missed ones in order until each is right. Hands 1, 2 and 5 are missed, hand 1 twice
 for(const m of ['mix','rfi','def','v3b','v4b','pf','mix']){await p.click('[data-act=ranges]');await p.click(`[data-act="range:${m}"]`);await p.waitForTimeout(50);let i=0;const seen=[],tags=[];
  const tap=good=>p.evaluate(good=>{const [c,h]=__t.spot().split('|'),x=__t.mix(__t.CH[c],h),b=[...document.querySelectorAll('.act')].find(b=>(x[+b.dataset.k]>0)===good);if(b)b.click();else if(!good)document.querySelector('.act').click();return !!b},good);
  let missed=[];while(await p.$('.act')&&i<30){await wide(p,m);seen.push(await p.evaluate(()=>__t.spot()));tags.push(await p.textContent('.phase'));const want=!([0,1,4].includes(i)||i===12&&missed.length>1);const hit=await tap(want);if(!want&&hit)missed.push(seen[i]);const t=await p.textContent('.feedback');ok(!/undefined|NaN|null/.test(t),m+' '+t);ok(want||!hit||/at the end/.test(t),m+' text');await wide(p,m+' after');await p.evaluate(()=>document.getElementById('cont').click());i++}
  ok(new Set(seen.slice(0,12)).size===12,m+' a hand repeated early');ok(seen.slice(12).join()===missed.join(),m+' order '+seen.slice(12)+' vs '+missed);ok(tags.slice(0,12).every((t,k)=>t.includes((k+1)+' of 12')),m+' count');ok(tags.slice(12).every(t=>/Missed hands\d+ left/.test(t)),m+' tag '+tags.slice(12));ok(await p.$('.done'),m+' done');await p.click('#hm');await p.waitForTimeout(500);}
 for(const t of ['pre','post']){await p.click(`[data-tab=${t}]`);await p.click(`[data-act="drill:${t}"]`);let i=0;while(await p.$('.opt')&&i<20){await wide(p,'drill');await p.click('.opt');await p.click('#cont');i++}ok(i===10,'drill '+i);await p.click('#hm');await p.waitForTimeout(500);}
 // every why text
 const bad=await p.evaluate(()=>{const T=__t;let n=0,bad=[],long=0;for(const k in T.CH){const c=T.CH[k];for(const h of RANGES.hands){if(!T.base(c,h))continue;const w=T.why(c,h,T.mix(c,h));n++;long=Math.max(long,w.length);if(/undefined|NaN/.test(w))bad.push(k+h+w)}}return [n,long,bad.slice(0,5),JSON.parse(localStorage['pokertrainer.v1']).tr]});ok(!bad[2].length,'why '+bad[2]);console.log(JSON.stringify(bad));await c.close();}
if(part==='play'){const [c,p]=await open(dev);const ids=await p.evaluate(()=>__t.HANDS.map(h=>h.id));const k=+process.argv[4]||0,N=+process.argv[5]||1;let n=0,dec=0;
 for(const id of ids.filter((x,i)=>i%N===k)){await p.evaluate(id=>__t.start(id),id);let i=0;for(;i<9;i++){await p.waitForSelector('.act, .score',{timeout:5000});if(await p.$('.score'))break;await wide(p,id);const a=await p.$$('.act');await a[(i+n)%a.length].click();dec++;const t=await p.textContent('#sBody');ok(!/undefined|NaN/.test(t),id+' bad text');await wide(p,id+' after');await p.evaluate(()=>{const s=document.getElementById('show');if(s)s.click();document.getElementById('cont').click()});}
  const t=await p.textContent('#sBody');ok(!/undefined|NaN/.test(t),id+' end text');ok(i>0,id+' no decisions');n++;}
 console.log(n,'hands',dec,'decisions');await c.close();}
if(part==='misc'){const [c,p]=await open(dev);
 for(const t of ['pre','post']){await p.click(`[data-tab=${t}]`);await wide(p,'home '+t);for(const k of ['map','words',t==='pre'?'ranges':'map']){await p.click(`[data-act=${k}]`);await p.waitForTimeout(50);await p.evaluate(()=>document.querySelectorAll('#sBody details').forEach(d=>d.open=true));await wide(p,k);await p.click('#close');await p.waitForTimeout(480);}}
 await p.click('[data-tab=pre]');
 // word help opens on screen
 await p.click('.hero .primary');while(!await p.$('.help')){await p.click('.opt');await p.click('#cont')}await p.click('.help summary');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>{const v=document.getElementById('sBody').getBoundingClientRect(),w=document.querySelector('.help .words').getBoundingClientRect();return w.top>=v.top-1&&w.top<v.bottom-60&&(w.bottom<=v.bottom+1||w.top<=v.top+13)}),'word help hidden');
 await p.evaluate(()=>{localStorage.clear()});await p.goto('http://localhost:8123/manifest.webmanifest');await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:8123/');
 // resume
 await p.click('[data-act^="unit:"]');await right(p);await p.click('#cont');await p.waitForTimeout(60);await p.reload();ok(await p.$('[data-act=resume]'),'no resume');await p.click('[data-act=resume]');ok(/2 of/.test(await p.textContent('.phase')),'resume place');await p.click('#close');await p.waitForTimeout(500);
 // charts
 await p.click('[data-act=charts]');const cs=await p.$$eval('.pill',x=>x.map(y=>y.dataset.act));for(const x of cs){await p.evaluate(x=>document.querySelector(`[data-act="${x}"]`).click(),x);ok((await p.$$('.grid13 .c')).length===169,x);const t=await p.textContent('#session');ok(!/undefined|NaN/.test(t),x+' '+t.slice(0,80));await p.click('#bk');}
 await p.click('#close');await p.waitForTimeout(500);
 // review: make cards due
 const ids=await p.evaluate(()=>BOOK.units[Object.keys(BOOK.units)[0]].cards.map(c=>c.id));
 await p.goto('http://localhost:8123/manifest.webmanifest');await p.evaluate(ids=>{const s=JSON.parse(localStorage['pokertrainer.v1']);ids.forEach(id=>s.cards[id]={learnt:true,box:1,due:20200101});delete s.resume;localStorage['pokertrainer.v1']=JSON.stringify(s)},ids);await p.goto('http://localhost:8123/');
 await p.click('[data-act=review]');ok(/Review/.test(await p.textContent('.phase')),'review');
 // offline
 await p.evaluate(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready));await p.waitForTimeout(1200);await c.setOffline(true);await p.reload();ok(await p.$('.hero'),'offline');ok(await p.evaluate(()=>!!(window.SPOTS&&window.ODDS&&window.Drills)),'offline data');console.log(cs.length,'charts');errs.splice(0,errs.length,...errs.filter(e=>!/ERR_INTERNET|Failed to load/.test(e)));await c.close();}
await b.close();console.log(part,errs.length?[...new Set(errs)].slice(0,12):'OK');})();
