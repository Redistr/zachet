const pageSelect = document.getElementById('pageSelect');
const adminKeyInput = document.getElementById('adminKey');
const titleInput = document.getElementById('title');
const subtitleInput = document.getElementById('subtitle');
const contentInput = document.getElementById('content');
const imageFileInput = document.getElementById('imageFile');
const imageUrlInput = document.getElementById('imageUrl');
const currentImageText = document.getElementById('currentImageText');
const statusMsg = document.getElementById('statusMsg');

async function loadPageData() {
  const id = pageSelect.value;
  statusMsg.textContent = 'Загрузка...';
  const res = await fetch(`/api/pages?id=${encodeURIComponent(id)}`);
  const data = await res.json();

  titleInput.value = data.title || '';
  subtitleInput.value = data.subtitle || '';
  contentInput.value = data.content || '';
  imageUrlInput.value = data.image_url || '';
  currentImageText.textContent = data.image_url ? `Текущее фото: ${data.image_url}` : 'Фото не загружено';
  statusMsg.textContent = '';
}

pageSelect.addEventListener('change', loadPageData);
document.addEventListener('DOMContentLoaded', loadPageData);

document.getElementById('editForm').addEventListener('submit', async e => {
  e.preventDefault();
  const key = adminKeyInput.value.trim();
  if (!key) {
    alert('Введите пароль администратора!');
    return;
  }

  statusMsg.textContent = 'Сохранение...';
  let finalImageUrl = imageUrlInput.value;

  if (imageFileInput.files.length > 0) {
    const formData = new FormData();
    formData.append('file', imageFileInput.files[0]);

    const uploadRes = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}` },
      body: formData
    });

    if (!uploadRes.ok) {
      statusMsg.textContent = 'Ошибка загрузки фото (проверьте пароль)';
      return;
    }
    const uploadData = await uploadRes.json();
    finalImageUrl = uploadData.url;
  }

  const saveRes = await fetch('/api/pages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    },
    body: JSON.stringify({
      id: pageSelect.value,
      title: titleInput.value,
      subtitle: subtitleInput.value,
      content: contentInput.value,
      image_url: finalImageUrl
    })
  });

  if (saveRes.ok) {
    statusMsg.textContent = '✅ Сохранено!';
    imageFileInput.value = '';
    loadPageData();
  } else {
    statusMsg.textContent = '❌ Ошибка сохранения (проверьте пароль)';
  }
});
