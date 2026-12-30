window.tlcProfiles = (() => {
  const {paths, illustrated} = window.varietyIndex;
  const slug = name => paths[guideKey(name)];
  const photos = new Set(window.varietyIndex.photographed);
  const hasPhoto = name => photos.has(slug(name));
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
  return {link,icon,hasPhoto,names:window.varietyIndex.names};
})();
