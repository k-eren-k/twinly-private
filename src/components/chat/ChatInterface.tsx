"use client";

// React Core
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  memo,
  startTransition,
} from "react";

// Animation Libraries
import { AnimatePresence, motion } from "framer-motion";

// UI Components
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VoiceChatModal } from "@/components/chat/VoiceChatModal";
import { Textarea } from "@/components/ui/textarea";

// Icons
import {
  Send,
  Mic,
  Volume2,
  VolumeX,
  Bot,
  Trash2,
  Copy,
  Check,
  Loader2,
  ChevronDown,
} from "lucide-react";

// Markdown
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

// Utils & Theme
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "../widgets/ThemeProvider";

// ─── TYPES ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  isLoading?: boolean;
  timestamp: number;
  isError?: boolean;
}

interface ChatInterfaceProps {
  username: string;
  userName: string;
  avatarUrl?: string;
  onBookingIntent?: () => void;
  transparent?: boolean;
  className?: string;
}

// ─── CODE BLOCK ───────────────────────────────────────────────────────────────

const CodeBlock = memo(({ inline, className, children, ...props }: any) => {
  const match = /language-(\w+)/.exec(className || "");
  const [isCopied, setIsCopied] = useState(false);
  const theme = useWidgetTheme();

  const handleCopy = useCallback(() => {
    if (!children) return;
    navigator.clipboard.writeText(String(children).replace(/\n$/, ""));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }, [children]);

  if (!inline && match) {
    return (
      <div
        className="relative my-3 overflow-hidden"
        style={{
          borderRadius: theme.card.borderRadius || "8px",
          border: `1px solid ${theme.card.borderColor || "#333"}`,
          background: "#161616",
        }}
      >
        <div className="flex items-center justify-between px-3 py-1.5 bg-black/30 border-b border-white/10">
          <span className="text-xs text-white/50 font-mono tracking-wider uppercase">
            {match[1]}
          </span>
          <button
            onClick={handleCopy}
            className="text-white/40 hover:text-white/80 transition-colors"
          >
            {isCopied ? (
              <Check size={13} className="text-emerald-400" />
            ) : (
              <Copy size={13} />
            )}
          </button>
        </div>
        <div className="overflow-x-auto">
          <code className={className} {...props}>
            {children}
          </code>
        </div>
      </div>
    );
  }

  return (
    <code
      className={cn("px-1.5 py-0.5 text-sm font-mono rounded", className)}
      style={{ background: `${theme.text.primary}12` }}
      {...props}
    >
      {children}
    </code>
  );
});
CodeBlock.displayName = "CodeBlock";

// ─── LOADING DOTS ─────────────────────────────────────────────────────────────

const LoadingDots = memo(() => (
  <div className="flex gap-1 items-center h-5 px-1">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="w-1.5 h-1.5 rounded-full bg-current animate-bounce"
        style={{ animationDelay: `${i * -0.15}s` }}
      />
    ))}
  </div>
));
LoadingDots.displayName = "LoadingDots";

// ─── MESSAGE BUBBLE ───────────────────────────────────────────────────────────

const MessageBubble = memo(
  ({
    message,
    theme,
    userName,
    avatarUrl,
    speakingMsgId,
    onSpeak,
    onCopy,
    copiedId,
    isLast,
  }: {
    message: Message;
    theme: any;
    userName: string;
    avatarUrl?: string;
    speakingMsgId: string | null;
    onSpeak: (text: string, id: string) => void;
    onCopy: (text: string, id: string) => void;
    copiedId: string | null;
    isLast: boolean;
  }) => {
    const isUser = message.role === "user";
    const isSpeaking = speakingMsgId === message.id;
    const isRounded = theme.button.primary.borderRadius !== "0px";

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className={cn("flex w-full gap-2.5 group", isUser ? "flex-row-reverse" : "flex-row")}
      >
        {/* Avatar — model only */}
        {!isUser && (
          <Avatar
            className="w-7 h-7 flex-none mt-auto"
            style={{
              border: `1px solid ${theme.card.borderColor}`,
              borderRadius: isRounded ? "999px" : "0px",
            }}
          >
            <AvatarImage src={avatarUrl} />
            <AvatarFallback
              style={{
                background: theme.button.primary.background,
                color: theme.button.primary.color,
                fontSize: "11px",
              }}
            >
              {userName[0]}
            </AvatarFallback>
          </Avatar>
        )}

        <div className="flex flex-col gap-1 max-w-[85%]">
          <div
            className="relative px-3.5 py-2.5 text-sm leading-relaxed"
            style={{
              background: isUser ? theme.button.primary.background : theme.card.background,
              color: isUser ? theme.button.primary.color : theme.text.primary,
              border: isUser ? "none" : `1px solid ${theme.card.borderColor}`,
              borderTopLeftRadius: theme.card.borderRadius,
              borderTopRightRadius: theme.card.borderRadius,
              borderBottomLeftRadius: isUser ? theme.card.borderRadius : "4px",
              borderBottomRightRadius: isUser ? "4px" : theme.card.borderRadius,
            }}
          >
            {message.isLoading ? (
              <LoadingDots />
            ) : (
              <div className="markdown-content">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                  components={{ code: CodeBlock }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* Action bar — hover reveal */}
          {!message.isLoading && !message.isError && (
            <div
              className={cn(
                "flex items-center gap-2 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150",
                isUser ? "flex-row-reverse" : "flex-row"
              )}
            >
              <span
                className="text-[10px]"
                style={{ color: theme.text.secondary, opacity: 0.6 }}
              >
                {new Intl.DateTimeFormat("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(message.timestamp))}
              </span>

              {/* Copy */}
              <button
                onClick={() => onCopy(message.content, message.id)}
                className="hover:scale-110 transition-transform"
                style={{ color: theme.text.secondary }}
                title="Kopyala"
              >
                {copiedId === message.id ? (
                  <Check size={12} className="text-emerald-400" />
                ) : (
                  <Copy size={12} />
                )}
              </button>

              {/* TTS — model only */}
              {!isUser && (
                <button
                  onClick={() => onSpeak(message.content, message.id)}
                  className={cn(
                    "hover:scale-110 transition-transform",
                    isSpeaking && "text-emerald-400 animate-pulse"
                  )}
                  style={{ color: theme.text.secondary }}
                  title="Seslendir"
                >
                  {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  }
);
MessageBubble.displayName = "MessageBubble";

// ─── QUICK SUGGESTIONS ────────────────────────────────────────────────────────

const QUICK_SUGGESTIONS = [
  "Neler yapabilirsin?",
  "Bana projelerinden bahset",
  "İletişime geçmek istiyorum",
];

const EmptyState = memo(
  ({
    userName,
    theme,
    onSend,
  }: {
    userName: string;
    theme: any;
    onSend: (msg: string) => void;
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col items-center justify-center text-center p-6"
    >
      <div
        className="w-16 h-16 flex items-center justify-center mb-4"
        style={{
          background: `${theme.button.primary.background}18`,
          borderRadius: theme.card.borderRadius,
        }}
      >
        <Bot className="w-8 h-8" style={{ color: theme.text.accent }} />
      </div>

      <h3
        className="font-bold text-base mb-1.5"
        style={{ color: theme.text.primary, fontFamily: theme.text.fontFamily }}
      >
        Merhaba! 👋
      </h3>
      <p
        className="text-xs mb-6 max-w-[220px] leading-relaxed"
        style={{ color: theme.text.secondary, fontFamily: theme.text.fontFamily }}
      >
        Ben {userName}. Sorularını cevaplamak için buradayım.
      </p>

      <div className="flex flex-col gap-2 w-full max-w-xs">
        {QUICK_SUGGESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onSend(q)}
            className="text-xs px-3.5 py-2.5 text-left transition-all duration-150 hover:scale-[1.015] flex items-center justify-between group/btn"
            style={{
              background: theme.card.background,
              border: `1px solid ${theme.card.borderColor}`,
              borderRadius: theme.card.borderRadius,
              color: theme.text.primary,
              fontFamily: theme.text.fontFamily,
            }}
          >
            <span>{q}</span>
            <Send
              size={11}
              style={{ color: theme.text.accent }}
              className="opacity-0 group-hover/btn:opacity-100 -translate-x-1 group-hover/btn:translate-x-0 transition-all duration-150"
            />
          </button>
        ))}
      </div>
    </motion.div>
  )
);
EmptyState.displayName = "EmptyState";

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function ChatInterface({
  username,
  userName,
  avatarUrl,
  onBookingIntent,
  transparent,
  className,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  // Refs
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isComponentMounted = useRef(true);
  const loadingMsgIdRef = useRef<string>("");

  const theme = useWidgetTheme();

  // ── Voice Setup ─────────────────────────────────────────────────────────────
  useEffect(() => {
    isComponentMounted.current = true;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    synthRef.current = window.speechSynthesis;

    const scoreVoice = (v: SpeechSynthesisVoice) => {
      if (!v.lang.startsWith("tr")) return -1;
      const n = v.name.toLowerCase();
      if (n.includes("microsoft") && n.includes("ahmet")) return 100;
      if (n.includes("microsoft") && n.includes("emel")) return 90;
      if (n.includes("natural") || n.includes("neural")) return 80;
      if (n.includes("google")) return 60;
      return 10;
    };

    const loadVoices = () => {
      const voices = synthRef.current?.getVoices() ?? [];
      const best = voices
        .filter((v) => v.lang.startsWith("tr"))
        .sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
      if (best) preferredVoiceRef.current = best;
    };

    loadVoices();
    synthRef.current.onvoiceschanged = loadVoices;
    const iv = setInterval(() => {
      if (!preferredVoiceRef.current) loadVoices();
    }, 1000);

    return () => {
      isComponentMounted.current = false;
      clearInterval(iv);
      synthRef.current?.cancel();
    };
  }, []);

  // ── TTS ─────────────────────────────────────────────────────────────────────
  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel();
    setSpeakingMsgId(null);
  }, []);

  const speak = useCallback(
    (text: string, msgId: string) => {
      if (!synthRef.current) return;
      if (speakingMsgId === msgId) { stopSpeaking(); return; }
      stopSpeaking();

      const clean = text
        .replace(/```[\s\S]*?```/g, "Kod bloğu.")
        .replace(/`.*?`/g, "")
        .replace(/\[.*?\]\(.*?\)/g, "")
        .replace(/https?:\/\/\S+/g, "bağlantı")
        .replace(/[*_~`#>-]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      if (!clean) return;

      const sentences = clean.match(/[^.?!]+[.?!]+|[^.?!]+$/g) ?? [clean];
      let idx = 0;
      setSpeakingMsgId(msgId);

      const next = () => {
        if (!isComponentMounted.current || !synthRef.current) return;
        if (idx >= sentences.length) { setSpeakingMsgId(null); return; }

        const s = sentences[idx].trim();
        if (!s) { idx++; next(); return; }

        const u = new SpeechSynthesisUtterance(s);
        if (preferredVoiceRef.current) u.voice = preferredVoiceRef.current;
        u.lang = "tr-TR";
        u.rate = 1.0;
        u.onend = () => { idx++; setTimeout(next, 40); };
        u.onerror = (e) => {
          if (e.error !== "interrupted") { idx++; next(); }
          else setSpeakingMsgId(null);
        };

        try { synthRef.current.speak(u); }
        catch { setSpeakingMsgId(null); }
      };

      next();
    },
    [speakingMsgId, stopSpeaking]
  );

  // ── Scroll ──────────────────────────────────────────────────────────────────
  const scrollToBottom = useCallback((instant = false) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: instant ? "auto" : "smooth" });
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 80);
  }, []);

  // Auto-scroll when new messages arrive (only if near bottom)
  useEffect(() => {
    if (!showScrollBtn) scrollToBottom();
  }, [messages, showScrollBtn, scrollToBottom]);

  // ── Textarea auto-resize ─────────────────────────────────────────────────────
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, [input]);

  // ── Copy ────────────────────────────────────────────────────────────────────
  const handleCopy = useCallback((text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  // ── Clear ───────────────────────────────────────────────────────────────────
  const clearChat = useCallback(() => {
    stopSpeaking();
    startTransition(() => setMessages([]));
    setInput("");
  }, [stopSpeaking]);

  // ── Send Message ─────────────────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string): Promise<string> => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return "";
      stopSpeaking();

      const userMsgId = `u-${Date.now()}`;
      const loadingId = `l-${Date.now() + 1}`;
      loadingMsgIdRef.current = loadingId;

      const userMsg: Message = {
        id: userMsgId,
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };
      const loadingMsg: Message = {
        id: loadingId,
        role: "model",
        content: "Cevap hazırlanıyor...",
        isLoading: true,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg, loadingMsg]);
      setInput("");
      setIsLoading(true);

      try {
        const response = await fetch("/api/chat/stream", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            message: trimmed,
            history: messages.slice(-10).map((m) => ({
              role: m.role as "user" | "model",
              content: m.content,
            })),
            source: "web",
          }),
        });

        if (!response.ok) {
          const contentType = response.headers.get("content-type") || "";
          let errorText = response.statusText || "Yanıt alınamadı.";

          if (contentType.includes("application/json")) {
            const errorData = await response.json().catch(() => null);
            errorText = errorData?.error || errorText;
          } else {
            const errorBody = await response.text().catch(() => "");
            if (errorBody) errorText = errorBody.trim();
          }

          throw new Error(errorText);
        }

        if (!response.body) {
          throw new Error("Cevap akışı başlatılamadı.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          accumulated += buffer;

          setMessages((prev) =>
            prev.map((m) =>
              m.id === loadingId
                ? { ...m, content: accumulated, isLoading: true }
                : m
            )
          );
          buffer = "";
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === loadingId
              ? { ...m, isLoading: false }
              : m
          )
        );

        if (onBookingIntent) {
          const currentReply = accumulated;
          const isBookingIntent = /randevu|görüşme|toplantı|müsait|takvim|book|schedule/i.test(currentReply);
          if (isBookingIntent) onBookingIntent();
        }

        return accumulated || "Yanıt alınamadı.";
      } catch (error: any) {
        let errMsg = error?.message || "Bağlantı hatası. Lütfen tekrar deneyin.";
        
        // Server Action hataları daha temiz gelir
        if (errMsg.includes("RATE_LIMITED") || errMsg.includes("hızlı")) {
          errMsg = "Çok fazla istek gönderdiniz. Lütfen biraz bekleyin. 🚦";
        } else if (errMsg.includes("BLOCKED")) {
          errMsg = "Erişim geçici olarak engellendi. 🚫";
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === loadingId
              ? { ...m, content: errMsg, isLoading: false, isError: true }
              : m
          )
        );
        return errMsg;
      } finally {
        setIsLoading(false);
        setTimeout(() => inputRef.current?.focus(), 80);
      }
    },
    [isLoading, messages, username, onBookingIntent, stopSpeaking]
  );

  const handleSubmit = useCallback(() => sendMessage(input), [input, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  // ── Dynamic styles (memoized) ────────────────────────────────────────────────
  const dynamicStyles = useMemo(
    () => `
    .markdown-content {
      font-family: ${theme.text.fontFamily};
      font-size: 0.9rem;
      line-height: 1.65;
      word-break: break-word;
    }
    .markdown-content p { margin-bottom: 0.35rem; }
    .markdown-content p:last-child { margin-bottom: 0; }
    .markdown-content ul { list-style-type: disc; padding-left: 1.2rem; margin-bottom: 0.35rem; }
    .markdown-content ol { list-style-type: decimal; padding-left: 1.2rem; margin-bottom: 0.35rem; }
    .markdown-content a { color: ${theme.text.accent}; text-decoration: underline; }
    .markdown-content h1, .markdown-content h2, .markdown-content h3 {
      font-weight: 700;
      margin-bottom: 0.4rem;
      margin-top: 0.6rem;
      line-height: 1.3;
    }
    .markdown-content table { width: 100%; border-collapse: collapse; font-size: 0.82rem; margin: 0.5rem 0; }
    .markdown-content th, .markdown-content td { border: 1px solid ${theme.card.borderColor}; padding: 0.3rem 0.6rem; }
    .markdown-content blockquote { border-left: 3px solid ${theme.text.accent}; padding-left: 0.75rem; opacity: 0.8; margin: 0.4rem 0; }

    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: ${theme.text.secondary}30; border-radius: 99px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: ${theme.text.secondary}60; }
    .custom-scrollbar { scrollbar-width: thin; scrollbar-color: ${theme.text.secondary}30 transparent; }

    .chat-textarea::placeholder { color: ${theme.input?.placeholderColor || theme.text.secondary}; opacity: 0.6; }
    `,
    [theme]
  );

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="contents">
      <style dangerouslySetInnerHTML={{ __html: dynamicStyles }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "flex flex-col overflow-hidden relative transition-all duration-200 min-h-0",
          transparent
            ? "flex-1 w-full"
            : "h-[85dvh] md:h-[700px] w-full max-w-[450px]",
          className
        )}
        style={{
          background: transparent ? "transparent" : theme.container.background,
          borderColor: transparent ? "transparent" : theme.container.borderColor,
          borderWidth: transparent ? "0px" : theme.container.borderWidth,
          borderRadius: transparent ? "0px" : theme.container.borderRadius,
          boxShadow: transparent ? "none" : theme.container.boxShadow,
        }}
      >
        {/* ── Header ── */}
        {!transparent && (
          <div
            className="flex-none px-4 py-3.5 z-20 backdrop-blur-sm"
            style={{
              background: `${theme.container.background}e0`,
              borderBottom: `1px solid ${theme.container.borderColor}`,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar
                    className="w-9 h-9"
                    style={{
                      border: `1px solid ${theme.card.borderColor}`,
                      borderRadius:
                        theme.button.primary.borderRadius === "0px" ? "0px" : "999px",
                    }}
                  >
                    <AvatarImage src={avatarUrl} className="object-cover" />
                    <AvatarFallback
                      style={{
                        background: theme.button.primary.background,
                        color: theme.button.primary.color,
                        fontSize: "13px",
                      }}
                    >
                      {userName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span
                    className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full"
                    style={{ border: `2px solid ${theme.container.background}` }}
                  />
                </div>
                <div>
                  <div
                    className="font-semibold text-sm leading-none"
                    style={{ color: theme.text.primary, fontFamily: theme.text.fontFamily }}
                  >
                    {userName}
                  </div>
                  <div
                    className="text-[10px] mt-0.5 flex items-center gap-1"
                    style={{ color: theme.text.secondary, fontFamily: theme.text.fontFamily }}
                  >
                    <span className="w-1 h-1 bg-emerald-500 rounded-full inline-block" />
                    Online
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={clearChat}
                disabled={messages.length === 0}
                className="h-8 w-8 opacity-60 hover:opacity-100 transition-opacity"
                style={{ color: theme.text.secondary }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ── Messages ── */}
        <div
          className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 custom-scrollbar flex flex-col gap-4"
          ref={scrollRef}
          onScroll={handleScroll}
        >
          {messages.length === 0 ? (
            <EmptyState userName={userName} theme={theme} onSend={sendMessage} />
          ) : (
            <>
              {messages.map((m, i) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  theme={theme}
                  userName={userName}
                  avatarUrl={avatarUrl}
                  speakingMsgId={speakingMsgId}
                  onSpeak={speak}
                  onCopy={handleCopy}
                  copiedId={copiedId}
                  isLast={i === messages.length - 1}
                />
              ))}
              <div className="h-px shrink-0" />
            </>
          )}
        </div>

        {/* ── Scroll-to-bottom button ── */}
        <AnimatePresence>
          {showScrollBtn && (
            <motion.button
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15 }}
              onClick={() => { setShowScrollBtn(false); scrollToBottom(); }}
              className="absolute bottom-[76px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 text-xs px-3 py-1.5 shadow-lg"
              style={{
                background: theme.button.primary.background,
                color: theme.button.primary.color,
                borderRadius: theme.button.primary.borderRadius,
              }}
            >
              <ChevronDown size={13} />
              Aşağı in
            </motion.button>
          )}
        </AnimatePresence>

        {/* ── Input Area ── */}
        <div
          className="flex-none px-3 pb-3 pt-2 z-20"
          style={{ background: transparent ? "transparent" : theme.container.background }}
        >
          <div
            className="flex items-end gap-2 px-2 py-1.5 transition-shadow focus-within:ring-1"
            style={{
              background: theme.input.background,
              border: `1px solid ${theme.input.borderColor}`,
              borderRadius: theme.input.borderRadius,
            }}
          >
            {/* Mic */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsVoiceOpen(true)}
              className="h-8 w-8 flex-none opacity-60 hover:opacity-100 transition-opacity"
              style={{ borderRadius: theme.button.primary.borderRadius, color: theme.text.secondary }}
            >
              <Mic className="w-4 h-4" />
            </Button>

            {/* Textarea */}
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Mesajınızı yazın..."
              className="chat-textarea min-h-[22px] max-h-[120px] py-2 px-0 border-none shadow-none focus-visible:ring-0 resize-none bg-transparent text-sm"
              style={{
                color: theme.input?.textColor || theme.text.primary,
                fontFamily: theme.text.fontFamily,
                lineHeight: "1.5",
              }}
              rows={1}
            />

            {/* Send */}
            <Button
              onClick={handleSubmit}
              disabled={!input.trim() || isLoading}
              className={cn(
                "h-8 w-8 flex-none flex items-center justify-center transition-all duration-150",
                !input.trim() && !isLoading ? "opacity-40" : "opacity-100"
              )}
              style={{
                background: theme.button.primary.background,
                color: theme.button.primary.color,
                borderRadius: theme.button.primary.borderRadius,
              }}
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>

          <p
            className="text-[10px] text-center mt-1.5 select-none"
            style={{ color: theme.text.secondary, opacity: 0.5, fontFamily: theme.text.fontFamily }}
          >
            AI yanıtları hatalı olabilir. Önemli bilgileri kontrol edin.
          </p>
        </div>

        {/* ── Voice Modal ── */}
        <VoiceChatModal
          isOpen={isVoiceOpen}
          onClose={() => setIsVoiceOpen(false)}
          username={username}
          profileName={userName}
          onSendMessage={sendMessage}
        />
      </motion.div>
    </div>
  );
}