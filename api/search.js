// In-site search: fetches Bing results server-side and returns parsed JSON,
// so the Safari simulator can render results natively. Search engines block
// direct embedding, and Google renders its results with JS only, so neither
// can be shown inside an iframe - Bing still serves parseable HTML.
function clean(text) {
  return (text || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseBing(html) {
  const results = [];
  const re = /<li[^>]*class="[^"]*b_algo[^"]*"[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = re.exec(html)) && results.length < 10) {
    const block = m[1];
    const a = block.match(/<h2[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!a) continue;
    const title = clean(a[2]);
    let href = a[1].replace(/&amp;/g, '&');
    if (href.startsWith('/')) href = 'https://www.bing.com' + href;
    const p = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const snippet = p ? clean(p[1]) : '';
    if (title && href.startsWith('http')) results.push({ title, url: href, snippet });
  }
  return results;
}

export default async function handler(req, res) {
  const q = req.query && req.query.q;
  if (!q || typeof q !== 'string' || !q.trim()) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ results: [], error: 'Missing q parameter' }));
    return;
  }
  try {
    const upstream = await fetch('https://www.bing.com/search?q=' + encodeURIComponent(q), {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const html = await upstream.text();
    const results = parseBing(html);
    res.statusCode = upstream.status >= 400 ? 502 : 200;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ results, error: results.length ? '' : 'No results parsed' }));
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ results: [], error: 'Search fetch failed' }));
  }
}
