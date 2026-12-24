export default async function handler(req, res) {
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: req.body.message }] }]
      })
    }
  );
  const data = await r.json();
  res.status(r.status).json({
    reply: data.candidates?.[0]?.content?.parts?.[0]?.text,
    error: data.error?.message
  });
}
