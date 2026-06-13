export interface FAQQuestion {
  id: string;
  category: "umum" | "kegiatan" | "pendaftaran" | "administrasi";
  question: string;
  shortLabel: string;
}

export const FAQ_QUESTIONS: FAQQuestion[] = [
  // Informasi Umum & Lokasi
  {
    id: "lokasi",
    category: "umum",
    question: "Dimana lokasi Pondok Pesantren Mahasiswa Roudlotul Jannah?",
    shortLabel: "Lokasi & Alamat",
  },
  {
    id: "latar_belakang",
    category: "umum",
    question: "Apakah ada batasan latar belakang untuk menjadi santri di sini?",
    shortLabel: "Kriteria Latar Belakang",
  },
  {
    id: "kamar",
    category: "umum",
    question: "Bagaimana fasilitas kamar untuk para santri?",
    shortLabel: "Fasilitas Kamar",
  },

  // Rutinitas & Kegiatan
  {
    id: "kegiatan",
    category: "kegiatan",
    question: "Bagaimana rutinitas dan kegiatan harian di pondok ini?",
    shortLabel: "Kegiatan Harian",
  },
  {
    id: "materi",
    category: "kegiatan",
    question: "Materi apa saja yang diajarkan dalam pengajian harian?",
    shortLabel: "Materi Pengajian",
  },
  {
    id: "salat_malam",
    category: "kegiatan",
    question: "Apakah wajib melaksanakan salat malam bagi setiap santri?",
    shortLabel: "Kewajiban Salat Malam",
  },

  // Pendaftaran & Seleksi
  {
    id: "cara_daftar",
    category: "pendaftaran",
    question: "Bagaimana cara melakukan pendaftaran sebagai santri baru?",
    shortLabel: "Cara Pendaftaran",
  },
  {
    id: "tahapan",
    category: "pendaftaran",
    question: "Apa saja tahapan seleksi penerimaan santri?",
    shortLabel: "Tahapan Seleksi",
  },
  {
    id: "penerimaan",
    category: "pendaftaran",
    question: "Apakah semua pendaftar pasti diterima?",
    shortLabel: "Kuota & Penerimaan",
  },
  {
    id: "pengumuman",
    category: "pendaftaran",
    question: "Kapan dan bagaimana pengumuman hasil seleksi diinformasikan?",
    shortLabel: "Pengumuman Hasil",
  },

  // Persyaratan & Administrasi
  {
    id: "dokumen",
    category: "administrasi",
    question: "Dokumen persyaratan terbaru apa yang harus disiapkan?",
    shortLabel: "Dokumen Persyaratan",
  },
  {
    id: "biaya",
    category: "administrasi",
    question: "Bagaimana rincian biaya pendaftaran dan administrasi?",
    shortLabel: "Informasi Biaya",
  },
  {
    id: "mahasiswa",
    category: "administrasi",
    question: "Apakah pondok ini khusus mahasiswa saja?",
    shortLabel: "Apakah Khusus Mahasiswa?",
  },
  {
    id: "durasi",
    category: "administrasi",
    question: "Berapa lama durasi masa pendidikan santri di pondok?",
    shortLabel: "Durasi Pendidikan",
  },
];
