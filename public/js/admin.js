const pageSelect = document.getElementById('pageSelect');
const adminKeyInput = document.getElementById('adminKey');
const titleInput = document.getElementById('title');
const subtitleInput = document.getElementById('subtitle');
const contentInput = document.getElementById('content');
const imageFileInput = document.getElementById('imageFile');
const imageUrlInput = document.getElementById('imageUrl');
const currentImageText = document.getElementById('currentImageText');
const statusMsg = document.getElementById('statusMsg');

function fileToCompressedDataUrl(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadPageData() {
  const id = pageSelect.value;
  statusMsg.textContent = 'Загрузка...';
  const res = await fetch(`/api/pages?id=${encodeURIComponent(id)}`);
  const data = await res.json();

  titleInput.value = data.title || '';
  subtitleInput.value = data.subtitle || '';
  contentInput.value = data.content || '';
  imageUrlInput.value = data.image_url || '';
  currentImageText.textContent = data.image_url ? 'Фото загружено в базу' : 'Фото не загружено';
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
    try {
      finalImageUrl = await fileToCompressedDataUrl(imageFileInput.files[0]);
    } catch (err) {
      statusMsg.textContent = '❌ Не удалось обработать изображение';
      console.error(err);
      return;
    }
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
