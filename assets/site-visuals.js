(() => {
  const targets = { hero: '.hero-visual', work: '.work', about: '#sobre', contact: '#contato' };
  const style = document.createElement('style');
  style.textContent = '.managed-visual-target{position:relative;isolation:isolate;overflow:hidden}.managed-visual-target>.managed-visual-layer{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}.managed-visual-target>.managed-visual-layer img{width:100%;height:100%;object-fit:cover;display:block}.managed-visual-target>.managed-visual-layer::after{content:"";position:absolute;inset:0;background:var(--visual-scrim,#f6f3ed);opacity:var(--visual-overlay,0)}.work>.managed-visual-layer::after{background:var(--visual-scrim,#f6f3ed)}.hero-visual>.managed-visual-layer{z-index:0}.hero-visual>.managed-visual-layer~*{z-index:1}';
  document.head.append(style);
  let previewing = false;
  function apply(items) {
    for (const item of items) {
      const target = document.querySelector(targets[item.id]);
      if (!target) continue;
      target.querySelector(':scope > .managed-visual-layer')?.remove();
      if (!item.assetId) continue;
      target.classList.add('managed-visual-target');
      const layer = document.createElement('div');
      layer.className = 'managed-visual-layer';
      layer.style.setProperty('--visual-overlay', item.overlay);
      const img = document.createElement('img');
      img.src = `/media/${item.assetId}`;
      img.alt = '';
      img.loading = item.id === 'hero' ? 'eager' : 'lazy';
      img.style.objectPosition = `${item.positionX}% ${item.positionY}%`;
      img.style.transform = `scale(${item.zoom})`;
      layer.append(img);
      target.prepend(layer);
    }
  }
  if (location.protocol !== 'file:' && !document.documentElement.hasAttribute('data-static-export')) fetch('/api/public/visuals').then(r => r.ok ? r.json() : []).then(items => { if (!previewing) apply(items); }).catch(() => {});
  addEventListener('message', event => {
    if (event.origin === location.origin && event.source === parent && Array.isArray(event.data?.previewVisuals)) { previewing = true; apply(event.data.previewVisuals); }
  });
})();
