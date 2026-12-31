// Shared by the index and static profiles. A profile only needs its own stable path.
window.Grow = (() => {
  const key = 'tomato-index:grow:2027:v1';
  const profile = document.querySelector('#profileGrow');
  const home = profile ? '../../index.html' : '';
  const byId = id => document.getElementById(id);
  const make = (type, text = '', cls = '') => {
    const el = document.createElement(type);
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const catalog = new Map();
  const slug = name => window.varietyIndex.paths[guideKey(name)];
  // Keep paths.csv stable on renames. Map retired paths here only for confirmed aliases.
  const aliases = new Map();
  let items = new Map(), temporary = false, notify = () => {}, refresh = () => {};
  function read() {
    if (temporary) return;
    try {
      const raw = localStorage.getItem(key);
      const next = new Map();
      const rows = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(rows)) throw Error();
      for (const row of rows) {
        if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== 'string' ||
            !/^[a-z0-9-]+$/.test(row[0]) || typeof row[1] !== 'string') throw Error();
        const id = aliases.get(row[0]) || row[0];
        next.set(id,catalog.get(id) || row[1]);
      }
      items = next;
    } catch { temporary = true; }
  }
  function sync() {
    for (const box of document.querySelectorAll('input[data-grow]')) box.checked = items.has(box.dataset.grow);
    for (const count of document.querySelectorAll('.glCount')) count.textContent = items.size;
    if (!profile) byId('openGuide').textContent = items.size ? 'My 2027 Grow List →' : 'Build 2027 Grow List →';
    warning.hidden = !temporary;
    refresh();
  }
  function toggle(id,name,add) {
    read(); // Merge recent changes from other tabs before writing.
    const first = add && !items.size;
    if (add) items.set(id,name);
    else items.delete(id);
    if (!temporary) {
      try { localStorage.setItem(key,JSON.stringify([...items])); }
      catch { temporary = true; }
    }
    sync();
    if (first && !temporary) notify('Grow list started');
    toast.hidden = true;
    if (add) feedback(name,first);
  }
  function control(name,id=slug(name),wide=false) {
    const label = make('label','','glCheck'+(wide?' glWide':''));
    const box = make('input');
    box.type = 'checkbox';
    box.dataset.grow = id;
    box.checked = items.has(id);
    box.setAttribute('aria-label',name+' on my 2027 Grow List');
    box.onchange = () => toggle(id,name,box.checked);
    label.append(box,make('span',wide?'Add to my 2027 Grow List':'Add','glAdd'),
      make('span',wide?'On my 2027 Grow List':'Grow List','glDone'));
    return label;
  }
  const bar = make('div','','glBar');
  bar.innerHTML = '<div><button aria-label="Open menu" aria-haspopup="dialog">☰</button><a class="glLogo" href="'+(home||'#')+'">The Tomato <em>Index</em></a><a href="'+home+'#grow">My Grow List <span class="glCount"></span></a></div>';
  const warning = make('div','Your list can’t be saved in this browser. Changes may be lost when you leave this page.','glWarning');
  warning.setAttribute('role','alert');
  warning.hidden = true;
  bar.append(warning);
  document.body.prepend(bar);
  const drawer = make('dialog','','glMenu');
  drawer.setAttribute('aria-label','Site menu');
  const close = make('button','×');
  close.setAttribute('aria-label','Close menu');
  drawer.append(close,make('strong','The Tomato Index'));
  for (const [dest,title] of [['grow','My 2027 Grow List'],['','Home'],['tabs','Community favorites'],
      ['seeds','Seed requests'],['activity','Weekly activity'],['videos','Find Tomato Videos'],
      ['methods','Methods'],['sources','Sources']]) {
    const a = make('a',title);
    a.href = home+'#'+dest;
    if (dest==='grow') a.append(make('span','','glCount'));
    a.onclick = e => {
      drawer.close();
      if (dest==='videos' && !profile) { e.preventDefault(); byId('videoLaunch').click(); }
    };
    drawer.append(a);
  }
  document.body.append(drawer);
  bar.querySelector('button').onclick = () => drawer.showModal();
  close.onclick = () => drawer.close();
  drawer.onclick = e => { if(e.clientX > drawer.getBoundingClientRect().right) drawer.close(); };
  const toast = make('div','','glToast');
  byId('watchBox')?.addEventListener('close',()=>toast.hidden=true);
  toast.hidden = true;
  toast.setAttribute('role','status');
  let timer;
  window.addEventListener('pagehide',()=>toast.hidden=true);
  window.addEventListener('hashchange',()=>toast.hidden=true);
  function feedback(name,first) {
    const modal = document.querySelector('#watchBox[open]');
    (modal || document.body).append(toast);
    const message = make('span',name+' added to your grow list.'+
      (temporary?' Changes may be lost when you leave this page.':first?' Saved only in this browser.':''));
    const link = make('a','Go to my grow list');
    link.href = home+'#grow';
    link.onclick = () => {
      toast.hidden = true;
      modal?.close();
      if (!profile && location.hash==='#grow') {
        if (!byId('glClear').hidden) byId('glClear').click();
        byId('guideTitle').focus({preventScroll:true});
      }
    };
    toast.replaceChildren(message);
    if (!profile || !temporary) toast.append(link);
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => toast.hidden=true,7000);
  }
  function exportList() {
    const fields = [['Variety','Fruit size','Plant stature','Fruit shape','Color traits','Variety page']];
    for (const [id,name] of sorted()) {
      const get = (...tags) => traits(id).filter(t=>tags.includes(t)).map(pretty).join(', ');
      fields.push([name,get('Cherry'),get('Dwarf','Mini dwarf','Micro dwarf'),get('Heart'),
        get('GWR','Green multicolor'),catalog.has(id)?'https://drewwham.github.io/tlc-tomato-dashboard/variety/'+id+'/':'']);
    }
    const quote = s => '"'+s.replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
    const csv = fields.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
    const a = make('a');
    a.download = 'My-2027-Grow-List.csv';
    a.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    notify('Grow list CSV download');
  }
  const sorted = () => [...items].sort((a,b)=>a[1].localeCompare(b[1],'en'));
  const traits = id => catalog.has(id) ? tagsFor(catalog.get(id)) : [];
  const pretty = t => t==='GWR'?'Green when ripe':t;
  function dashboard(track,filterableTraits) {
    notify = track;
    for (const [name] of window.varietyIndex.names) catalog.set(slug(name),name);
    let filter = '';
    const metrics = byId('glMetrics'), rows = byId('glRows');
    const matches = (id,t) => traits(id).includes(t);
    for (const t of filterableTraits) {
      const b = make('button',pretty(t));
      b.value = t;
      b.append(make('b'));
      b.onclick = () => {
        filter = filter===t ? '' : t;
        if (filter) notify('Grow list trait filter');
        refresh();
      };
      metrics.append(b);
    }
    byId('glClear').onclick = () => { filter=''; refresh(); metrics.firstChild.focus(); };
    byId('glExport').onclick = exportList;
    byId('glSearch').onclick = () => byId('videoLaunch').click();
    refresh = () => {
      if (byId('grow').hidden) return;
      const total = items.size;
      if (!total) filter='';
      byId('glTotal').textContent = total+(total===1?' variety':' varieties')+' selected';
      byId('glExport').disabled = !total;
      byId('glBackup').textContent = temporary?'Temporary list · Download before leaving':'Saved only in this browser';
      byId('glSummary').hidden = !total;
      byId('glClear').hidden = !filter;
      byId('glTitle').textContent = !total?'Pick your first tomato':pretty(filter)||'Your varieties';
      const all = sorted();
      for (const b of metrics.children) {
        b.lastChild.textContent = all.filter(([id])=>matches(id,b.value)).length;
        b.setAttribute('aria-pressed',String(filter===b.value));
      }
      const focused = rows.contains(document.activeElement);
      const pos = focused ? [...rows.children].indexOf(document.activeElement.closest('.glRow')) : -1;
      rows.replaceChildren();
      for (const [id,name] of all) {
        if (filter && !matches(id,filter)) continue;
        const row = make('div','','glRow');
        const title = make('div');
        title.append(catalog.has(id)?window.tlcProfiles.link(name):make('b',name+' (archived)'));
        if (traits(id).length) title.append(make('small',traits(id).map(pretty).join(' · '),'traitLabel'));
        row.append(title,control(name,id));
        rows.append(row);
      }
      if (!rows.children.length) rows.append(make('p',total?'No selections match this filter.':'Tap Add beside a variety anywhere in the index. Your choices will appear here.'));
      if (focused) (rows.children[Math.min(pos,rows.children.length-1)]?.querySelector('input') || byId('glSearch')).focus({preventScroll:true});
    };
    read(); sync();
  }
  read();
  if (profile) {
    profile.append(control(document.querySelector('h1').textContent,profile.dataset.slug,true));
    notify = action => window.trackGrow?.(action);
    sync();
  }
  window.addEventListener('pageshow',e=>{ if(e.persisted){read();sync();} });
  window.addEventListener('storage',e=>{ if (e.key===key || e.key===null) {read();sync();} });
  return {control,dashboard,refresh:()=>refresh(),has:id=>items.has(id),ids:()=>[...items.keys()]};
})();
