const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto').webcrypto;
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1],vendor=fs.readFileSync(__dirname+'/qrcode.js','utf8');
function simulate(search,value,which,typedSeller){
 const els=new Map(),matrix=[];
 function el(id){if(!els.has(id))els.set(id,{value:'',hidden:true,textContent:'',setAttribute(){},select(){},getContext(){return {fillStyle:'',fillRect(x,y,w,h){if(this.fillStyle==='#000')matrix.push([x,y,w,h]);}}}});return els.get(id)}
 const presets=[20,30,50,75,100,150].map(v=>({dataset:{v:String(v)},setAttribute(k,x){this[k]=x}}));
 const ctx=vm.createContext({document:{querySelector:el,querySelectorAll:()=>presets,addEventListener(){}},location:{search},URLSearchParams,TextEncoder,crypto,console});
 vm.runInContext(vendor,ctx);vm.runInContext(script,ctx);
 if(which!==undefined)presets[which].onclick();else el('#amount').value=value;if(typedSeller!==undefined){el('#sellerCode').value=typedSeller;el('#sellerCode').oninput();}
 el('#pay').onsubmit({preventDefault(){}});
 return {payload:el('#code').value,status:el('#status').textContent,hidden:el('#result').hidden,qrHidden:el('#qrWrap').hidden,side:el('#paymentQR').width,matrix,reference:el('#reference').textContent,exportHidden:el('#export').hidden,seller:el('#seller').textContent}
}
function parse(s){let m={},i=0;while(i<s.length){let k=s.slice(i,i+2),n=+s.slice(i+2,i+4);assert.ok(/^\d{2}$/.test(k));assert.ok(Number.isInteger(n)&&i+4+n<=s.length);assert.ok(!(k in m));m[k]=s.slice(i+4,i+4+n);i+=4+n}assert.equal(i,s.length);return m;}
let table=Array.from({length:256},(_,i)=>{let c=i<<8;for(let k=0;k<8;k++)c=(c&0x8000?((c<<1)^0x1021):c<<1)&65535;return c});
function crc(s){let c=65535;for(const b of Buffer.from(s))c=(c<<8^table[(c>>>8)^b])&65535;return c.toString(16).toUpperCase().padStart(4,'0')}
function validate(result,amt,seller){assert.equal(result.hidden,false);assert.equal(result.qrHidden,false);assert.ok(result.matrix.length>0);let p=parse(result.payload);assert.equal(p['54'],amt);assert.equal(p['53'],'986');assert.equal(parse(p['26'])['01'],'guibiz.ia2023@gmail.com');assert.equal(p['63'],crc(result.payload.slice(0,-4)));let t=parse(p['62'])['05'];if(seller)assert.match(t,new RegExp('^'+seller+'[A-F0-9]{12}$'));else assert.equal(t,'***');assert.ok(result.status.includes('ainda não confirmado'));assert.equal(result.exportHidden,false);assert.match(result.reference,/Registro: RP[A-F0-9]{24}/);return result}
let cases=0,results=[];for(let i=0;i<6;i++){results.push(validate(simulate('?v=V01','',i),[20,30,50,75,100,150][i].toFixed(2),'V01'));cases++}
for(let value of ['0,01','5','12,34','9999999,99']){results.push(validate(simulate('',value),Number(value.replace(',','.')).toFixed(2),''));cases++}
for(let value of ['0','-1','1,234','abc','1e3','99999999','']){assert.equal(simulate('',value).hidden,true);cases++}
let x=validate(simulate('?v=%3Cscript%3E','10'),'10.00','');assert.equal(x.seller,'');cases++;
assert.notEqual(results[0].reference,validate(simulate('?v=V01','20'),'20.00','V01').reference);cases++;

validate(simulate('','30',undefined,'v07'),'30.00','V07');cases++;assert.equal(simulate('','30',undefined,'V 07').hidden,true);cases++;console.log(cases+' checks passed; '+results.length+' QR matrices for independent decode');

