const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const root='http://127.0.0.1:8765/razanstudio/';
const origin=new URL(root).origin;
const widths=[360,390,768,1440];
let server;
async function startServer(){
  server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory','/tmp/razan-pages'],{stdio:'ignore'});
  for(let i=0;i<50;i++){try{if((await fetch(root+'pay/',{cache:'no-store'})).ok)return}catch{} await new Promise(r=>setTimeout(r,100));}
  throw Error('HTTP fixture unavailable');
}
async function stopServer(){if(!server||server.exitCode!==null)return;const done=once(server,'exit');server.kill();await done;server=null;}

(async()=>{
  fs.mkdirSync('qa-integrated',{recursive:true});
  const browser=await chromium.launch({headless:true});
  try{
    await startServer();
    for(const width of widths){
      const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true});
      const home=await ctx.newPage();
      const errors=[];home.on('pageerror',e=>errors.push(e.message));
      await home.goto(root,{waitUntil:'domcontentloaded'});
      const payLink=home.locator('a[href="./pay/"]').first();
      assert.equal(await payLink.evaluate(a=>a.href),root+'pay/');
      const [pay]=await Promise.all([ctx.waitForEvent('page'),payLink.click()]);
      pay.on('pageerror',e=>errors.push(e.message));
      await pay.waitForLoadState('domcontentloaded');
      assert.equal(pay.url(),root+'pay/');
      assert.ok(await pay.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'checkout overflow '+width);
      await pay.locator('#amount').fill('20,15');
      await pay.locator('#pay .primary').click();
      await pay.locator('#result').waitFor({state:'visible'});
      assert.match(await pay.locator('#status').innerText(),/não confirmado/);
      assert.match(await pay.locator('#code').inputValue(),/540520\.15/);
      assert.ok(await pay.locator('#paymentQR').evaluate(c=>c.width>100));
      const [dl]=await Promise.all([pay.waitForEvent('download'),pay.locator('#export').click()]);
      const csv=fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/);
      const values=csv[1].split(',');
      const row=Object.fromEntries(csv[0].split(',').map((k,i)=>[k,values[i]]));
      assert.equal(row.schema,'razan-pay.v2');assert.equal(row.amount_cents,'2015');assert.equal(row.currency,'BRL');
      assert.equal(row.status,'GERADO_NAO_CONFIRMADO');assert.equal(row.txid,'***');assert.match(row.reference_id,/^RP[A-F0-9]{24}$/);
      const old=await pay.locator('#code').inputValue();
      await pay.locator('#openWaiting').click();
      assert.match(await pay.locator('#waitingScreen').innerText(),/conferência do recebimento é manual/);
      assert.equal(await pay.locator('.confirmed').count(),0);
      assert.ok(await pay.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'waiting overflow '+width);
      assert.equal(await pay.locator('#waitingScreen').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),1);
      await pay.screenshot({path:'qa-integrated/waiting-'+width+'.png',fullPage:true,animations:'disabled'});
      await pay.locator('#returnQR').click();
      assert.equal(await pay.locator('#code').inputValue(),old);
      await pay.screenshot({path:'qa-integrated/pay-'+width+'.png',fullPage:true,animations:'disabled'});
      await pay.locator('#backPayment').click();
      assert.equal(await pay.locator('#code').inputValue(),'');
      assert.equal(await pay.locator('#result').isVisible(),false);
      assert.equal(await pay.locator('#export').isVisible(),false);
      for(const href of ['quadros.html','esculturas.html','presentes.html','personalizados.html','digital.html']){
        assert.ok((await pay.request.get(root+'pay/'+href)).ok(),'missing '+href);
      }
      assert.ok((await pay.request.get(root+'pay/manifest.webmanifest')).ok());
      for(const icon of ['icone-192.png','icone-512.png'])assert.ok((await pay.request.get(root+icon)).ok());
      if(width===390){
        await pay.evaluate(()=>navigator.serviceWorker.ready);
        await pay.waitForFunction(()=>!!navigator.serviceWorker.controller);
        const scope=await pay.evaluate(async()=> (await navigator.serviceWorker.ready).scope);
        assert.equal(scope,root+'pay/');
        const keys=await pay.evaluate(async()=>{const c=await caches.open('razan-pay-offline-v1');return (await c.keys()).map(r=>r.url)});
        assert.deepEqual(keys,[root+'pay/offline.html']);
        await stopServer();
        await ctx.setOffline(true);
        await pay.reload({waitUntil:'domcontentloaded'});
        assert.match(await pay.locator('main').innerText(),/Sem conexão/);
        assert.match(await pay.locator('main').innerText(),/Nenhum pagamento foi confirmado/);
        assert.equal(await pay.locator('#pay').count(),0);
        await pay.screenshot({path:'qa-integrated/offline-390.png',fullPage:true});
        await startServer();
        await ctx.setOffline(false);
        await pay.reload({waitUntil:'domcontentloaded'});
        assert.equal(await pay.locator('#amount').inputValue(),'');
        assert.equal(await pay.locator('#result').isVisible(),false);
      }
      assert.deepEqual(errors,[],'runtime '+width);
      await ctx.close();console.log('PASS integrated checkout '+width);
    }
  }finally{await stopServer();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
