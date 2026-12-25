export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }

  const message = String(body?.message || "").trim();
  const image = body?.image ? String(body.image) : "";
  const mimeType = String(body?.mimeType || "image/jpeg");

  if (!message && !image) {
    return res.status(400).json({ error: "संदेश खाली है" });
  }

  const parts = [];
  if (message) {
    parts.push({ text: message });
  } else {
    parts.push({ text: "Is photo ko dekhkar saaf Hindi mein samjhaiye." });
  }

  if (image) {
    const cleanBase64 = image.replace(/^data:[^;]+;base64,/, "");
    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: cleanBase64
      }
    });
  }

  const payload = { contents: [{ parts }] };
  if (body?.fast === true) {
    payload.generationConfig = { maxOutputTokens: 320, temperature: 0.7 };
  } else if (body?.fast === false) {
    payload.generationConfig = { maxOutputTokens: 1024, temperature: 0.7 };
  }

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GeminiAPIKey
        },
        body: JSON.stringify(payload)
      }
    );
    const data = await r.json();
    res.status(r.status).json({
      reply: data.candidates?.[0]?.content?.parts?.[0]?.text,
      error: data.error?.message
    });
  } catch (err) {
    res.status(502).json({ error: err?.message || "AI सेवा से संपर्क नहीं हो पाया" });
  }
}

