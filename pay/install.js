(() => {
  const button = document.getElementById('installPay');
  let promptEvent;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); promptEvent = event; button.hidden = false;
  });
  button.addEventListener('click', async () => {
    if (!promptEvent) return;
    const current=promptEvent; promptEvent=null; button.hidden=true;
    try { await current.prompt(); await current.userChoice; } catch {}
  });
  window.addEventListener('appinstalled', () => { promptEvent=null; button.hidden=true; });
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches) {
    document.getElementById('installHelp').hidden=false;
  }
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js', {scope:'./'}).catch(() => {});
  }
})();
