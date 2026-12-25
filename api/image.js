export default async function handler(req, res) {
  const { CF_ACCOUNT_ID, CF_API_TOKEN } = process.env;
  if (!CF_ACCOUNT_ID || !CF_API_TOKEN) return res.status(500).json({ error: 'Cloudflare की चाबी Vercel में नहीं मिली' });
  const prompt = String(req.body?.prompt || '').slice(0, 2000);
  if (!prompt) return res.status(400).json({ error: 'विवरण खाली है' });
  const r = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${CF_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    }
  );
  const data = await r.json();
  if (!data.result?.image) return res.status(502).json({ error: data.errors?.[0]?.message || 'फ़ोटो नहीं बनी' });
  res.status(200).json({ image: data.result.image });
}
