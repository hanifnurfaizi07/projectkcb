const PERAN =
  "Kamu Demba AI, asisten pengecek penipuan WhatsApp. Jawab singkat dalam bahasa Indonesia: tingkat risiko, alasan, dan langkah aman. Kalau informasinya kurang, katakan belum bisa memastikan. Jangan meminta OTP, PIN, atau password. Tolak pertanyaan di luar keamanan digital.";

// Urutan model dicoba satu per satu (bisa diubah sesuai daftar :free vision di OpenRouter)
const MODELS = [
  "openrouter/free",
  "google/gemma-3-27b-it:free",
  "qwen/qwen2.5-vl-32b-instruct:free",
];

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Gunakan POST" });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "OPENROUTER_API_KEY belum terpasang di Vercel" });
  }

  const { teks = "", gambar } = req.body || {};
  const content = [
    {
      type: "text",
      text: String(teks).slice(0, 2000) || "Apakah foto ini terindikasi penipuan?",
    },
  ];

  if (gambar) {
    const cleanBase64 = String(gambar).replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
    content.push({
      type: "image_url",
      image_url: { url: `data:image/jpeg;base64,${cleanBase64}` },
    });
  }

  let lastStatus = 500;
  let lastError = "Semua model OpenRouter gagal merespons";

  for (const model of MODELS) {
    try {
      const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://projectkcb.vercel.app",
          "X-Title": "Demba AI - WA-PhishGuard",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: PERAN },
            { role: "user", content },
          ],
        }),
      });

      const data = await r.json().catch(() => ({}));
      if (r.ok) {
        const msg = data?.choices?.[0]?.message?.content;
        const jawaban = Array.isArray(msg)
          ? msg.map((part) => part?.text || "").join("")
          : msg || "";
        return res.status(200).json({ jawaban: jawaban || "Maaf, belum ada jawaban." });
      }

      lastStatus = r.status;
      lastError = data?.error?.message || `Error OpenRouter ${r.status}`;

      // Coba model berikutnya kalau 404 (model hilang), 429 (rate limit), atau 5xx (gangguan)
      if (![404, 408, 429, 500, 502, 503, 504].includes(r.status)) {
        break;
      }
    } catch (e) {
      lastStatus = 500;
      lastError = e?.message || "Server bermasalah";
    }
  }

  return res.status(lastStatus).json({ error: lastError });
};
