document.addEventListener('DOMContentLoaded', async () => {
  const pageId = document.body.dataset.pageId;
  if (!pageId) return;

  document.querySelectorAll('nav a').forEach(a => {
    if (a.getAttribute('href') === `/${pageId}.html` || (pageId === 'index' && a.getAttribute('href') === '/index.html')) {
      a.classList.add('active');
    }
  });

  try {
    const res = await fetch(`/api/pages?id=${encodeURIComponent(pageId)}`);
    if (!res.ok) throw new Error('Ошибка загрузки');
    const data = await res.json();

    document.title = data.title || 'Визитка';
    document.getElementById('page-title').textContent = data.title || '';
    document.getElementById('page-subtitle').textContent = data.subtitle || '';
    document.getElementById('page-content').textContent = data.content || '';

    const img = document.getElementById('page-image');
    if (data.image_url) {
      img.src = data.image_url;
      img.style.display = 'block';
    }
  } catch (err) {
    document.getElementById('page-title').textContent = 'Ошибка загрузки данных';
    console.error(err);
  }
});
