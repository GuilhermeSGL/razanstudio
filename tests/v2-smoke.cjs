const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
async function readyImages(page,selector){
await page.evaluate(async selector=>{
 const imgs=[...document.querySelectorAll(selector)].filter(i=>i.getClientRects().length);
 for(const i of imgs)i.loading='eager';
 await Promise.all(imgs.map(i=>Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,15000))])));
 await document.fonts.ready;
},selector);
const broken=await page.evaluate(selector=>[...document.querySelectorAll(selector)].filter(i=>i.getClientRects().length&&(!i.complete||!i.naturalWidth)).map(i=>i.currentSrc||i.src),selector);
return broken;
}
(async()=>{fs.mkdirSync('qa',{recursive:true});const browser=await chromium.launch({headless:true});try{
for(const width of [360,390,768,1440]){
const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
await page.locator('#atalhos .pasta').first().waitFor({state:'attached'});
assert.match(await page.locator('h1').innerText(),/RAZAN/i);
const homeBroken=await readyImages(page,'#projetos img');
await page.screenshot({path:'qa/home-'+width+'.png',fullPage:true});
assert.deepEqual(homeBroken,[],'Project images '+width);
await page.goto('http://127.0.0.1:8765/#catalogo');
await page.locator('#busca-colecao').fill('musica');
assert.equal(await page.locator('#atalhos .pasta:visible').count(),1);
await page.locator('#atalhos .pasta:visible').click();
await page.locator('#grade .quadro-item:visible').first().waitFor();
const catalogBroken=await readyImages(page,'#grade img');
await page.screenshot({path:'qa/catalogo-'+width+'.png'});
assert.deepEqual(catalogBroken,[],'Catalog images '+width);
assert.equal(await page.locator('#razan-sites a').getAttribute('href'),'https://guilhermesgl.github.io/sites/');
assert.ok(await page.locator('.wa-float').getAttribute('href'));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width);
assert.deepEqual(errors,[]);

for(const name of ['hq','acao','quadros','catolica','musica']){
 await page.goto('http://127.0.0.1:8765/#catalogo');
 await page.locator('#busca-colecao').fill('');
 const labels={hq:'HQ autoral',acao:'HQ de ação',quadros:'Terreiro e Axé',catolica:'Arte Católica',musica:'Música'};
 await page.locator('#atalhos .pasta').filter({hasText:labels[name]}).click();
 await page.locator('#grade .quadro-item:visible').first().waitFor();
 const missing=await readyImages(page,'#grade img');
 await page.screenshot({path:'qa/collection-'+name+'-'+width+'.png'});
 assert.deepEqual(missing,[],'Collection '+name+' '+width);
}
const order=page.locator('#grade .quadro-item:visible .encomendar-quadro').first();
await order.click();
const dialog=page.locator('#pedido-quadro');
await dialog.waitFor({state:'visible'});
assert.ok(await dialog.locator('[data-op="fixacao"]').count());
assert.ok(await dialog.locator('[data-op="cor"]').count());
await page.screenshot({path:'qa/order-'+width+'.png'});
await page.keyboard.press('Escape');
await dialog.waitFor({state:'hidden'});
await order.click();
await dialog.locator('[data-add]').click();
await dialog.waitFor({state:'hidden'});
assert.match(await page.locator('#aviso').textContent(),/adicionado/i);
await page.screenshot({path:'qa/order-added-'+width+'.png'});
assert.deepEqual(errors,[],'Runtime errors after order '+width);
const unnamed=await page.evaluate(()=>[...document.querySelectorAll('button,a[href]')].filter(e=>e.getClientRects().length&&!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.querySelector('img[alt]:not([alt=""])')&&!e.getAttribute('title')).map(e=>e.outerHTML.slice(0,200)));
assert.deepEqual(unnamed,[],'Unnamed visible controls '+width);
await page.close();
}
const p=await browser.newPage();await p.goto('http://127.0.0.1:8765/pay/');await p.locator('#amount').fill('20,00');await p.locator('#pay button[type=submit],#pay button.primary').click();await p.locator('#result').waitFor();assert.match(await p.locator('#status').innerText(),/não confirmado/);assert.ok((await p.locator('#code').inputValue()).startsWith('000201'));await p.screenshot({path:'qa/pix.png'});await p.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
