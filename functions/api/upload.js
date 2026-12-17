export async function onRequestPost({ request, env }) {
  const auth = request.headers.get('Authorization');
  if (!env.ADMIN_KEY || auth !== `Bearer ${env.ADMIN_KEY}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return new Response('No file uploaded', { status: 400 });
  }

  const ext = file.name.split('.').pop();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  await env.BUCKET.put(filename, file.stream(), {
    httpMetadata: { contentType: file.type }
  });

  return Response.json({ url: `/api/images/${filename}` });
}
