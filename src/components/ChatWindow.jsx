import { useState, useEffect } from "react";
import axiosInstance from "../api/axios";
import { getSocket } from "../socket/socket";
import { useAuth } from "../context/authContext";
import MessageInput from "./MessageInput.jsx"

function ChatWindow({ selectedUser }) {
  const [messages, setMessages] = useState([]);
  const { user } = useAuth();

  // Load history whenever the selected user changes
  useEffect(() => {
    if (!selectedUser) return;

    const fetchHistory = async () => {
      try {
        const res = await axiosInstance.get(`/messages/${selectedUser._id}`);
        setMessages(res.data.data);
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    };

    fetchHistory();
  }, [selectedUser]);

  // Listen for live incoming messages
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleReceive = (message) => {
      const isRelevant =
        (message.sender === selectedUser?._id || message.receiver === selectedUser?._id);
      if (isRelevant) {
        setMessages((prev) => [...prev, message]);
      }
    };

    socket.on("receiveMessage", handleReceive);

    return () => {
      socket.off("receiveMessage", handleReceive);
    };
  }, [selectedUser]);

  if (!selectedUser) {
    return <p style={{ padding: "20px" }}>Select a user to start chatting</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "10px" }}>
      <h3>Chatting with: {selectedUser.username}</h3>
      <div style={{ flex: 1, overflowY: "auto", border: "1px solid #444", padding: "10px" }}>
        {messages.map((msg) => (
          <div key={msg._id} style={{ textAlign: msg.sender === user._id ? "right" : "left", margin: "5px 0" }}>
            <span style={{ padding: "5px 10px", background: "#333", borderRadius: "6px", display: "inline-block" }}>
              {msg.content}
            </span>
          </div>
        ))}
      </div>
      <MessageInput selectedUser={selectedUser} />
    </div>
  );;
}

export default ChatWindow;