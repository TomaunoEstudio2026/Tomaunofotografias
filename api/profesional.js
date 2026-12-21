/**
 * TOMAUNO · Vista previa (Open Graph) de la ficha de un profesional (V325)
 *  Link: https://tomaunofotografias.vercel.app/p/<id>
 *  Las apps (WhatsApp, Instagram) muestran nombre, rubro y foto. Las personas pasan directo a la ficha.
 *  Solo muestra datos de profesionales: nunca modelos ni galerías.
 */
const APPS = 'https://script.google.com/macros/s/AKfycbznf-yPUwLZADidp01088eRXnJ4KRvV5wm_bb1cd72DObX9jcmpa7thI2VMhl1DQjZ9/exec';
const SITE = 'https://tomaunofotografias.vercel.app';
const FALLBACK_IMG = SITE + '/og-tomauno.jpg';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

async function getPro(id) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(APPS + '?action=prosV324', { signal: ctl.signal });
    const j = await r.json();
    return ((j && j.list) || []).filter((x) => String(x.id) === id)[0] || null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const id = String(q.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60);
  if (!id) { res.statusCode = 302; res.setHeader('Location', '/?profesionales=1'); return res.end(); }
  const p = await getPro(id);
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || SITE.replace('https://', '');
  const base = /localhost|127\.0\.0\.1/.test(host) ? 'http://' + host : 'https://' + host;
  const go = base + '/?profesional=' + encodeURIComponent(id);
  const title = p ? clip(p.name, 50) + ' · ' + clip(p.role, 30) : 'Profesionales · Tomauno';
  const desc = p ? clip((p.what || p.bio || 'Profesional de la comunidad Tomauno') + (p.zone ? ' · ' + p.zone : ''), 150) + ' ¡Está con Vos!' : 'Profesionales de la comunidad Tomauno. ¡Está con Vos!';
  const img = p && p.fid ? 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(p.fid) + '=w1200' : FALLBACK_IMG;
  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '">'
    + '<meta property="og:type" content="website"><meta property="og:locale" content="es_AR"><meta property="og:site_name" content="Tomauno">'
    + '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:url" content="' + esc(base + '/p/' + id) + '"><meta property="og:image" content="' + esc(img) + '"><meta property="og:image:secure_url" content="' + esc(img) + '">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(img) + '">'
    + '<meta http-equiv="refresh" content="0;url=' + esc(go) + '"></head><body style="background:#050505;color:#fff;font-family:Arial"><p style="text-align:center;margin-top:30vh">Abriendo… <a style="color:#e50914" href="' + esc(go) + '">tocá acá si no abre</a></p>'
    + '<script>location.replace(' + JSON.stringify(go) + ')</script></body></html>';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
  return res.end(html);
};
