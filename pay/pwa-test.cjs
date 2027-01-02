const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.display,'standalone');
assert.match(read('index.html'),/manifest\.webmanifest/);assert.doesNotMatch(read('index.html'),/href="\.\/vendedor\.html"/);
const els=new Map(),paint=[],download=[];
function el(id){if(!els.has(id))els.set(id,{value:'',hidden:true,textContent:'',events:{},addEventListener(k,f){this.events[k]=f},getContext(){return{fillStyle:'',fillRect(x,y,w,h){paint.push([this.fillStyle,x,y,w,h])}}},toDataURL(){return 'data:image/png;base64,AAAA'}});return els.get(id)}
const ctx=vm.createContext({document:{getElementById:el,createElement:()=>({click(){download.push(this.download)}})},URL,console});
vm.runInContext(read('qrcode.js'),ctx);vm.runInContext(read('vendedor.js'),ctx);
function submit(id){el('sellerId').value=id;el('sellerForm').events.submit({preventDefault(){}})}
submit('v01');assert.equal(el('sellerResult').hidden,false);assert.equal(el('sellerLink').value,'https://guilhermesgl.github.io/razanstudio/pay/?v=V01');assert.ok(paint.length>100);assert.equal(paint[0][0],'#fff');assert.ok(paint.slice(1).every(p=>p[1]>=40&&p[2]>=40));
el('downloadQR').events.click();assert.deepEqual(download,['razan-pay-V01.png']);
submit('V&01');assert.equal(el('sellerResult').hidden,true);assert.equal(el('sellerLink').value,'');
submit('ABCDEFGHIJKLM');assert.equal(el('sellerResult').hidden,true);
submit('AB123');assert.equal(el('sellerResult').hidden,false);el('sellerId').events.input();assert.equal(el('sellerResult').hidden,true);
const events={};let fetched,responded;
const sw=vm.createContext({self:{location:{href:'https://example.test/pay/sw.js'},registration:{scope:'https://example.test/pay/'},addEventListener(k,f){events[k]=f}},URL,fetch:(req,opts)=>{fetched=opts;return Promise.reject(Error('offline'))},caches:{match:async()=> 'offline-only'},Response});
vm.runInContext(read('sw.js'),sw);
events.fetch({request:{method:'GET',mode:'navigate',url:'https://example.test/pay/?v=V01'},respondWith(p){responded=p}});
assert.equal(fetched.cache,'no-store');responded.then(result=>{assert.equal(result,'offline-only');assert.match(read('offline.html'),/Nenhum pagamento foi confirmado/);console.log('PASS: manifest, seller QR/link, input rejection, download, reset, network-only fallback')}).catch(e=>{console.error(e);process.exitCode=1});
