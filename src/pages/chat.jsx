import { useState } from "react";
import UserList from "../components/UserList.jsx";
import ChatWindow from "../components/ChatWindow.jsx";

function Chat() {
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <div className="h-dvh w-full bg-paper flex overflow-hidden">
      {/* Sidebar: always visible on md+, hidden on mobile when a chat is open */}
      <aside
        className={`${
          selectedUser ? "hidden md:flex" : "flex"
        } w-full md:w-80 lg:w-[340px] shrink-0 flex-col border-r border-line bg-white`}
      >
        <UserList
          onSelectUser={setSelectedUser}
          selectedUserId={selectedUser?._id}
        />
      </aside>

      {/* Main chat pane: always visible on md+, hidden on mobile when no chat is selected */}
      <main
        className={`${
          selectedUser ? "flex" : "hidden md:flex"
        } flex-1 flex-col min-w-0 bg-paper`}
      >
        <ChatWindow
          selectedUser={selectedUser}
          onBack={() => setSelectedUser(null)}
        />
      </main>
    </div>
  );
}

export default Chat;
