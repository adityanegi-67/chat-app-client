import { useState, useEffect, useRef } from "react";
import { ArrowLeft, MessageSquare, Wifi, WifiOff, AlertCircle } from "lucide-react";
import axiosInstance from "../api/axios";
import { getSocket } from "../socket/socket";
import { useAuth } from "../context/authContext";
import MessageInput from "./MessageInput.jsx";
import Avatar from "./Avatar.jsx";
import { getPrivateKey } from "../crypto/keyStore.js"
import { importPublicKey, deriveSharedKey, decryptMessage } from "../crypto/crypto.js"

function formatTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayLabel(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

async function safeDecrypt(msg, sharedKey) {
  if(!msg.ciphertext || !msg.iv) return msg;
  try{
    const content = await decryptMessage(
      {
        ciphertext: msg.ciphertext,
        iv: msg.iv
      },
      sharedKey
    )
    return {...msg, content}
  }
  catch{
    return {...msg, content: "Unable to decrypt message."}
  }
}

function ChatWindow({ selectedUser, onBack }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sharedKey, setSharedKey] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [socketConnected, setSocketConnected] = useState(
    () => Boolean(getSocket()?.connected)
  );
  const [socketError, setSocketError] = useState("");
  const { user } = useAuth();
  const bottomRef = useRef(null);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        setRefreshTick((t) => t + 1);
      }
    };

    const socket = getSocket();
    const onConnect = () => setRefreshTick((t) => t + 1);

    document.addEventListener("visibilitychange", onVisible);
    socket?.on("connect", onConnect);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      socket?.off("connect", onConnect);
    };
  }, []);

  // Track socket connection state
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    const onMessageError = (payload) => {
      setSocketError(payload?.message || "Failed to send message.");
      setTimeout(() => setSocketError(""), 4000);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("messageError", onMessageError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("messageError", onMessageError);
    };
  }, [user]);

  // Derive shared AES-GCM key whenever selectedUser changes
  useEffect(() => {
    let cancelled = false;
    setSharedKey(null);
    setMessages([]);

    if (!user?._id || !selectedUser?.publicKey) return;

    const initEncryption = async () => {
      try {
        const myPrivateKey = await getPrivateKey(user._id);
        if (!myPrivateKey) return;
        const theirPublicKey = await importPublicKey(selectedUser.publicKey);
        const key = await deriveSharedKey(myPrivateKey, theirPublicKey);
        if (!cancelled) setSharedKey(key);
      } catch (err) {
        console.error("Failed to derive shared key:", err);
      }
    };

    initEncryption();
    return () => {
      cancelled = true;
    };
  }, [user?._id, selectedUser?._id, selectedUser?.publicKey]);

  // Load history whenever the selected user changes
  useEffect(() => {
    if (!selectedUser || !sharedKey) return;

    let cancelled = false;
    const fetchHistory = async () => {
      if(messages.length === 0) setLoading(true);
      setSocketError("");
      try {
        const res = await axiosInstance.get(`/messages/${selectedUser._id}`);
        const rawMessages = res.data.data || []
        const decrypted = await Promise.all(
          rawMessages.map((msg) => safeDecrypt(msg, sharedKey))
        )
        if (!cancelled) {
          setMessages(decrypted);
        }
      } catch (err) {
        console.error("Failed to load messages:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHistory();
    return () => {
      cancelled = true;
    };
  }, [selectedUser?._id, sharedKey, refreshTick]);

  // Listen for live incoming messages
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !selectedUser || !user || !sharedKey) return;

    const getId = (val) =>
      typeof val === "object" && val !== null ? val._id : val;

    const handleReceive = async (message) => {
      const senderId = String(getId(message.sender));
      const receiverId = String(getId(message.receiver));
      const currentUserId = String(user._id);
      const otherUserId = String(selectedUser._id);

      const isRelevant =
        (senderId === otherUserId && receiverId === currentUserId) ||
        (senderId === currentUserId && receiverId === otherUserId);

      if (isRelevant) {
        const decrypted = await safeDecrypt(message, sharedKey);
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(message._id))) return prev;
          return [...prev, decrypted];
        });
      }
    };

    socket.on("receiveMessage", handleReceive);

    return () => {
      socket.off("receiveMessage", handleReceive);
    };
  }, [selectedUser?._id, user?._id, sharedKey, socketConnected]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedUser?._id]);

  if (!selectedUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-white border border-line shadow-xs flex items-center justify-center mb-4 text-inkblue">
          <MessageSquare className="w-6 h-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-ink mb-2">
          One line, kept open.
        </h2>
        <p className="text-sm text-stone max-w-xs leading-relaxed">
          Select someone from the sidebar to read your history or start a new
          conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <header className="px-4 sm:px-6 py-3.5 bg-white border-b border-line flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="md:hidden p-1.5 -ml-1.5 rounded-lg text-stone hover:text-ink hover:bg-paper transition-colors cursor-pointer"
              aria-label="Back to people"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <Avatar src={selectedUser.avatar} name={selectedUser.username} size="md" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink truncate">
              @{selectedUser.username}
            </h2>
            <p className="text-[11px] text-stone">Direct message</p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border shrink-0 ${
            socketConnected
              ? "bg-note-blue border-note-blue-border text-inkblue"
              : "bg-note-coral border-note-coral-border text-stone"
          }`}
        >
          {socketConnected ? (
            <>
              <Wifi className="w-3 h-3" />
              <span className="hidden sm:inline">Live</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3" />
              <span className="hidden sm:inline">Offline</span>
            </>
          )}
        </div>
      </header>

      {/* Error toast */}
      {socketError && (
        <div className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-xl bg-note-coral border border-note-coral-border text-xs text-ink flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{socketError}</span>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        {loading ? (
          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="flex justify-start">
              <div className="h-10 w-52 bg-line/60 rounded-2xl animate-pulse" />
            </div>
            <div className="flex justify-end">
              <div className="h-10 w-44 bg-line/60 rounded-2xl animate-pulse" />
            </div>
            <div className="flex justify-start">
              <div className="h-14 w-64 bg-line/60 rounded-2xl animate-pulse" />
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12">
            <Avatar src={selectedUser.avatar} name={selectedUser.username} size="lg" />
            <p className="mt-3 text-sm font-semibold text-ink">
              @{selectedUser.username}
            </p>
            <p className="mt-1 text-xs text-stone max-w-xs">
              This is the beginning of your conversation. Say hello below.
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-1">
            {messages.map((msg, idx) => {
              const isMine = msg.sender === user._id;
              const prevMsg = messages[idx - 1];
              const nextMsg = messages[idx + 1];

              const currentDay = msg.createdAt
                ? new Date(msg.createdAt).toDateString()
                : "";
              const prevDay = prevMsg?.createdAt
                ? new Date(prevMsg.createdAt).toDateString()
                : "";
              const showDayDivider = idx === 0 || currentDay !== prevDay;

              const sameAsPrev =
                !showDayDivider && prevMsg?.sender === msg.sender;
              const sameAsNext =
                nextMsg &&
                nextMsg.sender === msg.sender &&
                new Date(nextMsg.createdAt).toDateString() === currentDay;

              return (
                <div key={msg._id || idx}>
                  {showDayDivider && msg.createdAt && (
                    <div className="flex items-center justify-center my-5">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-stone bg-white border border-line px-3 py-1 rounded-full">
                        {formatDayLabel(msg.createdAt)}
                      </span>
                    </div>
                  )}

                  <div
                    className={`flex ${isMine ? "justify-end" : "justify-start"} ${
                      sameAsPrev ? "mt-0.5" : "mt-3"
                    }`}
                  >
                    <div
                      className={`max-w-[78%] sm:max-w-[68%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                        isMine
                          ? "bg-ink text-paper rounded-2xl rounded-br-sm"
                          : "bg-white border border-line text-ink rounded-2xl rounded-bl-sm shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
                      }`}
                    >
                      <p>{msg.content}</p>
                      {!sameAsNext && msg.createdAt && (
                        <p
                          className={`mt-1 text-[10px] font-mono ${
                            isMine ? "text-paper/60 text-right" : "text-stone/70"
                          }`}
                        >
                          {formatTime(msg.createdAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <MessageInput
        selectedUser={selectedUser}
        sharedKey={sharedKey}
        disabled={!socketConnected || !sharedKey}
      />
    </div>
  );
}

export default ChatWindow;
