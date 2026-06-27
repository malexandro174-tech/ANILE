document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("scene-ready");

  const navLinks = document.querySelectorAll(".main-nav a");
  const sections = [...document.querySelectorAll("main section[id]")];
  const contentLists = {
    portfolio: "content/portfolio.json",
    voice: "content/voice.json",
    backstage: "content/backstage.json",
    achievements: "content/achievements.json",
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("menu-open");
    });
  });

  const setActiveLink = () => {
    const current = sections
      .filter((section) => section.getBoundingClientRect().top <= 140)
      .at(-1);

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", current && link.hash === `#${current.id}`);
    });
  };

  setActiveLink();
  window.addEventListener("scroll", setActiveLink, { passive: true });

  const createCard = (item) => {
    const article = document.createElement("article");
    article.className = "content-card";

    const meta = document.createElement("div");
    meta.className = "content-card__meta";
    meta.innerHTML = `<span>${item.type || "media"}</span><span>${item.category || "personal"}</span><span>${item.date || ""}</span>`;

    const title = document.createElement("h3");
    title.textContent = item.title || "Материал";

    const description = document.createElement("p");
    description.textContent = item.description || "Описание материала появится позже.";

    const media = document.createElement("span");
    media.className = "content-card__media";
    media.textContent = item.media ? "Материал подключён" : "Материал готовится";

    article.append(meta, title, description, media);
    return article;
  };

  const showMessage = (container) => {
    container.innerHTML = '<div class="content-message">Материалы скоро появятся</div>';
  };

  Object.entries(contentLists).forEach(async ([section, url]) => {
    const container = document.querySelector(`[data-content-list="${section}"]`);
    if (!container) return;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Cannot load ${url}`);

      const items = await response.json();
      const activeItems = items.filter((item) => item.is_active !== false);
      if (!activeItems.length) {
        showMessage(container);
        return;
      }

      container.replaceChildren(...activeItems.map(createCard));
    } catch (error) {
      showMessage(container);
    }
  });
});
