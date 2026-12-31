export default async function handler(req, res) {
  const host = 'https://' + 'api.gdeltproject.org';
  const path = '/api/v2/geo/geo';
  const q = encodeURIComponent('("wildlife trafficking" OR "illegal wildlife trade" OR poaching)');
  const targetUrl = `${host}${path}?query=${q}&mode=pointdata&format=geojson&timespan=7d`;

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WildlifeTradeMap/1.0)',
        'Accept': 'application/json'
      }
    });

    const text = await response.text();
    if (!response.ok) {
      return res.status(502).json({ error: `GDELT HTTP ${response.status}`, details: text.slice(0, 150) });
    }

    // Verify GDELT actually returned JSON and not a plain-text rate limit message
    const data = JSON.parse(text);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Proxy fetch failed', message: err.message });
  }
}
