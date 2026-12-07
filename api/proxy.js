// Serverless proxy so the Safari simulator can load sites that normally
// refuse to be framed (X-Frame-Options / CSP frame-ancestors).
// The page is fetched server-side and served from this domain, and a
// <base> tag points its relative assets back at the real origin.
export default async function handler(req, res) {
  const target = req.query && req.query.url;
  if (!target || typeof target !== 'string') {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Missing ?url= parameter');
    return;
  }
  let u;
  try {
    u = new URL(target);
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Invalid URL');
    return;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Only http(s) URLs are allowed');
    return;
  }
  try {
    const upstream = await fetch(u.toString(), {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const ct = upstream.headers.get('content-type') || '';
    res.statusCode = upstream.status;
    res.setHeader('Content-Type', ct || 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    if (ct.includes('text/html')) {
      let body = await upstream.text();
      const finalOrigin = new URL(upstream.url).origin;
      body = body.replace(/<base[^>]*>/i, '');
      const baseTag = `<base href="${finalOrigin}/">`;
      const html = /<head/i.test(body)
        ? body.replace(/<head/i, `<head>${baseTag}`)
        : `<head>${baseTag}</head>${body}`;
      res.end(html);
    } else if (ct.includes('text/') || ct.includes('json') || ct.includes('javascript') || ct.includes('css') || ct === '') {
      res.end(await upstream.text());
    } else {
      res.end(Buffer.from(await upstream.arrayBuffer()));
    }
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Proxy fetch failed: ' + (err && err.message ? err.message : 'unknown error'));
  }
}
