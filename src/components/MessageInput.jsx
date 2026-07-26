import { useState } from "react";
import { getSocket } from "../socket/socket.js";

function MessageInput({ selectedUser }) {
  const [content, setContent] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    const socket = getSocket();
    socket.emit("sendMessage", {
      receiverId: selectedUser._id,
      content,
    });

    setContent("");
  };

  return (
    <form onSubmit={handleSend} style={{ display: "flex", gap: "8px", padding: "10px" }}>
      <input
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Type a message..."
        style={{ flex: 1, padding: "8px" }}
      />
      <button type="submit">Send</button>
    </form>
  );
}

export default MessageInput;