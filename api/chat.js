const PERAN = "Kamu Demba AI, asisten pengecek penipuan WhatsApp. Jawab singkat dalam bahasa Indonesia: tingkat risiko, alasan, dan langkah aman. Kalau informasinya kurang, katakan belum bisa memastikan. Jangan meminta OTP, PIN, atau password. Tolak pertanyaan di luar keamanan digital.";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Gunakan POST" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY belum terpasang di Vercel" });
  }

  const { teks = "", gambar } = req.body || {};
  const parts = [{ text: String(teks).slice(0, 2000) || "Apakah foto ini terindikasi penipuan?" }];
  if (gambar) {
    parts.push({ inline_data: { mime_type: "image/jpeg", data: gambar } });
  }

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: PERAN }] },
          contents: [{ role: "user", parts }],
        }),
      }
    );

    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({
        error: data?.error?.message || "Gemini gagal menjawab",
      });
    }

    const jawaban = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
    return res.status(200).json({ jawaban: jawaban || "Maaf, belum ada jawaban." });
  } catch (e) {
    return res.status(500).json({ error: e?.message || "Server bermasalah" });
  }
};
