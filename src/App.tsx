import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  HelpCircle, 
  MapPin, 
  BookOpen, 
  Users, 
  PhoneCall, 
  Clock, 
  Sparkles, 
  Info,
  ChevronRight,
  RefreshCw,
  FileText,
  Calendar,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FAQ_QUESTIONS, FAQQuestion } from "./data";
import { Message } from "./types";

export default function App() {
  // Pre-populate chat with welcoming messages in Indonesian Islamic style
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-welcome",
      sender: "bot",
      text: "Assalamu'alaikum Wr. Wb. Selamat datang di portal Asisten Virtual Resmi Pondok Pesantren Mahasiswa (PPM) Roudlotul Jannah Surakarta. 🙏\n\nSaya asisten digital yang akan membantu Anda mendapatkan informasi lengkap terkait pendaftaran santri baru, kegiatan harian, fasilitas pondok, dan administrasi.",
      timestamp: new Date()
    },
    {
      id: "initial-instructions",
      sender: "bot",
      text: "Silakan tanyakan hal apa pun yang ingin Anda ketahui, atau Anda juga bisa menggunakan menu kategori di sebelah kiri (atau klik tombol pintasan di bawah) untuk memilih pertanyaan yang sering diajukan. \n\nBila pertanyaan Anda memerlukan informasi pendaftaran khusus atau di luar FAQ, saya akan mengarahkan Anda ke WhatsApp resmi admin kami.",
      timestamp: new Date(Date.now() + 500)
    }
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"semua" | "umum" | "kegiatan" | "pendaftaran" | "administrasi">("semua");
  const [isMobileFAQOpen, setIsMobileFAQOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Automatically scroll to bottom of chat when new message arrives or loading state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle triggering a message send
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      // Build chronological chat context history
      // Keep only up to last 15 messages to prevent token bloat
      const historyToSend = [...messages, userMessage].slice(-15);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ messages: historyToSend })
      });

      if (!response.ok) {
        throw new Error("Gagal memperoleh respon dari asisten server.");
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: data.text,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error("Kesalahan pengoriman:", err);
      setError("Koneksi bermasalah. Pastikan server Anda aktif atau coba lagi.");
      
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text: "Afwan, terjadi gangguan koneksi ke server asisten kami. Silakan klik tombol 'Ulangi' atau hubungi WhatsApp Admin kami secara langsung untuk bantuan cepat. 🙏",
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-generate input text or send immediately upon click
  const handleFAQClick = (questionText: string) => {
    handleSendMessage(questionText);
    if (isMobileFAQOpen) {
      setIsMobileFAQOpen(false);
    }
  };

  const handleResetChat = () => {
    if (window.confirm("Apakah Anda yakin ingin memulai ulang percakapan?")) {
      setMessages([
        {
          id: `welcome-${Date.now()}`,
          sender: "bot",
          text: "Assalamu'alaikum Wr. Wb. Senang bisa menyambut Anda kembali di Pondok Pesantren Mahasiswa Roudlotul Jannah Surakarta. Ada yang bisa kami bantu hari ini? 🙏",
          timestamp: new Date()
        }
      ]);
      setError(null);
    }
  };

  // Filter FAQ questions based on tab
  const filteredFAQs = activeTab === "semua" 
    ? FAQ_QUESTIONS 
    : FAQ_QUESTIONS.filter(faq => faq.category === activeTab);

  // Helper icons for categories
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "umum":
        return <MapPin className="w-4 h-4 text-brand-green" />;
      case "kegiatan":
        return <BookOpen className="w-4 h-4 text-brand-green" />;
      case "pendaftaran":
        return <Users className="w-4 h-4 text-brand-green" />;
      case "administrasi":
        return <FileText className="w-4 h-4 text-brand-green" />;
      default:
        return <HelpCircle className="w-4 h-4 text-slate-450" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "umum": return "Umum & Lokasi";
      case "kegiatan": return "Kegiatan & Rutinitas";
      case "pendaftaran": return "Pendaftaran & Seleksi";
      case "administrasi": return "Syarat & Administrasi";
      default: return "";
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-brand-bg flex flex-col font-sans text-slate-800 antialiased overflow-x-hidden md:py-6 lg:py-8 justify-center items-center">
      
      {/* Centered Main Minimalist Window */}
      <div id="main-panel-frame" className="w-full max-w-6xl h-screen md:h-[88vh] bg-white md:rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col md:flex-row relative">
        
        {/* SIDEBAR NAVIGATION (DESKTOP) */}
        <aside id="sidebar-faq" className="w-72 border-r border-slate-150 flex flex-col bg-white shrink-0 hidden md:flex">
          
          {/* Logo Brand Header */}
          <div className="p-8 border-b border-slate-100 flex flex-col gap-2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-green rounded-lg flex items-center justify-center text-white font-serif text-xl font-bold italic tracking-wide">
                RJ
              </div>
              <div>
                <h1 className="font-serif text-base font-bold leading-tight text-brand-green">
                  PPM Roudlotul<br />Jannah
                </h1>
              </div>
            </div>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold mt-1">
              Asisten Digital Resmi
            </p>
          </div>

          {/* Interactive Navigation Panel */}
          <nav className="flex-1 p-6 space-y-6 overflow-y-auto shrink-0">
            <div>
              <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-3">
                Kategori Informasi
              </h3>
              <ul className="space-y-1 text-sm font-medium">
                {(["semua", "umum", "kegiatan", "pendaftaran", "administrasi"] as const).map((tab) => (
                  <li key={tab}>
                    <button
                      onClick={() => setActiveTab(tab)}
                      className={`w-full p-2.5 rounded-lg text-left transition-colors flex items-center justify-between text-xs cursor-pointer ${
                        activeTab === tab 
                          ? "bg-brand-light text-brand-green font-semibold border-l-2 border-brand-green" 
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                      }`}
                    >
                      <span className="capitalize">{tab === "semua" ? "Semua FAQ" : tab === "pendaftaran" ? "Pendaftaran" : tab}</span>
                      <ChevronRight className={`w-3.5 h-3.5 opacity-60 ${activeTab === tab ? "text-brand-green" : "text-slate-400"}`} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-3">
                Bantuan WhatsApp
              </h3>
              <ul className="space-y-2 text-xs text-slate-500">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#2D5A27] rounded-full"></span>
                  <span>Lokasi Pondok: Surakarta</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#2D5A27] rounded-full"></span>
                  <span>Hubungi via WhatsApp</span>
                </li>
              </ul>
            </div>
          </nav>

          {/* Duty Hours Card */}
          <div className="p-6 border-t border-slate-100 shrink-0 bg-slate-50/50">
            <div className="p-4 bg-brand-bg rounded-xl text-xs border border-slate-150/40">
              <p className="font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-green" />
                <span>Jam Kerja Admin</span>
              </p>
              <p className="text-slate-500 font-medium leading-relaxed mt-1">
                Senin - Sabtu <br />
                08.00 - 16.00 WIB
              </p>
            </div>
          </div>

        </aside>

        {/* MAIN CHAT WINDOW CONTAINER */}
        <main id="chat-section" className="flex-1 flex flex-col bg-white h-full overflow-hidden">
          
          {/* Chat Header (Clean Minimalism) */}
          <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 z-10">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-brand-light rounded-full flex items-center justify-center text-brand-green">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <h2 className="font-semibold text-slate-800 text-sm sm:text-base leading-tight">ChatBot</h2>
                <p className="text-[11px] text-brand-green flex items-center gap-1 font-semibold mt-0.5">
                  <span>Asisten Digital • Online</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button 
                id="btn-reset-chat"
                onClick={handleResetChat}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
                title="Mulai Ulang Chat"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <a 
                id="cta-wa-header"
                href="https://wa.me/6281234567890?text=Assalamualaikum%20admin%20PPM%20Roudlotul%20Jannah,%20saya%20ingin%20tanya%20mengenai%20pendaftaran" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs font-semibold text-brand-green bg-brand-light px-3.5 py-2 rounded-lg hover:bg-brand-hover transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Hubungi Admin</span>
              </a>

              {/* Mobile Menu trigger */}
              <button 
                id="btn-trigger-mobile-faq"
                onClick={() => setIsMobileFAQOpen(!isMobileFAQOpen)}
                className="md:hidden p-2 text-slate-500 hover:text-slate-800 bg-slate-50 rounded-lg border border-slate-200"
                title="Panduan FAQ"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* MOBILE INTERACTIVE TOP MENU DRAWER */}
          <AnimatePresence>
            {isMobileFAQOpen && (
              <motion.div 
                id="mobile-faq-drawer"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="md:hidden bg-slate-50 border-b border-slate-200 p-4 absolute left-0 right-0 top-20 z-30 shadow-lg max-h-[75vh] overflow-y-auto space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-450">Panduan FAQ Cepat</h4>
                  <button 
                    onClick={() => setIsMobileFAQOpen(false)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900 bg-slate-200/50 px-2 py-1 rounded"
                  >
                    Tutup ×
                  </button>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-slate-150 select-none">
                  {(["semua", "umum", "kegiatan", "pendaftaran", "administrasi"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                        activeTab === tab ? "bg-brand-green text-white" : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span className="capitalize">{tab === "semua" ? "Semua" : tab}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-1.5 max-h-[40vh] overflow-y-auto pt-1">
                  {filteredFAQs.map((faq) => (
                    <button
                      key={faq.id}
                      onClick={() => handleFAQClick(faq.question)}
                      className="text-left p-3 bg-white border border-slate-150 rounded-xl hover:bg-emerald-50 text-xs flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1 bg-slate-50 rounded">
                          {getCategoryIcon(faq.category)}
                        </div>
                        <span className="font-medium text-slate-800 leading-tight">{faq.question}</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CHAT MESSAGES BODY CANVAS */}
          <div 
            id="chat-messages-container"
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-[#FCFDFB] select-text"
          >
            {/* Date line badge */}
            <div className="flex justify-center my-2">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 bg-white px-4 py-1.5 rounded-full border border-slate-150/60 font-semibold font-sans">
                Hari Ini
              </span>
            </div>

            {messages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex gap-3.5 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatars */}
                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold font-serif select-none shadow-sm">
                  {msg.sender === "bot" ? (
                    <div className="bg-brand-green text-white w-full h-full rounded-full flex items-center justify-center">RJ</div>
                  ) : (
                    <div className="bg-slate-200 text-slate-600 w-full h-full rounded-full flex items-center justify-center uppercase">ME</div>
                  )}
                </div>

                {/* Message Bubble Column */}
                <div className="space-y-1.5 max-w-[75%] sm:max-w-[70%]">
                  <div 
                    className={`p-4 rounded-2xl shadow-xs text-sm leading-relaxed border ${
                      msg.sender === "user"
                        ? "bg-brand-green text-white border-brand-green rounded-tr-none"
                        : "bg-white text-slate-800 border-slate-100 rounded-tl-none font-sans"
                    }`}
                  >
                    <div className="whitespace-pre-wrap font-sans">
                      {msg.text}
                    </div>

                    {/* Integrated WhatsApp direct call action inside Bot's contact responses */}
                    {msg.sender === "bot" && (msg.text.includes("WhatsApp") || msg.text.includes("admin")) && (
                      <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex flex-wrap gap-2">
                        <a 
                          href="https://wa.me/6281234567890?text=Assalamualaikum%20admin%20PPM%20Roudlotul%20Jannah,%20saya%20tertarik%20pendaftaran"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-brand-green hover:bg-emerald-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 transition-all shadow-xs"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Hubungi WhatsApp Admin</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Message Time label */}
                  <div className={`flex items-center space-x-1 px-1.5 text-[9px] text-slate-400 font-mono ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                    <span>
                      {msg.timestamp.toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                    {msg.sender === "bot" && (
                      <span className="text-brand-green/80 font-bold ml-1">• Resmi</span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Is typing indicator */}
            {isLoading && (
              <div id="loading-indicator" className="flex gap-3.5 justify-start">
                <div className="w-8 h-8 rounded-full bg-brand-green flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold font-serif select-none">
                  RJ
                </div>
                <div className="space-y-1 max-w-[150px]">
                  <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-4 shadow-xs">
                    <div className="flex items-center space-x-1.5">
                      <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick FAQ shortcut options (Clean Minimal horizontal list right above input footer) */}
          <div id="chat-fast-shortcuts" className="px-6 py-2.5 bg-slate-50 border-t border-slate-100 overflow-x-auto flex items-center space-x-2 scrollbar-none select-none shrink-0">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono shrink-0">Pintasan:</span>
            <button 
              id="shortcut-lokasi"
              onClick={() => handleFAQClick("Di mana lokasi lengkap PPM Roudlotul Jannah?")}
              className="bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 px-3.5 py-1 rounded-full border border-slate-200 shrink-0 transition-colors cursor-pointer"
            >
              📍 Lokasi Pondok
            </button>
            <button 
              id="shortcut-kegiatan"
              onClick={() => handleFAQClick("Bagaimana rutinitas harian dan pengajian harian di pondok ini?")}
              className="bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 px-3.5 py-1 rounded-full border border-slate-200 shrink-0 transition-colors cursor-pointer"
            >
              🕌 Kegiatan & Pengajian
            </button>
            <button 
              id="shortcut-biaya"
              onClick={() => handleFAQClick("Berapa rincian biaya pendaftaran dan uang bulanan santri pondok?")}
              className="bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 px-3.5 py-1 rounded-full border border-slate-200 shrink-0 transition-colors cursor-pointer"
            >
              💵 Rincian Biaya
            </button>
            <button 
              id="shortcut-pendaftaran"
              onClick={() => handleFAQClick("Bagaimana tata cara mendaftar santri baru di PPM?" )}
              className="bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 px-3.5 py-1 rounded-full border border-slate-200 shrink-0 transition-colors cursor-pointer"
            >
              📝 Cara Daftar
            </button>
          </div>

          {/* CHAT INPUT BOARD FOOTER */}
          <footer className="p-6 bg-white border-t border-slate-150/60 shrink-0">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(input);
              }}
              className="relative flex items-center"
            >
              <input 
                id="input-text-message"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tulis pertanyaan Kakak di sini..."
                disabled={isLoading}
                className="w-full bg-[#F3F4F1] border-none rounded-xl py-4 pl-6 pr-24 text-sm focus:ring-2 focus:ring-brand-green focus:outline-none placeholder:text-slate-400 font-sans disabled:opacity-50 transition-all font-sans"
              />
              
              <div className="absolute right-2 flex items-center gap-2">
                <button 
                  id="btn-send-message"
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="bg-brand-green text-white p-2.5 rounded-lg hover:opacity-95 active:scale-95 transition-all cursor-pointer disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
            
            <p className="text-center text-[10px] text-slate-400 mt-4 tracking-wider uppercase italic font-bold">
              "Mencetak Generasi Berilmu, Berakhlakul Karimah, dan Mandiri"
            </p>
          </footer>

        </main>

      </div>

      {/* FOOTER METADATA (DESKTOP) */}
      <footer id="app-footer" className="w-full max-w-6xl text-slate-500 text-[11px] mt-4 text-center px-4 shrink-0 font-sans tracking-wide hidden md:flex items-center justify-between">
        <p>© 2026 Pondok Pesantren Mahasiswa Roudlotul Jannah Surakarta. Semua Hak Dilindungi.</p>
        <div className="flex items-center space-x-3">
          <span className="hover:text-brand-green transition-colors cursor-pointer">Situs Utama</span>
          <span>•</span>
          <a 
            href="https://wa.me/6281234567890" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-brand-green font-bold hover:underline transition-colors"
          >
            Admin WA: +62 812-3456-7890
          </a>
        </div>
      </footer>
      
    </div>
  );
}
