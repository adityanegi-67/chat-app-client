import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, LogOut, Users, RefreshCw } from "lucide-react";
import axiosInstance from "../api/axios.jsx";
import { useAuth } from "../context/authContext.jsx";
import Avatar from "./Avatar.jsx";

function UserList({ onSelectUser, selectedUserId }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axiosInstance.get("/users");
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Could not load people.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    axiosInstance
      .get("/users")
      .then((res) => {
        if (!cancelled) setUsers(res.data.data || []);
      })
      .catch((err) => {
        console.error("Failed to fetch users:", err);
        if (!cancelled) setError("Could not load people.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.username?.toLowerCase().includes(q));
  }, [users, query]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="px-5 py-4 border-b border-line flex items-center justify-between">
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-ink hover:text-inkblue transition-colors"
        >
          ChatUp
        </Link>
        <button
          type="button"
          onClick={fetchUsers}
          title="Refresh people"
          className="p-1.5 rounded-lg text-stone hover:text-ink hover:bg-paper transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pt-3 pb-2">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-stone/70 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people..."
            className="w-full pl-9 pr-8 py-2 bg-paper border border-line rounded-xl text-sm text-ink placeholder:text-stone/60 focus:outline-none focus:border-inkblue focus:bg-white transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 text-stone hover:text-ink cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Section label */}
      <div className="px-5 py-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-stone">
          People
        </span>
        {!loading && (
          <span className="font-mono text-[10px] text-stone/70">
            {filteredUsers.length}
          </span>
        )}
      </div>

      {/* User list */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
        {loading ? (
          <div className="space-y-2 px-2 pt-1">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex items-center gap-3 p-2.5 rounded-xl animate-pulse"
              >
                <div className="w-10 h-10 rounded-full bg-line/70 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-28 bg-line/70 rounded" />
                  <div className="h-2.5 w-16 bg-line/50 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mx-2 mt-2 p-4 rounded-xl bg-note-coral border border-note-coral-border text-xs text-ink space-y-2">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchUsers}
              className="font-semibold underline cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <div className="w-10 h-10 rounded-full bg-paper border border-line flex items-center justify-center mx-auto mb-3 text-stone">
              <Users className="w-4 h-4" />
            </div>
            <p className="text-sm font-medium text-ink mb-1">
              {query ? "No matches found" : "No other users yet"}
            </p>
            <p className="text-xs text-stone">
              {query
                ? `Nobody named "${query}"`
                : "New people will appear here once they join."}
            </p>
          </div>
        ) : (
          filteredUsers.map((u) => {
            const isSelected = selectedUserId === u._id;
            return (
              <button
                key={u._id}
                type="button"
                onClick={() => onSelectUser(u)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-note-blue border-note-blue-border shadow-xs"
                    : "bg-transparent border-transparent hover:bg-paper"
                }`}
              >
                <Avatar src={u.avatar} name={u.username} size="md" />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold truncate ${
                      isSelected ? "text-inkblue" : "text-ink"
                    }`}
                  >
                    @{u.username}
                  </p>
                  <p className="text-xs text-stone truncate">
                    Tap to open conversation
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Current user footer */}
      {user && (
        <div className="px-4 py-3 border-t border-line bg-paper/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar src={user.avatar} name={user.username} size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink truncate">
                @{user.username}
              </p>
              <p className="text-[11px] text-stone truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-2 rounded-lg text-stone hover:text-ink hover:bg-white border border-transparent hover:border-line transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default UserList;
