(() => {
  const hero = document.querySelector('.editorial-hero');
  const photo = hero?.querySelector('.editorial-portrait');
  const image = photo?.querySelector('img');
  if (!image) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const words = [...hero.querySelectorAll('.editorial-name > span')];
  const originals = words.map(word => word.textContent);
  const replay = hero.querySelector('.hero-intro-replay');
  if (replay) replay.hidden = false;
  const intro = hero.querySelector('.editorial-intro');
  const footer = hero.querySelector('.editorial-footer');
  const note = hero.querySelector('.editorial-side-note');
  const nav = document.querySelector('.nav-wrap');
  const animations = [];
  const ease = 'cubic-bezier(.22,1,.36,1)';
  // Timeline units are seek positions only. No animation plays on a clock.
  const timelineLength = 5000;
  let track, controls, active = false, generation = 0;
  let startY = 0, distance = 1, progress = 0, frame = 0, resizeFrame = 0, lastTime = -1;
  let lastGeometry = '';
  function geometry() {
    const element = photo.querySelector('.editorial-photo-frame');
    return [hero.clientWidth,hero.clientHeight,element.offsetWidth,element.offsetHeight,photo.offsetTop,photo.offsetLeft].join(':');
  }
  if (nav && 'IntersectionObserver' in window) new IntersectionObserver(([entry]) => nav.classList.toggle('over-editorial', entry.isIntersecting), {rootMargin:'-80px 0px 0px 0px'}).observe(hero);

  function split(word) {
    const originalWidth = word.getBoundingClientRect().width;
    const style = getComputedStyle(word);
    const context = document.createElement('canvas').getContext('2d');
    if (!context) throw new Error('Canvas indisponível');
    context.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    const text = [...word.textContent], shown = text.map(letter => letter.toUpperCase());
    word.setAttribute('aria-hidden', 'true');
    const letters = text.map((letter, index) => {
      const span = document.createElement('span');
      span.className = 'hero-letter';
      span.textContent = letter;
      const pair = shown[index+1] ? context.measureText(shown[index]+shown[index+1]).width - context.measureText(shown[index]).width - context.measureText(shown[index+1]).width : 0;
      span.style.letterSpacing = '0px';
      span.style.marginRight = (pair + (parseFloat(style.letterSpacing) || 0)) + 'px';
      return span;
    });
    word.replaceChildren(...letters);
    const correction = (originalWidth - word.getBoundingClientRect().width) / letters.length;
    letters.forEach(letter => { letter.style.marginRight = (parseFloat(letter.style.marginRight) + correction) + 'px'; });
    return letters;
  }
  function seekable(element, keyframes, options) {
    const animation = element.animate(keyframes, {fill:'both', ...options});
    animation.pause();
    animation.currentTime = 0;
    animations.push(animation);
  }
  function clearTimeline() {
    animations.forEach(animation => animation.cancel());
    animations.length = 0;
    hero.classList.remove('is-intro');
    words.forEach((word,index) => { word.textContent = originals[index]; word.removeAttribute('aria-hidden'); });
    [intro,footer,note].forEach(element => { if (element) element.inert = false; });
  }
  function disable() {
    generation++;
    active = false;
    cancelAnimationFrame(frame);
    clearTimeline();
    controls?.remove();
    if (track) { track.before(hero); track.remove(); track = null; }
    hero.dataset.introPhase = reduced.matches ? 'reduced-motion' : 'static';
    delete hero.dataset.scrollProgress;
    if (replay) replay.textContent = 'Ativar animação ao rolar ↕';
  }
  function render() {
    frame = 0;
    if (!active) return;
    progress = Math.max(0, Math.min(1, (scrollY - startY) / distance));
    const time = progress * timelineLength;
    if (time === lastTime) return;
    lastTime = time;
    animations.forEach(animation => { animation.currentTime = time; });
    intro.inert = progress < .79;
    footer.inert = progress < .87;
    if (note) note.inert = progress < .87;
    controls.hidden = progress >= .92;
    hero.dataset.scrollProgress = progress.toFixed(3);
    hero.dataset.introPhase = progress >= 1 ? 'complete' : progress < .17 ? 'photo' : progress < .46 ? 'photo-zoom' : progress < .79 ? 'name' : 'details';
  }
  function requestRender() { if (active && !frame) frame = requestAnimationFrame(render); }
  function buildTimeline() {
    clearTimeline();
    lastTime = -1;
    distance = Math.round(Math.max(1000, innerHeight * (innerWidth < 781 ? 2.2 : 2.8)));
    track.style.height = (hero.offsetHeight + distance) + 'px';
    startY = track.getBoundingClientRect().top + scrollY;
    const bounds = hero.getBoundingClientRect();
    hero.classList.add('is-intro');
    hero.querySelector('h1').setAttribute('aria-label', originals.join(' '));
    // The wide photograph stays behind the content, as in the Sobre section.
    seekable(image, [
      {transform:'scale(1.055)'},
      {transform:'scale(1)'}
    ], {delay:0,duration:2300,easing:ease});
    words.forEach((word,row) => {
      const rect = word.getBoundingClientRect();
      const x = innerWidth < 781 ? 0 : bounds.width*.31-(rect.left-bounds.left)-rect.width/2;
      const y = innerWidth < 781 ? -24-row*8 : bounds.height*(.36+row*.17)-(rect.top-bounds.top);
      const centered = 'translate3d('+x+'px,'+y+'px,0) scale(1.04)';
      split(word).forEach((letter,index,letters) => {
        const dx = (index-(letters.length-1)/2)*(innerWidth<600?8:18);
        const dy = (index%2?1:-1)*(innerWidth<600?13:24);
        const scattered = 'translate3d('+dx+'px,'+dy+'px,24px) rotate('+((index%2?1:-1)*5)+'deg)';
        seekable(letter, [
          {transform:'translate3d(0,0,0) rotate(0deg)',offset:0},
          {transform:scattered,offset:.35},{transform:scattered,offset:.5},
          {transform:'translate3d(0,0,0) rotate(0deg)',offset:1}
        ], {delay:2450+row*90,duration:1350,easing:ease});
      });
      seekable(word, [
        {opacity:0,transform:'translate3d('+x+'px,'+(y+45)+'px,-180px) scale(.72)',offset:0},
        {opacity:1,transform:centered,offset:.28},{opacity:1,transform:centered,offset:.53},
        {opacity:1,transform:'translate3d(0,0,0) scale(1)',offset:1}
      ], {delay:1950+row*100,duration:1900,easing:ease});
    });
    [...intro.children].forEach((element,index) => seekable(element, [
      {opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'translateY(0)'}
    ], {delay:3900+index*90,duration:650,easing:ease}));
    [hero.querySelector('.editorial-topline'),footer,note].filter(Boolean).forEach((element,index) => seekable(element, [
      {opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}
    ], {delay:4100+index*60,duration:650,easing:ease}));
    render();
    lastGeometry = geometry();
  }
  async function enable(force = false, resetToStart = force) {
    if (active) { scrollTo({top:startY,behavior:reduced.matches?'instant':'smooth'}); return; }
    if (reduced.matches && !force) { disable(); return; }
    if (!Element.prototype.animate) { hero.dataset.introPhase='unsupported'; return; }
    const current = ++generation;
    try {
      if (!image.complete || !image.naturalWidth) await image.decode();
      if (current !== generation) return;
      track = document.createElement('div');
      track.className = 'hero-scroll-track';
      hero.before(track);
      track.append(hero);
      controls = document.createElement('div');
      controls.className = 'hero-scroll-controls';
      const hint = document.createElement('span');
      hint.textContent = 'Role para revelar ↓';
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'hero-scroll-skip';
      skip.textContent = 'Pular apresentação ↗';
      skip.addEventListener('click', () => {
        scrollTo({top:startY+distance,behavior:'instant'});
        render();
        hero.querySelector('.editorial-cta').focus({preventScroll:true});
      });
      controls.append(hint,skip);
      hero.append(controls);
      active = true;
      if (replay) replay.textContent='Voltar ao início ↻';
      buildTimeline();
      if (resetToStart) { scrollTo({top:startY,behavior:'instant'}); render(); }
    } catch { disable(); }
  }
  replay?.addEventListener('click', () => enable(true));
  addEventListener('scroll',requestRender,{passive:true});
  function rebuildAfterResize() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => { resizeFrame = requestAnimationFrame(() => {
      if (!active) return;
      const previous = progress;
      try {
        buildTimeline();
        scrollTo({top:startY+previous*distance,behavior:'instant'});
        render();
      } catch { disable(); }
    }); });
  }
  addEventListener('resize', rebuildAfterResize);
  // Re-measure after responsive CSS has settled, including browser viewport emulation.
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => { if (active && geometry() !== lastGeometry) rebuildAfterResize(); });
    observer.observe(hero);
    observer.observe(photo.querySelector('.editorial-photo-frame'));
  }
  reduced.addEventListener('change', () => { disable(); if (!reduced.matches) enable(); });
  // Anchors and keyboard navigation remain usable while the hero is pinned.
  document.querySelectorAll('a[href="#inicio"]').forEach(link => link.addEventListener('click',event => {
    if (!active) return;
    event.preventDefault();
    history.replaceState(null,'','#inicio');
    scrollTo({top:startY,behavior:reduced.matches?'instant':'smooth'});
  }));
  hero.addEventListener('focusin',event => {
    if (!active || controls.contains(event.target) || event.target === replay) return;
    if (progress < .96) { scrollTo({top:startY+distance,behavior:'instant'}); render(); }
  });
  document.addEventListener('keydown',event => {
    if (active && event.key === 'Escape' && progress < 1) {
      scrollTo({top:startY+distance,behavior:'instant'}); render();
      hero.querySelector('.editorial-cta').focus({preventScroll:true});
    }
  });
  // The requested scroll sequence is enabled on entry, without a play/activation step.
  if (!location.hash || location.hash === '#inicio') enable(true, false);
})();

