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
  // The marker describes what the profile contains. It has no separate click target.
  function markVideo(label,name) {
    if (!d.videos[guideKey(name)]?.length) return;
    const marker = document.querySelector('.vidtip svg').cloneNode(true);
    marker.classList.add('videoMarker');
    marker.removeAttribute('aria-hidden');
    marker.setAttribute('role','img');
    marker.setAttribute('aria-label','Videos available');
    label.append(marker);
  }
  function link(name) {
    const a = document.createElement('a');
    a.href = 'variety/'+slug(name)+'/'+(location.protocol==='file:'?'index.html':'');
    a.className = 'cultivarLink';
    const label = document.createElement('strong');
    label.textContent = name;
    markVideo(label,name);
    a.append(icon(name),label);
    return a;
  }
  return {link,icon,markVideo,hasPhoto,names:window.varietyIndex.names};
})();
