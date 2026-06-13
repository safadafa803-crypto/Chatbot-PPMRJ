export interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
  category: "umum" | "kegiatan" | "pendaftaran" | "administrasi";
}

export interface ChatbotState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}
