const dialog = document.querySelector('dialog');
if (dialog) {
  const enlarged = dialog.querySelector('img');
  for (const photo of document.querySelectorAll('figure button')) {
    photo.onclick = () => {
      const img = photo.querySelector('img');
      enlarged.alt = img.alt;
      enlarged.src = img.src;
      dialog.showModal();
    };
  }
  dialog.onclick = () => dialog.close();
}
const copy = document.querySelector('#copy');
const canonical = document.querySelector('link[rel=canonical]').href;
if (location.href.split(/[?#]/)[0].replace(/index\.html$/, '') === canonical) {
  copy.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(canonical);
      copy.textContent = 'Link copied';
      setTimeout(() => copy.textContent = 'Copy link', 2000);
    } catch { window.prompt('Copy this variety link', canonical); }
  };
  const stats = document.querySelector('meta[name=counter]').content;
  function track(action) {
    if (!stats || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack==='1') return;
    try {
      const exclude = 'tlc-tomato-dashboard:exclude';
      if (new URLSearchParams(location.search).get('exclude')==='1') {
        localStorage.setItem(exclude,'1');
        return;
      }
      if (localStorage.getItem(exclude)==='1') return;
      document.querySelector('#notice').hidden = false;
      const params = new URLSearchParams(action ? {p:action,e:'1'} : {p:new URL(canonical).pathname,t:document.title});
      fetch(stats+'?'+params,{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',
        cache:'no-store',keepalive:true}).catch(()=>{});
    } catch {}
  }
  window.trackGrow = track;
  track();
  document.querySelectorAll('article a').forEach(a => {
    const params = new URL(a.href).searchParams;
    const follow = () => track('Video: '+document.querySelector('h1').textContent+' | '+params.get('v')+' at '+params.get('t'));
    a.addEventListener('click',follow);
    a.addEventListener('auxclick',e=>{if(e.button===1)follow()});
  });
}
