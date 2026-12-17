document.addEventListener("DOMContentLoaded", async () => {
  const pageId = document.body.dataset.pageId || document.body.dataset.page || "index";
  const titleEl = document.getElementById("page-title") || document.getElementById("pageTitle");
  const subtitleEl = document.getElementById("page-subtitle") || document.getElementById("pageSubtitle");
  const contentEl = document.getElementById("page-content") || document.getElementById("pageContent");
  const imageEl = document.getElementById("page-image") || document.getElementById("pageImage");

  try {
    const res = await fetch(`/api/pages?id=${encodeURIComponent(pageId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (titleEl) titleEl.textContent = data.title || "";
    if (subtitleEl) subtitleEl.textContent = data.subtitle || "";
    if (contentEl) contentEl.textContent = data.content || "";

    if (imageEl) {
      if (data.image_url) {
        imageEl.src = data.image_url;
        imageEl.style.display = "block";
      } else {
        imageEl.removeAttribute("src");
        imageEl.style.display = "none";
      }
    }
  } catch (err) {
    console.error(err);
    if (titleEl) titleEl.textContent = "Ошибка загрузки данных";
  }
});
