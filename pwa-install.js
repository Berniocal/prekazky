(() => {
  const install = document.getElementById('install-app');
  const note = document.getElementById('install-help');
  let pendingPrompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const refresh = () => { install.hidden = standalone(); if (standalone()) note.hidden = true; };
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => { pendingPrompt = null; install.hidden = true; note.hidden = true; });
  install.addEventListener('click', async () => {
    if (pendingPrompt) {
      const prompt = pendingPrompt;
      pendingPrompt = null;
      await prompt.prompt();
      await prompt.userChoice;
      refresh();
    } else {
      note.textContent = /iPhone|iPad|iPod/.test(navigator.userAgent)
        ? 'V Safari otevři nabídku Sdílet a vyber Přidat na plochu.'
        : 'V nabídce prohlížeče vyber Nainstalovat aplikaci nebo Přidat na plochu.';
      note.hidden = !note.hidden;
    }
  });
  refresh();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(error => console.warn('Překážky: offline režim se nepodařilo spustit.', error));
})();
