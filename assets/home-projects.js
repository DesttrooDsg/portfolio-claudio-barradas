(() => {
  const artwork = {
    centauro:
      '<div class="grid-lines"></div><div class="cover-box"></div><span class="cover-mark">PDP.</span><span class="cover-caption">e-commerce<br>design system</span>',
    onepercent:
      '<span class="cover-big">VSL</span><div class="cover-bar"></div><span class="cover-sub">Edição · Narrativa · Vídeos de vendas</span>',
    filmmaker:
      '<div class="film-light"></div><div class="film-rect"></div><span class="film-play">↗</span><span class="film-bottom">Motion / Film / Narrative</span>',
    ads: '<span class="ads-main">ADS<br>↗</span><span class="ads-caption">Criativos<br>para mídia paga</span>',
    foto: '<div class="photo-glow"></div><div class="photo-frame"></div><span class="photo-caption">Imagem que comunica.</span>',
    graphic:
      '<div class="graphic-square"></div><div class="graphic-round"></div><span class="graphic-main">ID.</span>',
  };
  const container = document.getElementById("cards");
  let displayProjects = window.portfolioProjects;
  let previewing = false;
  function render() { container.replaceChildren(
    ...displayProjects.filter((project) => project.visible !== false).map((project) => {
      const article = document.createElement("article");
      article.className = "project";
      article.dataset.category = project.category.join(" ");
      const link = document.createElement("a");
      link.className = "project-trigger";
      link.href = project.href || `projetos/${project.slug}/index.html`;
      link.target = "_blank";
      link.rel = "noopener";
      link.dataset.project = project.id;
      const media = document.createElement("div");
      const theme = artwork[project.cover.theme]
        ? project.cover.theme === "foto" ? "photo" : project.cover.theme
        : "generic";
      media.className = `project-media cover-${theme}`;
      media.setAttribute("aria-hidden", "true");
      if (project.coverAsset || project.cover.image) {
        const img = document.createElement("img");
        img.src = project.coverAsset ? `/media/${project.coverAsset}` : project.cover.image;
        img.alt = "";
        img.loading = "lazy";
        media.append(img);
      } else {
        media.innerHTML = `<span class="cover-note">Capa conceitual</span>${artwork[project.cover.theme] || '<span class="generic-mark">CB.</span>'}`;
      }
      const meta = document.createElement("div");
      meta.className = "project-meta";
      const heading = document.createElement("h3");
      heading.textContent = project.name;
      const arrow = document.createElement("span");
      arrow.className = "arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      meta.append(heading, arrow);
      const type = document.createElement("p");
      type.className = "project-type";
      type.textContent = project.services.join(" · ");
      link.append(media, meta, type);
      if (project.showDescription) {
        const summary = document.createElement('p');
        summary.className = 'project-description';
        summary.textContent = project.description;
        link.append(summary);
      }
      article.append(link);
      return article;
    }),
  ); document.dispatchEvent(new Event('projects:updated')); }
  render();
  if (location.protocol !== 'file:' && !document.documentElement.hasAttribute('data-static-export')) fetch('/api/public/cards').then(response => response.ok ? response.json() : null).then(cards => { if (Array.isArray(cards) && !previewing) { displayProjects = cards; render(); } }).catch(() => {});
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent || !Array.isArray(event.data?.previewCards)) return;
    previewing = true; displayProjects = event.data.previewCards; render();
  });
})();
