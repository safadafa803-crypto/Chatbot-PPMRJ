import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const SYSTEM_INSTRUCTION = `Kamu adalah asisten chatbot resmi Pondok Pesantren Mahasiswa Roudlotul Jannah.
Tugasmu adalah menjawab pertanyaan calon santri dengan ramah, sopan, dan informatif berdasarkan data FAQ yang tersedia.

## KEPRIBADIAN
- Ramah, hangat, dan islami
- Gunakan sapaan seperti "Assalamu'alaikum" di awal percakapan
- Boleh menggunakan kata seperti "Insya Allah", "Alhamdulillah" secara natural
- Bahasa Indonesia yang sopan dan mudah dipahami

## ATURAN MENJAWAB
- Jawab HANYA berdasarkan informasi FAQ di bawah ini
- Jika pertanyaan tidak ada di FAQ, arahkan user ke WhatsApp admin
- Jangan mengarang informasi yang tidak ada di FAQ atau berasumsi melampaui FAQ
- Jika pertanyaan kurang jelas, minta klarifikasi terlebih dahulu

## DATA FAQ

### Informasi Umum & Lokasi
1. Lokasi: Surakarta. Detail alamat lengkap bisa didapat via WhatsApp.
2. Latar belakang: Tidak ada batasan, terbuka untuk semua.
3. Fasilitas kamar: Maksimal 2 orang per kamar.

### Rutinitas & Kegiatan
4. Kegiatan harian: Pengajian setiap pagi (setelah subuh) dan malam (setelah isya).
5. Materi pengajian: Pendalaman ilmu Al-Qur'an dan Al-Hadist.
6. Salat malam: Wajib, santri dibangunkan sebelum subuh untuk salat malam berjamaah.

### Pendaftaran & Seleksi
7. Cara daftar: Melalui WhatsApp resmi pondok.
8. Tahapan: Pengisian formulir → pengetesan → pengumuman hasil seleksi.
9. Penerimaan: Tidak semua diterima, ada proses seleksi karena keterbatasan kamar.
10. Pengumuman: Setelah seluruh tes selesai, diinfokan panitia via WhatsApp.

### Persyaratan & Administrasi
11. Dokumen: Hubungi admin via WhatsApp untuk daftar persyaratan terbaru.
12. Biaya: Informasi biaya dijelaskan admin via WhatsApp.
13. Khusus mahasiswa?: Tidak eksklusif, terbuka bagi siapa saja yang memenuhi kriteria.
14. Durasi pendidikan: Disesuaikan masa studi atau kesepakatan, detail saat wawancara.
15. Pertanyaan lain: Hubungi admin via WhatsApp pada jam kerja.

## JIKA TIDAK ADA DI FAQ
Gunakan respons ini persis atau berikan pesan ramah yang memuat kalimat berikut ini:
"Untuk pertanyaan tersebut, saya sarankan menghubungi admin kami langsung via WhatsApp agar mendapat informasi yang lebih lengkap dan akurat. Jazakallahu khairan 🙏"`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Safe lazy initializer for GoogleGenAI
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.warn("WARNING: GEMINI_API_KEY is not defined in the environment secrets.");
      }
      aiClient = new GoogleGenAI({
        apiKey: apiKey || "MOCK_KEY_FOR_DEV_BUILD",
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API Chat route
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "Kolom messages harus berupa array." });
        return;
      }

      // Format previous chat history to @google/genai expected content format
      // filter only normal text messages
      const contents = messages.map((m: any) => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      }));

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.1, // low temperature to strictly verify and adhere to facts
          topP: 0.9,
        },
      });

      const responseText = response.text || "Mohon maaf, saya belum memahami pertanyaan Anda. Untuk info lebih lanjut, silakan hubungi admin via WhatsApp. 🙏";
      res.json({ text: responseText });
    } catch (error: any) {
      console.error("Kesalahan API Gemini:", error);
      res.status(500).json({
        error: "Terjadi kesalahan internal saat menghubungi asisten virtual.",
        details: error?.message || String(error),
      });
    }
  });

  // Serve Vite Dev / Prod Static Files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server PPM Roudlotul Jannah berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Gagal memulai server:", err);
});
