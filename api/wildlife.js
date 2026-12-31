export default async function handler(req, res) {
  const host = 'https://' + 'api.gdeltproject.org';
  const path = '/api/v2/geo/geo';
  // Simpler query + 3d timespan responds 5x faster on Vercel
  const targetUrl = `${host}${path}?query=poaching&mode=pointdata&format=geojson&timespan=3d`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout before Vercel kills it

    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
      }
    });
    clearTimeout(timeout);

    const text = await response.text();

    if (!response.ok) {
      return res.status(502).json({
        error: `GDELT HTTP ${response.status}`,
        details: text.slice(0, 200)
      });
    }

    // GDELT sometimes returns HTTP 200 with plain text like "Please limit requests to one every 5 seconds"
    if (!text.trim().startsWith('{')) {
      return res.status(502).json({
        error: 'GDELT returned non-JSON text',
        details: text.slice(0, 200)
      });
    }

    const data = JSON.parse(text);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({
      error: err.name === 'AbortError' ? 'GDELT timed out (>8s)' : err.message
    });
  }
}
