(() => {
  const projects = window.portfolioProjects;
  const slug = document.body.dataset.project;
  const project = window.pageProject || projects.find((item) => item.slug === slug);
  if (!project) {
    location.replace("../../index.html#projetos");
    return;
  }
  const $ = (id) => document.getElementById(id);
  const asset = (src) =>
    /^(blob:|data:|\/)/.test(src)
      ? src
      : new URL("../../" + src, location.href).href;
  document.title = `${project.name} — Claudio Barradas`;
  $("projectName").textContent = project.name;
  $("projectDescription").textContent = project.description;
  $("services").replaceChildren(
    ...project.services.map((service) => {
      const span = document.createElement("span");
      span.className = "service";
      span.textContent = service;
      return span;
    }),
  );
  $("points").replaceChildren(
    ...project.points.map((point) => {
      const li = document.createElement("li");
      li.textContent = point;
      return li;
    }),
  );
  if (!project.points.length) $("points").closest(".detail").hidden = true;
  const cover = $("cover");
  cover.dataset.theme = project.cover.theme;
  if (project.cover.image) {
    cover.dataset.image = "true";
    cover.removeAttribute("role");
    cover.removeAttribute("aria-label");
    const img = document.createElement("img");
    img.src = asset(project.cover.image);
    img.alt = `Capa de ${project.name}`;
    img.fetchPriority = "high";
    cover.replaceChildren(img);
  } else {
    $("coverMark").textContent = {
      centauro: "PDP.",
      onepercent: "VSL",
      filmmaker: "FILM",
      ads: "ADS",
      foto: "FOTO",
      graphic: "ID.",
    }[slug] || "CB.";
  }
  const next = projects.filter((item) => item.id !== project.id);
  $("nextProjects").replaceChildren(
    ...next.map((item) => {
      const a = document.createElement("a");
      a.href = `../${item.slug}/index.html`;
      const span = document.createElement("span");
      span.textContent = item.name;
      a.append(span, document.createTextNode("↗"));
      return a;
    }),
  );
  const filters = [...document.querySelectorAll("[data-filter]")];
  const gallery = $("mediaGrid");
  const dialog = $("lightbox");
  let images = [];
  let current = 0;
  let opener = null;
  function mediaCard(item) {
    const displayTitle = item.title || (item.type === "video" ? "Vídeo" : "Imagem");
    const article = document.createElement("article");
    article.className = "media-card";
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute(
      "aria-label",
      `${item.type === "video" ? "Reproduzir" : "Ampliar"}: ${displayTitle}`,
    );
    const thumb = document.createElement("span");
    thumb.className = "media-thumb";
    if (item.type === "image" || item.poster) {
      const img = document.createElement("img");
      img.src = asset(item.type === "video" ? item.poster : item.src);
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      thumb.append(img);
    }
    const kind = document.createElement("span");
    kind.className = "media-kind";
    kind.textContent = item.category;
    thumb.append(kind);
    if (item.type === "video") {
      const play = document.createElement("span");
      play.className = "play";
      play.textContent = "▶";
      play.setAttribute("aria-hidden", "true");
      thumb.append(play);
    }
    const title = document.createElement("h3");
    title.textContent = displayTitle;
    const description = document.createElement("p");
    description.textContent = item.description || "";
    button.append(thumb, title, description);
    article.append(button);
    button.addEventListener("click", () => {
      if (item.type === "image") {
        opener = button;
        current = images.indexOf(item);
        showImage();
        dialog.showModal();
      } else {
        const host = document.createElement("div");
        host.className = "video-host";
        const video = document.createElement("video");
        video.src = asset(item.src);
        if (item.poster) video.poster = asset(item.poster);
        video.controls = true;
        video.playsInline = true;
        video.preload = "none";
        video.setAttribute("aria-label", displayTitle);
        host.append(video);
        article.replaceChildren(host, title, description);
        video.play().catch(() => {});
      }
    });
    return article;
  }
  function render(key = "todos") {
    filters.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === key),
      ),
    );
    const visible = project.media.filter(
      (item) => key === "todos" || item.category === key,
    );
    images = visible.filter((item) => item.type === "image");
    if (!visible.length) {
      const p = document.createElement("p");
      p.className = "empty";
      p.textContent = project.media.length
        ? "Nenhum material nesta categoria."
        : "Galeria em preparação. As mídias reais deste trabalho serão adicionadas após seleção e autorização.";
      gallery.replaceChildren(p);
      return;
    }
    gallery.replaceChildren(...visible.map(mediaCard));
  }
  function showImage() {
    const item = images[current];
    $("lightboxImage").src = asset(item.src);
    $("lightboxImage").alt = item.alt || item.title || "Imagem do projeto";
    $("lightboxCaption").textContent =
      `${item.title || "Imagem"} · ${current + 1} de ${images.length}`;
    $("previousImage").disabled = images.length < 2;
    $("nextImage").disabled = images.length < 2;
  }
  function move(step) {
    current = (current + step + images.length) % images.length;
    showImage();
  }
  filters.forEach((button) =>
    button.addEventListener("click", () => render(button.dataset.filter)),
  );
  $("previousImage").addEventListener("click", () => move(-1));
  $("nextImage").addEventListener("click", () => move(1));
  $("closeLightbox").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  });
  dialog.addEventListener("close", () => {
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    $("lightboxImage").removeAttribute("src");
  });
  render();
})();
