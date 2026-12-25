import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Loader2, LogOut } from "lucide-react";
import axiosInstance from "../api/axios.jsx";
import { useAuth } from "../context/authContext.jsx";

function SetUsername() {
  const [username, setUsernameInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();

  useEffect(() => {
    if (user?.username) {
      navigate("/chat", { replace: true });
    }
  }, [user, navigate]);

  const trimmed = username.trim().toLowerCase();
  const isValidLength = trimmed.length >= 3 && trimmed.length <= 20;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidLength) {
      setError("Username must be between 3 and 20 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await axiosInstance.patch("/users/username", {
        username: trimmed,
      });
      const updatedUser = res.data.data?.user || res.data.data;

      const token = localStorage.getItem("token");
      login(token, updatedUser);

      navigate("/chat", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper relative flex flex-col justify-between px-6 py-8 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#18181b 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <header className="max-w-5xl mx-auto w-full relative z-10 flex items-center justify-between">
        <span className="font-display text-xl font-bold tracking-tight text-ink">
          ChatUp
        </span>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone hover:text-ink transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center py-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-md bg-white border border-line rounded-2xl p-8 sm:p-10 shadow-[0_12px_40px_rgba(24,24,27,0.06)]"
        >
          {user && (
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-line">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.email}
                  className="w-10 h-10 rounded-full object-cover border border-line"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-note-blue border border-note-blue-border flex items-center justify-center font-mono text-sm font-medium text-inkblue">
                  {user.email?.[0]?.toUpperCase() || "?"}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-mono text-stone uppercase tracking-wider">
                  Signed in as
                </p>
                <p className="text-sm font-medium text-ink truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          <h1 className="font-display text-3xl font-bold text-ink leading-tight mb-2">
            Pick your handle
          </h1>
          <p className="text-sm text-stone leading-relaxed mb-6">
            This is how other people will find and recognize you on ChatUp.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-mono uppercase tracking-wider text-stone mb-2"
              >
                Username
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-stone font-mono text-sm select-none">
                  @
                </span>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="yourname"
                  minLength={3}
                  maxLength={20}
                  autoFocus
                  required
                  className="w-full pl-8 pr-4 py-3 bg-paper border border-line rounded-xl text-sm text-ink placeholder:text-stone/50 focus:outline-none focus:border-inkblue focus:bg-white transition-colors"
                />
              </div>
              <div className="flex items-center justify-between mt-1.5 text-[11px] text-stone">
                <span>3–20 characters, stored in lowercase</span>
                <span className="font-mono">{trimmed.length}/20</span>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-note-coral border border-note-coral-border px-4 py-3 text-xs text-ink">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isValidLength}
              className="w-full inline-flex items-center justify-center gap-2 bg-ink text-paper text-sm font-semibold py-3 px-6 rounded-full hover:bg-inkblue disabled:opacity-45 disabled:hover:bg-ink transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Continue to chat
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </main>

      <footer className="text-center text-xs text-stone/60 relative z-10">
        You&apos;re one step away.
      </footer>
    </div>
  );
}

export default SetUsername;
