/**
 * TOMAUNO · Vista previa (Open Graph) del COMPOSITE de cada modelo (V289)
 *  Link: https://tomaunofotografias.vercel.app/m/<galeria>.<modelo>.<clave>
 *  WhatsApp / Instagram muestran su nombre y su primera foto; muestra el composite en una página propia.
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
  const m = await getModel(id);
  const comp = m && m.comp ? String(m.comp) : '';
  const name = m ? clip(m.name, 60) : '';
  const title = comp ? '📄 Composite · ' + name : 'Tomauno Models';
  const desc = comp ? 'Composite de ' + name + ' en Tomauno Models. ¡Está con Vos!' : 'Plataforma de modelos de Tomauno. ¡Está con Vos!';
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || SITE.replace('https://', '');
  const base = /localhost|127\.0\.0\.1/.test(host) ? 'http://' + host : 'https://' + host;
  const shareUrl = base + '/m/' + encodeURIComponent(id);
  const imgSm = comp ? 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(comp) + '=w1200' : FALLBACK_IMG;
  const imgBig = comp ? 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(comp) + '=w2400' : '';
  const dl = comp ? 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(comp) : '';
  const wa = 'https://wa.me/5493764354522?text=' + encodeURIComponent('Hola Tomauno! Vi el composite de ' + (name || 'una modelo') + ' y quiero saber más sobre las sesiones para modelos.');
  const css = 'html,body{margin:0;background:#050505;color:#fff;font-family:Montserrat,Arial,sans-serif}'
    + '.top{padding:12px 16px;font-weight:900;letter-spacing:.04em;font-size:15px;text-align:center}.top b{color:#e50914}'
    + '.box{display:flex;justify-content:center;padding:0 10px;overflow:auto}.box img{max-width:100%;max-height:calc(100vh - 150px);object-fit:contain;border-radius:10px;cursor:zoom-in;box-shadow:0 10px 40px rgba(0,0,0,.7)}'
    + '.box.z{display:block}.box.z img{max-width:none;max-height:none;width:210vw;cursor:zoom-out}'
    + '.bt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:14px 10px 22px}.bt a{color:#fff;text-decoration:none;border:1px solid #333;background:#111;border-radius:10px;padding:10px 14px;font-weight:800;font-size:12px}.bt a.r{background:#e50914;border-color:#e50914}.msg{text-align:center;padding:60px 20px;color:#bbb}';
  const body = comp
    ? '<div class="top">TOMA<b>UNO</b> MODELS</div><div class="box" id="bx"><img id="im" src="' + esc(imgBig) + '" alt="' + esc(title) + '" title="Tocá para agrandar"></div>'
      + '<div class="bt"><a class="r" href="' + esc(dl) + '">⬇ DESCARGAR</a><a href="https://www.instagram.com/tomaunomodels" target="_blank" rel="noopener">📷 @tomaunomodels</a><a href="' + esc(wa) + '" target="_blank" rel="noopener">💼 RESERVÁ TU SESIÓN</a></div>'
      + '<script>document.getElementById("im").onclick=function(){document.getElementById("bx").classList.toggle("z")}</script>'
    : '<div class="top">TOMA<b>UNO</b> MODELS</div><div class="msg">Este composite ya no está disponible.</div><div class="bt"><a class="r" href="https://www.instagram.com/tomaunomodels">📷 @tomaunomodels</a></div>';
  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '">'
    + '<meta property="og:type" content="website"><meta property="og:locale" content="es_AR"><meta property="og:site_name" content="Tomauno Models">'
    + '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:url" content="' + esc(shareUrl) + '"><meta property="og:image" content="' + esc(imgSm) + '"><meta property="og:image:secure_url" content="' + esc(imgSm) + '">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(imgSm) + '">'
    + '<style>' + css + '</style></head><body>' + body + '</body></html>';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
  return res.end(html);
};
