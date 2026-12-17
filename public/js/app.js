document.addEventListener("DOMContentLoaded", async () => {
  const pageId = document.body.dataset.page || "index";
  const titleEl = document.getElementById("pageTitle");
  const subtitleEl = document.getElementById("pageSubtitle");
  const contentEl = document.getElementById("pageContent");
  const imageEl = document.getElementById("pageImage");

  try {
    const res = await fetch(`/api/pages?id=${encodeURIComponent(pageId)}`);
    if (!res.ok) throw new Error("Ошибка загрузки");
    const data = await res.json();

    if (titleEl && data.title) titleEl.textContent = data.title;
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
