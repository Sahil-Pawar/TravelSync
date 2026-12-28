import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { aiService } from "../../services/aiService";
import { soundFx } from "../../utils/soundEffects";
import {
  FaRobot,
  FaTimes,
  FaPaperPlane,
  FaMagic,
  FaVolumeUp,
  FaCopy,
  FaTrash,
  FaRoute,
  FaCompass,
} from "react-icons/fa";
import toast from "react-hot-toast";

const SUGGESTED_CHIPS = [
  "Plan 3-day road trip to Goa under ₹20k",
  "What to pack for hills & cold weather?",
  "How to fairly split group dinner & fuel bills?",
  "Must-try street food & viewpoints in Jaipur",
  "Draft a fun WhatsApp trip departure alert",
];

export default function SyncAICopilot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "ai",
      text: "👋 Hi! I'm your **Travel Concierge**, your real-time travel companion. How can I assist your upcoming adventure today?",
      time: "Just now",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    soundFx.playClick();
    const userMsg = {
      id: Date.now().toString(),
      role: "user",
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      const reply = await aiService.chatWithSyncAI(text, messages);
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      soundFx.playLaunchChime();
    } catch {
      toast.error("Failed to generate response");
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard! 📋");
  };

  const handleSpeak = (text) => {
    if (!("speechSynthesis" in window)) {
      toast.error("Speech synthesis not supported on this browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Strip markdown characters for clean speech
    const cleanText = text.replace(/[*#_`]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
    toast.success("Reading response aloud 🔊");
  };

  const handleClear = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setMessages([
      {
        id: "welcome_new",
        role: "ai",
        text: "✨ Ready for your next journey! Where are we headed?",
        time: "Just now",
      },
    ]);
    toast.success("Conversation refreshed");
  };

  return (
    <>
      {/* ── FLOATING ACTION BUTTON (ALWAYS ACCESSIBLE) ── */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            soundFx.playClick();
          }}
          aria-label="Open Travel Concierge"
          className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-xl shadow-blue-500/35 hover:shadow-cyan-500/50 hover:scale-105 active:scale-95 transition-all duration-300 font-extrabold text-sm border border-white/30 animate-ai-glow"
        >
          {/* Animated Icon */}
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-amber-300">
            <FaMagic className="animate-pulse" />
          </div>
          <span className="tracking-wide">Travel Concierge</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </button>
      </div>

      {/* ── INTERACTIVE CHAT MODAL DRAWER ── */}
      {isOpen && (
        <div className="fixed bottom-22 right-4 sm:right-6 z-50 w-[94vw] sm:w-[440px] h-[580px] max-h-[82vh] flex flex-col bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 rounded-3xl shadow-2xl shadow-black/60 overflow-hidden text-slate-100 transition-all duration-300 animate-in fade-in zoom-in-95">
          {/* Header */}
          <div className="p-4 sm:p-5 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 via-indigo-500 to-cyan-400 flex items-center justify-center text-white text-lg shadow-md shadow-blue-500/40">
                <FaCompass />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-white tracking-tight text-sm sm:text-base">Travel Concierge</h3>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-[10px] font-black uppercase tracking-wider">
                    Instant Assistant
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Real-time trip guide & itinerary advisor</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClear}
                title="Clear conversation"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-700/50 rounded-xl transition"
              >
                <FaTrash className="text-xs" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-xl transition"
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* Quick Links Banner */}
          <div className="px-4 py-2 bg-gradient-to-r from-blue-950/80 to-indigo-950/80 border-b border-blue-900/50 flex items-center justify-between text-xs">
            <span className="text-blue-300 font-semibold flex items-center gap-1.5">
              <FaRoute className="text-cyan-400" /> Need full itinerary?
            </span>
            <Link
              to="/ai-planner"
              onClick={() => setIsOpen(false)}
              className="text-cyan-300 hover:text-white font-extrabold underline text-xs transition"
            >
              Open Smart Planner →
            </Link>
          </div>

          {/* Message History Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-blue-500/20"
                      : "bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {/* AI Response Tools */}
                {msg.role === "ai" && (
                  <div className="flex items-center gap-2 mt-1 px-1 text-[11px] text-slate-400">
                    <span>{msg.time}</span>
                    <button
                      onClick={() => handleCopy(msg.text)}
                      className="hover:text-cyan-300 transition flex items-center gap-1"
                      title="Copy response"
                    >
                      <FaCopy className="text-[10px]" /> Copy
                    </button>
                    <button
                      onClick={() => handleSpeak(msg.text)}
                      className="hover:text-cyan-300 transition flex items-center gap-1"
                      title="Read aloud"
                    >
                      <FaVolumeUp className="text-[10px]" /> {isSpeaking ? "Stop" : "Listen"}
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Simulated AI Thinking Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 p-3 bg-slate-800/80 border border-slate-700/60 rounded-2xl rounded-tl-none w-fit text-slate-400 text-xs">
                <FaCompass className="animate-spin text-cyan-400" />
                <span>Formulating travel recommendations...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Prompt Chips */}
          <div className="p-2.5 bg-slate-950/80 border-t border-slate-800 overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0">
            {SUGGESTED_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-blue-900/40 border border-slate-700 hover:border-blue-500/50 text-[11px] text-slate-300 hover:text-white whitespace-nowrap transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 sm:p-4 bg-slate-900 border-t border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything about your destination, budget or packing..."
              className="flex-1 bg-slate-800/90 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 outline-none transition"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-md shadow-blue-500/30 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition"
            >
              <FaPaperPlane className="text-xs" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
