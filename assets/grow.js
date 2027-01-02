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
  const aliases = new Map([["dr-wyche", "dr-wyches-yellow-59b8a52791"], ["dr-wyches-yellow", "dr-wyches-yellow-59b8a52791"], ["beautiful-ones", "the-beautiful-ones"], ["brandywine-sudduths-strain", "brandywine-sudduth"], ["malachite-elf", "vd-21"], ["dippers-delight", "rebel-starfighter-dippers-delight"], ["dwarf-dippers-delight", "rebel-starfighter-dippers-delight"], ["heidis-wicked-good", "heides-wicked-good"]]);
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
  bar.innerHTML = '<div><button aria-label="Open menu" aria-haspopup="dialog">☰</button><a class="glLogo" href="'+(home||'#')+'">The Tomato <em>List</em></a><a href="'+home+'#grow" class="glSaved"><span class="glCount"></span><span>My Grow&nbsp;List</span></a></div>';
  if (!profile) {
    const logo = bar.querySelector('.glLogo');
    const heading = make('h1');
    heading.append(...logo.childNodes);
    logo.append(heading);
  }
  bar.querySelector('.glLogo').after(make('span','Keeping your grow lists growing…','glTagline'));
  const search = make(profile ? 'a' : 'button');
  search.id = 'videoLaunch';
  if (profile) search.href = home + '#videos';
  else {
    search.setAttribute('aria-haspopup','dialog');
    search.setAttribute('aria-controls','watchBox');
  }
  search.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5.5 5.5" stroke-linecap="round"/></svg><span>Search Tomatoes</span>';
  bar.firstElementChild.append(search);
  const warning = make('div','Your list can’t be saved in this browser. Changes may be lost when you leave this page.','glWarning');
  warning.setAttribute('role','alert');
  warning.hidden = true;
  bar.append(warning);
  document.body.prepend(bar);
  const drawer = make('dialog','','glMenu');
  drawer.setAttribute('aria-label','Site menu');
  const close = make('button','×');
  close.setAttribute('aria-label','Close menu');
  const brand = make('strong','The Tomato ');
  brand.append(make('em','List'));
  drawer.append(close,brand);
  for (const [dest,title] of [['grow','My 2027 Grow List'],['','Home'],['tabs','Community favorites'],
      ['seeds','Seed requests'],['activity','Weekly activity'],['videos','Search Tomatoes'],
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
  function exportList(columns,valuesByLabel) {
    const fields = [['Variety',...columns.map(([header])=>header),'Variety page']];
    for (const [id,name] of sorted()) {
      const labels = traits(id);
      const values = columns.map(([,allowed])=>labels.filter(t=>allowed.includes(t)).map(t=>valuesByLabel[t]??t).join(', '));
      fields.push([name,...values,catalog.has(id)?'https://drewwham.github.io/tlc-tomato-dashboard/variety/'+id+'/':'']);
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
  // Parse the quoted UTF-8 CSV produced by exportList, including multiline notes.
  function importRows(text) {
    const rows = [];
    let row = [], field = '', quoted = false, closed = false;
    const invalid = Error('Check the CSV format or try a fresh download from The Tomato List.');
    if (text.includes('\0') || text.includes('\uFFFD')) throw invalid;
    text = text.replace(/^\uFEFF/,'')+'\n';
    for (let i=0; i<text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c!=='"') field+=c;
        else if (text[i+1]==='"') { field+='"'; i++; }
        else { quoted=false; closed=true; }
      } else if (c===',' || c==='\r' || c==='\n') {
        row.push(field.trim());
        field=''; closed=false;
        if (row.length>512 || rows.length>20000) throw invalid;
        if (c!==',') {
          if (row.some(Boolean)) rows.push(row);
          row=[];
          if (c==='\r' && text[i+1]==='\n') i++;
        }
      } else if (closed || (c==='"' && field)) throw invalid;
      else if (c==='"') quoted=true;
      else field+=c;
    }
    if (quoted) throw invalid;
    const headers = (rows.shift()||[]).map(guideKey);
    const nameCol = headers.indexOf('variety'), urlCol = headers.indexOf('variety page');
    if (nameCol<0 || headers.lastIndexOf('variety')!==nameCol || headers.lastIndexOf('variety page')!==urlCol)
      throw Error('Choose a Grow List CSV with a single “Variety” column.');
    const matches = new Set(), skipped = [];
    let duplicates = 0;
    for (const [i,fields] of rows.entries()) {
      const name = fields[nameCol] || '';
      const path = /^https:\/\/drewwham\.github\.io\/tlc-tomato-dashboard\/variety\/([a-z0-9-]+)\/?(?:[?#].*)?$/.exec(fields[urlCol]||'')?.[1];
      const linked = aliases.get(path) || path;
      const named = slug(name) || slug(window.varietyIndex.searchAliases?.[guideKey(name)] || "") || aliases.get(guideKey(name).replace(/[.']/g,'').replace(/ +/g,'-'));
      const id = catalog.has(linked) ? linked : named;
      if (!catalog.has(id) || (catalog.has(named) && named!==id) || fields.length>headers.length) {
        skipped.push((name.slice(0,120)||'Entry '+(i+1)) + (named && named!==id?' (name and link disagree)':''));
      } else if (matches.has(id)) duplicates++;
      else matches.add(id);
    }
    return {matches,skipped,duplicates};
  }

  function setupImport(clearFilter) {
    const fileInput=byId('glFile'), dialog=byId('glReview'), message=byId('glMessage');
    const merge=byId('glMerge'), replace=byId('glReplace'), details=byId('glSkipped');
    const result=byId('glResult');
    let pending, snapshot;
    function fail(reason) {
      message.textContent=reason;
      merge.hidden=replace.hidden=true;
    }
    function review(prefix='') {
      read(); sync();
      if (temporary) return fail('This browser cannot save changes. Your current list is unchanged.');
      snapshot=JSON.stringify([...items]);
      const {matches,duplicates,skipped}=pending;
      const added=[...matches].filter(id=>!items.has(id)).length;
      merge.hidden=!added;
      merge.textContent=items.size?'Add '+added+' to my list':'Import '+added+(added===1?' variety':' varieties');
      replace.hidden=!items.size || !matches.size || skipped.length>0 || added+items.size===matches.size;
      message.textContent=prefix+(matches.size?added+' new · '+(matches.size-added)+' already on your list.':'No varieties matched.')+
        (duplicates?' Duplicate rows ignored: '+duplicates+'.':'')+
        (skipped.length && items.size?' You can only replace a list when every row matches.':'');
    }
    function commit(replacing) {
      read();
      if (temporary || JSON.stringify([...items])!==snapshot)
        return review('Your list changed. Review the new totals. ');
      const next=new Map(replacing?[]:items);
      for (const id of pending.matches) next.set(id,catalog.get(id));
      try { localStorage.setItem(key,JSON.stringify([...next])); }
      catch { return fail('Could not save this import. Your current list is unchanged.'); }
      const added=next.size-items.size;
      items=next;
      clearFilter(); sync();
      result.textContent=replacing?'Replaced your Grow List.':'Added '+added+(added===1?' variety.':' varieties.');
      result.hidden=false;
      dialog.close();
    }
    fileInput.accept='.csv,text/csv';
    byId('glImport').onclick=()=>fileInput.click();
    byId('glCancel').onclick=()=>dialog.close();
    dialog.onclose=()=>{
      if (dialog.open) return;
      pending=null;
      details.querySelector('ul').replaceChildren();
    };
    merge.onclick=()=>commit(false);
    replace.onclick=()=>{
      read();
      if (temporary || JSON.stringify([...items])!==snapshot)
        return review('Your list changed. Review the new totals. ');
      if (confirm('Replace your current list of '+items.size+' with the '+pending.matches.size+' in this file? Varieties missing from the file will be removed.')) commit(true);
    };
    fileInput.onchange=async()=>{
      const file=fileInput.files[0];
      fileInput.value='';
      if (!file) return;
      result.hidden=true;
      details.open=false;
      details.hidden=true;
      if (file.size>5*1024*1024) fail('Choose a Grow List CSV smaller than 5 MB.');
      else {
        try {
          pending=importRows(await file.text());
          const {skipped}=pending;
          details.hidden=!skipped.length;
          details.querySelector('summary').textContent='Skipped rows ('+skipped.length+')';
          details.querySelector('ul').replaceChildren(...skipped.map(name=>make('li',name)));
          review();
        } catch (error) { fail(error.name==='Error'?error.message:'Unable to read this file. Choose a Grow List CSV.'); }
      }
      dialog.showModal();
    };
  }
  const sorted = () => [...items].sort((a,b)=>a[1].localeCompare(b[1],'en'));
  const traits = id => catalog.has(id) ? tagsFor(catalog.get(id)) : [];
  // Use the same ordered groups as the CSV, independent of ranking filters.
  const summaries = [
    ['Plant stature',['#18523e','#588554','#93ad5a','#d9a53e']],
    ['Fruit size',['#e5be44','#dfa12d','#d68d36','#e77b46','#c5482d','#8e3030','#562a39']]
  ];
  function dashboard(track,columns,valuesByLabel) {
    notify = track;
    for (const [name] of window.varietyIndex.names) catalog.set(slug(name),name);
    let filter = null;
    setupImport(()=>{filter=null;});
    const metrics = byId('glMetrics'), rows = byId('glRows');
    function option(value,title) {
      const button = make('button');
      button.value = value;
      button.type = 'button';
      const bucket = {button,title,ids:new Set()};
      button.onclick = () => {
        filter = filter===bucket ? null : bucket;
        if (filter) notify('Grow list trait filter');
        refresh();
      };
      return bucket;
    }
    const groups = summaries.map(([group,colors])=>{
      const labels = new Map(columns).get(group);
      const section = make('div','','glMix');
      section.setAttribute('role','group');
      section.setAttribute('aria-label',group);
      const head = make('div','','glMixHead');
      const coverage = make('span');
      const unknown = option('Unknown '+group.toLowerCase(),'Unknown '+group.toLowerCase());
      head.append(make('h3',group),coverage,unknown.button);
      const bar = make('div','','glSegments'), key = make('div','','glKeys');
      bar.setAttribute('aria-hidden','true');
      section.append(head,bar,key);
      metrics.append(section);
      const buckets = labels.map((label,i)=>{
        const title = label==='Standard stature' ? 'Standard' : label;
        const bucket = option(label,title);
        const segment = make('span');
        segment.style.backgroundColor = colors[i];
        bar.append(segment);
        bucket.segment = segment;
        bucket.button.style.setProperty('--swatch',colors[i]);
        bucket.count = make('b');
        bucket.button.append(bucket.count,make('span',title));
        key.append(bucket.button);
        return bucket;
      });
      function update(all) {
        for (const b of [...buckets,unknown]) b.ids.clear();
        for (const [id] of all) {
          const tags = traits(id);
          const matches = buckets.filter(b=>tags.includes(b.button.value));
          (matches.length===1 ? matches[0] : unknown).ids.add(id);
        }
        const known = all.length-unknown.ids.size;
        coverage.textContent = known+' known · ';
        unknown.button.textContent = unknown.ids.size+' unknown';
        unknown.button.disabled = !unknown.ids.size;
        unknown.button.setAttribute('aria-label',unknown.ids.size+' unknown '+group.toLowerCase());
        bar.hidden = key.hidden = !known;
        for (const b of [...buckets,unknown]) {
          const n = b.ids.size;
          if (filter===b && !n) filter=null;
          b.button.setAttribute('aria-pressed',String(filter===b));
          if (b===unknown) continue;
          b.button.hidden = b.segment.hidden = !n;
          b.count.textContent = n;
          b.button.setAttribute('aria-label',b.title+', '+n);
          b.segment.style.flex = String(n);
        }
      }
      return update;
    });
    byId('glClear').onclick = () => {
      const previous = filter;
      filter=null;
      refresh();
      previous?.button.focus();
    };
    byId('glExport').onclick = () => exportList(columns,valuesByLabel);
    byId('glSearch').onclick = () => byId('videoLaunch').click();
    refresh = () => {
      if (byId('grow').hidden) return;
      const total = items.size;
      const all = sorted();
      for (const update of groups) update(all);
      byId('glTotal').textContent = total+(total===1?' variety':' varieties')+' selected';
      byId('glResult').hidden = true;
      byId('glExport').hidden = byId('glExport').disabled = !total;
      if (temporary) byId('glBackup').textContent = 'Temporary list · Download before leaving';
      byId('glSummary').hidden = !total;
      byId('glClear').hidden = !filter;
      byId('glTitle').textContent = !total?'Pick your first tomato':filter?.title||'Your varieties';
      const focused = rows.contains(document.activeElement);
      const pos = focused ? [...rows.children].indexOf(document.activeElement.closest('.glRow')) : -1;
      rows.replaceChildren();
      for (const [id,name] of all) {
        if (filter && !filter.ids.has(id)) continue;
        const row = make('div','','glRow');
        const title = make('div');
        title.append(catalog.has(id)?window.tlcProfiles.link(name):make('b',name+' (archived)'));
        if (catalog.has(id)) labelTraits(title,catalog.get(id));
        row.append(title,control(name,id));
        rows.append(row);
      }
      if (!rows.children.length) rows.append(make('p',total?'No selections match this filter.':'Tap Add beside a variety anywhere on the site. Your choices will appear here.'));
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
