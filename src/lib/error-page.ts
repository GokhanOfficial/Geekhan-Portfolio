export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <title>Sayfa yüklenemedi — geekhan</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      :root { color-scheme: light dark; --bg: #f8f6ef; --fg: #26251f; --muted: #625f56; --accent: #c34221; --rule: #27221935; }
      @media (prefers-color-scheme: dark) {
        :root { --bg: #1c1c1a; --fg: #f6efde; --muted: #c2bcae; --accent: #ff8862; --rule: #f3e8ce40; }
      }
      body { font: 500 16px/1.6 system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 30rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font: 400 clamp(2rem, 6vw, 3rem)/1.1 Georgia, serif; letter-spacing: -0.02em; margin: 0 0 0.75rem; }
      p { color: var(--muted); margin: 0 0 1.75rem; }
      .actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.75rem 1.4rem; border-radius: 999px; font: 600 14px/1 system-ui, sans-serif; cursor: pointer; text-decoration: none; border: 1px solid var(--rule); transition: opacity 0.2s; }
      .primary { background: var(--fg); color: var(--bg); border-color: transparent; }
      .secondary { background: transparent; color: var(--fg); }
      a:hover, button:hover { opacity: 0.85; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Sayfa yüklenemedi.</h1>
      <p>Sunucu tarafında geçici bir sorun oluştu. Sayfayı yenileyebilir ya da ana sayfaya dönebilirsin.</p>
      <div class="actions">
        <button type="button" class="primary" onclick="location.reload()">Tekrar dene</button>
        <a class="secondary" href="/">Ana sayfa</a>
      </div>
    </div>
  </body>
</html>`;
}
