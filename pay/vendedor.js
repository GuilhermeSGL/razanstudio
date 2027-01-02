(() => {
  const get = id => document.getElementById(id);
  const input = get('sellerId'), result = get('sellerResult'), message = get('message'), canvas = get('sellerQR'), link = get('sellerLink');
  let currentId = '';
  function reset() { currentId=''; result.hidden=true; link.value=''; message.textContent=''; }
  input.addEventListener('input', reset);
  get('sellerForm').addEventListener('submit', event => {
    event.preventDefault(); reset();
    const id=input.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,12}$/.test(id)) { message.textContent='Use de 1 a 12 letras ou números.'; return; }
    try {
      const url=new URL('https://guilhermesgl.github.io/razanstudio/pay/');
      url.searchParams.set('v',id);
      const qr=qrcode(0,'M'); qr.addData(url.href); qr.make();
      const n=qr.getModuleCount(), scale=10, q=4;
      canvas.width=canvas.height=(n+2*q)*scale;
      const ctx=canvas.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle='#000';
      for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(qr.isDark(y,x)) ctx.fillRect((x+q)*scale,(y+q)*scale,scale,scale);
      currentId=id; link.value=url.href; get('openLink').href=url.href; result.hidden=false; message.textContent='QR Code criado para '+id+'.';
    } catch { message.textContent='Não foi possível gerar o QR Code. Recarregue a página.'; }
  });
  get('copyLink').addEventListener('click', async () => {
    if(!currentId)return;
    try {await navigator.clipboard.writeText(link.value);message.textContent='Link copiado.';} catch {link.select();message.textContent='Selecione e copie o link manualmente.';}
  });
  get('downloadQR').addEventListener('click', () => {
    if(!currentId)return;
    const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='razan-pay-'+currentId+'.png';a.click();
  });
})();
