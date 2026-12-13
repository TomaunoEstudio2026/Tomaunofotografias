/**
 * TOMAUNO · Vista previa (Open Graph) de cada ÁLBUM DE VENTA  ·  v3 (V276)
 *
 *  - Link de álbum:  https://tomaunofotografias.vercel.app/a/<ID>   → WhatsApp / Instagram muestran el NOMBRE y la
 *    descripción de ESE álbum (con la imagen general de Tomauno hasta que los álbumes tengan portada).
 *  - Las personas comunes pasan directo al álbum (la web abre "/?album=ID").
 *
 * Instalación: agregar este archivo en api/album.js, reemplazar vercel.json por el nuevo y volver a publicar.
 */
const APPS = 'https://script.google.com/macros/s/AKfycbznf-yPUwLZADidp01088eRXnJ4KRvV5wm_bb1cd72DObX9jcmpa7thI2VMhl1DQjZ9/exec';
const SITE = 'https://tomaunofotografias.vercel.app';
const FALLBACK_IMG = SITE + '/og-tomauno.jpg';
const BOTS = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|pinterest|skypeuripreview|googlebot|bingbot|embedly|vkshare|iframely|redditbot|applebot|viber|signal|mastodon|bluesky|imessage/i;

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

async function getPreview(id) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(APPS + '?action=albumPreviewV275&id=' + encodeURIComponent(id), { signal: ctl.signal, redirect: 'follow' });
    const j = await r.json();
    return j && j.success ? j : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const id = String(q.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 120);
  if (!id) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  const dest = '/?album=' + encodeURIComponent(id);
  const ua = String((req.headers && req.headers['user-agent']) || '');
  if (!BOTS.test(ua) && String(q.debug || '') !== '1') {
    res.statusCode = 302; res.setHeader('Location', dest); res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  const t0 = Date.now();
  const pv = await getPreview(id);
  let title, desc;
  if (!pv) { title = 'Tomauno Fotografías · Álbum'; desc = 'Mirá y elegí tus fotografías. ¡Tomauno Está con Vos!'; }
  else {
    title = '📷 ' + clip(pv.name || 'Álbum', 90);
    desc = clip(pv.protectedAlbum ? 'Álbum privado: entrá con tu clave para ver tus fotos. ¡Tomauno Está con Vos!' : (pv.description || 'Mirá y elegí tus fotografías. ¡Tomauno Está con Vos!'), 160);
  }
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || SITE.replace('https://', '');
  const base = /localhost|127\.0\.0\.1/.test(host) ? 'http://' + host : 'https://' + host;
  const shareUrl = base + '/a/' + encodeURIComponent(id);
  let img = FALLBACK_IMG, cover = '';
  if (pv && pv.fileId && !pv.protectedAlbum) {
    cover = 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(pv.fileId) + '=w1200-h630-c';
    try {
      const c2 = new AbortController(); const tt = setTimeout(() => c2.abort(), 4000);
      const hr = await fetch(cover, { method: 'GET', headers: { Range: 'bytes=0-1023' }, signal: c2.signal, redirect: 'follow' });
      clearTimeout(tt);
      if (hr.ok && /^image\//i.test(hr.headers.get('content-type') || '')) img = cover;
    } catch (e) { /* queda la imagen de la web */ }
  }
  if (String(q.debug || '') === '1') {
    res.statusCode = 200; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
    return res.end(JSON.stringify({ id, ms: Date.now() - t0, preview: pv, cover, imagenUsada: img, titulo: title }, null, 2));
  }
  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8">'
    + '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '">'
    + '<meta property="og:type" content="website"><meta property="og:locale" content="es_AR"><meta property="og:site_name" content="Tomauno Fotografías">'
    + '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:url" content="' + esc(shareUrl) + '">'
    + '<meta property="og:image" content="' + esc(img) + '"><meta property="og:image:secure_url" content="' + esc(img) + '">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '">'
    + '<meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(img) + '">'
    + '<link rel="canonical" href="' + esc(shareUrl) + '"><meta http-equiv="refresh" content="0;url=' + esc(dest) + '"></head>'
    + '<body style="background:#000;color:#fff;font-family:Arial"><p>Abriendo el álbum… <a style="color:#f33" href="' + esc(dest) + '">Entrar</a></p>'
    + '<script>location.replace(' + JSON.stringify(dest) + ')</script></body></html>';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return res.end(html);
};
