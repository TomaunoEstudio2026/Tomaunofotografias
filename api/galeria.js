/**
 * TOMAUNO · Vista previa (Open Graph) de cada galería especial  ·  v3 (V276)
 *
 *  - Link de galería:  https://tomaunofotografias.vercel.app/g/<ID>   → WhatsApp / Instagram / Telegram muestran la
 *    PORTADA, el nombre y la descripción de ESA galería (también si es privada; nunca la de una galería "para modelos").
 *  - Si hay un casting abierto, el título y el texto lo anuncian.
 *  - La imagen general de Tomauno ("Reviví tus momentos…") queda SOLO para el link de la web sin galería
 *    y como último recurso cuando una galería no tiene ninguna foto todavía.
 *  - Las personas comunes pasan directo a la galería (redirección inmediata).
 *
 * Instalación: reemplazar api/galeria.js por este archivo y volver a publicar el proyecto en Vercel.
 */
const APPS = 'https://script.google.com/macros/s/AKfycbznf-yPUwLZADidp01088eRXnJ4KRvV5wm_bb1cd72DObX9jcmpa7thI2VMhl1DQjZ9/exec';
const SITE = 'https://tomaunofotografias.vercel.app';
const FALLBACK_IMG = SITE + '/og-tomauno.jpg';   // V276: imagen propia (ya no imgur, que WhatsApp bloquea)
const BOTS = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|pinterest|skypeuripreview|googlebot|bingbot|embedly|vkshare|iframely|redditbot|applebot|viber|signal|mastodon|bluesky|imessage/i;

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

async function getPreview(id) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(APPS + '?action=specialGalleryPreview&id=' + encodeURIComponent(id), { signal: ctl.signal, redirect: 'follow' });
    const j = await r.json();
    return j && j.success ? j : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

module.exports = async (req, res) => {
  const q = req.query || {};
  if (q.ping === '1') {                                   // la web de Tomauno pregunta si esta función está instalada
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(JSON.stringify({ ok: true, v: 3 }));
  }
  const id = String(q.id || q.especial || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
  if (!id) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }

  const foto = String(q.foto || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
  const dest = '/?especial=' + encodeURIComponent(id) + (foto ? '&foto=' + encodeURIComponent(foto) : '');

  /* Imagen: se descarga la portada y se entrega desde este mismo sitio (WhatsApp es exigente con las imágenes de Drive). */
  if (q.img === '1') {
    const pv = await getPreview(id);
    let url = FALLBACK_IMG;
    if (pv && pv.coverUrl && !pv.modelsMode) url = String(pv.coverUrl).replace(/sz=w\d+/, 'sz=w800');
    try {
      let r = await fetch(url, { redirect: 'follow' });
      if (!r.ok && url !== FALLBACK_IMG) r = await fetch(FALLBACK_IMG, { redirect: 'follow' });
      const buf = Buffer.from(await r.arrayBuffer());
      res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      return res.end(buf);
    } catch (e) { res.statusCode = 302; res.setHeader('Location', FALLBACK_IMG); return res.end(); }
  }

  const ua = String((req.headers && req.headers['user-agent']) || '');
  if (!BOTS.test(ua)) {                                   // persona común: directo a la galería, sin demoras
    res.statusCode = 302; res.setHeader('Location', dest); res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }

  const pv = await getPreview(id);
  let title, desc, hasCover = false;
  if (!pv) { title = 'Tomauno Fotografías'; desc = 'Reviví tus momentos. Tomauno Está con Vos.'; }
  else {
    const casting = Number(pv.castingActive || 0) > 0;
    title = (casting ? '🎬 Casting abierto · ' : '📸 ') + clip(pv.name, 90) + ' · Tomauno';
    const parts = [];
    if (casting) parts.push('🎬 ' + clip(pv.castingTitle, 80) + (pv.castingDate ? ' · ' + clip(pv.castingDate, 40) : '') + '. Postulate desde el link.');
    if (pv.isPrivate) parts.push('Galería privada: ingresá con la clave que te compartieron.');
    else if (pv.description) parts.push(clip(pv.description, 200));
    desc = parts.join(' ') || 'Mirá todas las fotos de la galería.';
    hasCover = !!pv.coverUrl && !pv.modelsMode;
  }

  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || SITE.replace('https://', '');
  const base = /localhost|127\.0\.0\.1/.test(host) ? 'http://' + host : 'https://' + host;
  const shareUrl = base + '/g/' + encodeURIComponent(id);
  const img = hasCover ? base + '/api/galeria?id=' + encodeURIComponent(id) + '&img=1' : FALLBACK_IMG;

  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8">'
    + '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '">'
    + '<meta property="og:type" content="website"><meta property="og:locale" content="es_AR"><meta property="og:site_name" content="Tomauno Fotografías">'
    + '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:url" content="' + esc(shareUrl) + '">'
    + '<meta property="og:image" content="' + esc(img) + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="1200"><meta property="og:image:secure_url" content="' + esc(img) + '">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '">'
    + '<meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(img) + '">'
    + '<link rel="canonical" href="' + esc(shareUrl) + '"><meta http-equiv="refresh" content="0;url=' + esc(dest) + '"></head>'
    + '<body style="background:#000;color:#fff;font-family:Arial"><p>Abriendo la galería… <a style="color:#f33" href="' + esc(dest) + '">Entrar</a></p>'
    + '<script>location.replace(' + JSON.stringify(dest) + ')</script></body></html>';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return res.end(html);
};
