import { useState } from "react";
import UserList from "../components/UserList.jsx";
import ChatWindow from "../components/ChatWindow.jsx";

function Chat() {
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <UserList onSelectUser={setSelectedUser} selectedUserId={selectedUser?._id} />
      <div style={{ flex: 1 }}>
        <ChatWindow selectedUser={selectedUser} />
      </div>
    </div>
  );
}

export default Chat;