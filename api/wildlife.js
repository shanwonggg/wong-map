export default async function handler(req, res) {
  const query = encodeURIComponent('("wildlife trafficking" OR "illegal wildlife trade" OR poaching)');
  const gdeltUrl = `https://gdeltproject.org{query}&mode=pointdata&format=geojson&timespan=7d`;

  try {
    const response = await fetch(gdeltUrl);
    if (!response.ok) throw new Error(`GDELT returned ${response.status}`);
    const data = await response.json();

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate');
    res.status(200).json(data);
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
}
