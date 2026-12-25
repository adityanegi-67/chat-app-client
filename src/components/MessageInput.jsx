import { useState, useRef } from "react";
import { Send } from "lucide-react";
import { getSocket } from "../socket/socket.js";

function MessageInput({ selectedUser, disabled = false }) {
  const [content, setContent] = useState("");
  const textareaRef = useRef(null);

  const sendMessage = () => {
    const trimmed = content.trim();
    if (!trimmed || disabled) return;

    const socket = getSocket();
    if (!socket) return;

    socket.emit("sendMessage", {
      receiverId: selectedUser._id,
      content: trimmed,
    });

    setContent("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleChange = (e) => {
    setContent(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
    }
  };

  const canSend = content.trim().length > 0 && !disabled;

  return (
    <form
      onSubmit={handleSubmit}
      className="px-4 sm:px-6 py-3.5 bg-white border-t border-line shrink-0"
    >
      <div className="max-w-3xl mx-auto flex items-end gap-2.5 bg-paper border border-line rounded-2xl px-3.5 py-2 focus-within:border-inkblue focus-within:bg-white transition-colors">
        <textarea
          ref={textareaRef}
          rows={1}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={
            disabled
              ? "Reconnecting to chat..."
              : `Message @${selectedUser.username}...`
          }
          className="flex-1 bg-transparent resize-none text-sm text-ink placeholder:text-stone/60 focus:outline-none py-1.5 max-h-32 leading-relaxed disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="w-9 h-9 rounded-xl bg-ink text-paper flex items-center justify-center hover:bg-inkblue disabled:opacity-30 disabled:hover:bg-ink transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
      <p className="max-w-3xl mx-auto mt-1.5 px-1 text-[10px] text-stone/60 hidden sm:block">
        Press <span className="font-mono">Enter</span> to send,{" "}
        <span className="font-mono">Shift + Enter</span> for a new line
      </p>
    </form>
  );
}

export default MessageInput;
