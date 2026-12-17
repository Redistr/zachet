export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return new Response('Missing id', { status: 400 });

  const row = await env.DB.prepare('SELECT * FROM pages WHERE id = ?').bind(id).first();
  if (!row) return new Response('Not found', { status: 404 });

  return Response.json(row);
}

export async function onRequestPost({ request, env }) {
  const auth = request.headers.get('Authorization');
  if (!env.ADMIN_KEY || auth !== `Bearer ${env.ADMIN_KEY}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { id, title, subtitle, content, image_url } = await request.json();
  if (!id || !title) return new Response('Invalid data', { status: 400 });

  await env.DB.prepare(`
    INSERT INTO pages (id, title, subtitle, content, image_url)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      subtitle = excluded.subtitle,
      content = excluded.content,
      image_url = excluded.image_url
  `).bind(id, title, subtitle || '', content || '', image_url || '').run();

  return Response.json({ success: true });
}
