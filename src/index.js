export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/pages") {
      if (!env.DB) {
        return Response.json({ error: "DB binding is missing" }, { status: 500 });
      }

      if (request.method === "GET") {
        const id = url.searchParams.get("id");
        if (!id) {
          return Response.json({ error: "Missing id" }, { status: 400 });
        }

        const row = await env.DB.prepare("SELECT * FROM pages WHERE id = ?")
          .bind(id)
          .first();

        if (!row) {
          return Response.json({ error: "Not found" }, { status: 404 });
        }

        return Response.json(row);
      }

      if (request.method === "POST") {
        const auth = request.headers.get("Authorization");
        if (!env.ADMIN_KEY || auth !== `Bearer ${env.ADMIN_KEY}`) {
          return new Response("Unauthorized", { status: 401 });
        }

        const body = await request.json();
        const { id, title, subtitle, content, image_url } = body || {};
        if (!id || !title) {
          return Response.json({ error: "Invalid data" }, { status: 400 });
        }

        await env.DB.prepare(`
          INSERT INTO pages (id, title, subtitle, content, image_url)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            subtitle = excluded.subtitle,
            content = excluded.content,
            image_url = excluded.image_url
        `)
          .bind(id, title, subtitle || "", content || "", image_url || "")
          .run();

        return Response.json({ success: true });
      }

      return new Response("Method not allowed", { status: 405 });
    }

    return new Response("Not found", { status: 404 });
  }
};
