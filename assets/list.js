window.tlcProfiles = (() => {
  const {paths, illustrated} = window.varietyIndex;
  const slug = name => paths[guideKey(name)];
  function icon(name) {
    const img = document.createElement('img');
    img.className = 'cultivarIcon';
    img.alt = '';
    img.loading = 'lazy';
    img.src = illustrated.includes(slug(name)) ? 'assets/'+slug(name)+'.png' : 'assets/sprout.svg';
    return img;
  }
  function link(name) {
    const a = document.createElement('a');
    a.href = 'variety/'+slug(name)+'/'+(location.protocol==='file:'?'index.html':'');
    a.className = 'cultivarLink';
    const label = document.createElement('strong');
    label.textContent = name;
    a.append(icon(name),label);
    return a;
  }
  return {link,icon,names:window.varietyIndex.names};
})();
