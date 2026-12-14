/**
 * TOMAUNO · Vista previa (Open Graph) del COMPOSITE de cada modelo (V287)
 *  Link: https://tomaunofotografias.vercel.app/m/<galeria>.<modelo>.<clave>
 *  WhatsApp / Instagram muestran su nombre y su primera foto; las personas pasan a la web ("/?modelo=...").
 *  Si la modelo sale de la plataforma, el link deja de funcionar.
 */
const APPS = 'https://script.google.com/macros/s/AKfycbznf-yPUwLZADidp01088eRXnJ4KRvV5wm_bb1cd72DObX9jcmpa7thI2VMhl1DQjZ9/exec';
const SITE = 'https://tomaunofotografias.vercel.app';
const FALLBACK_IMG = SITE + '/og-tomauno.jpg';
const BOTS = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|pinterest|skypeuripreview|googlebot|bingbot|embedly|vkshare|iframely|redditbot|applebot|viber|signal|mastodon|bluesky|imessage/i;

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

async function getModel(code) {
  const p = String(code).split('.');
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(APPS + '?action=sharedModelV287&galleryId=' + encodeURIComponent(p[0]) + '&pid=' + encodeURIComponent(p[1] || '') + '&key=' + encodeURIComponent(p[2] || ''), { signal: ctl.signal, redirect: 'follow' });
    const j = await r.json();
    return j && j.success ? j : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const id = String(q.id || '').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 200);
  if (!id) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  const dest = '/?modelo=' + encodeURIComponent(id);
  const ua = String((req.headers && req.headers['user-agent']) || '');
  if (!BOTS.test(ua) && String(q.debug || '') !== '1') {
    res.statusCode = 302; res.setHeader('Location', dest); res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  const m = await getModel(id);
  const title = m ? '📸 ' + clip(m.name, 60) + ' · Modelo' : 'Tomauno Models';
  const desc = m ? 'Mirá el composite de ' + clip(m.name, 60) + ' en Tomauno Models. ¡Está con Vos!' : 'Plataforma de modelos de Tomauno. ¡Está con Vos!';
  const img = m && m.files && m.files[0] ? 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(m.files[0]) + '=w1200-h630-c' : FALLBACK_IMG;
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || SITE.replace('https://', '');
  const base = /localhost|127\.0\.0\.1/.test(host) ? 'http://' + host : 'https://' + host;
  const shareUrl = base + '/m/' + encodeURIComponent(id);
  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8">'
    + '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '">'
    + '<meta property="og:type" content="website"><meta property="og:locale" content="es_AR"><meta property="og:site_name" content="Tomauno Models">'
    + '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:url" content="' + esc(shareUrl) + '">'
    + '<meta property="og:image" content="' + esc(img) + '"><meta property="og:image:secure_url" content="' + esc(img) + '">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '">'
    + '<meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(img) + '">'
    + '<meta http-equiv="refresh" content="0;url=' + esc(dest) + '"></head>'
    + '<body style="background:#000;color:#fff;font-family:Arial"><p>Abriendo composite… <a style="color:#f33" href="' + esc(dest) + '">Entrar</a></p>'
    + '<script>location.replace(' + JSON.stringify(dest) + ')</script></body></html>';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return res.end(html);
};
