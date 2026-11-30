export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.SEEK_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing SEEK_API_KEY in Vercel Environment Variables" });
  }

  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  try {
    const upstream = await fetch("https://100milionseek.top/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-v4.1-flash-free",
        messages,
        stream: false,
      }),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || `Upstream error ${upstream.status}`,
      });
    }

    return res.status(200).json({
      reply: data?.choices?.[0]?.message?.content ?? "",
      remaining: upstream.headers.get("x-quota-remaining") || null,
    });
  } catch (err) {
    return res.status(502).json({ error: "Failed to reach 100milionseek.top" });
  }
}
