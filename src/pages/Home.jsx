import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useAuth } from "../context/authContext.jsx";

function StickyNote({
  sender,
  message,
  rotate,
  delay = 0,
  className,
  colorClass = "bg-white",
  borderClass,
  labelClass,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, rotate: rotate - 2 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
      className={`absolute ${className} ${colorClass} border ${borderClass} px-4 py-3 rounded-sm shadow-[3px_4px_0_rgba(24,24,27,0.08)] max-w-[190px]`}
    >
      <p className={`font-mono text-[10px] tracking-wider mb-1 ${labelClass}`}>
        {sender}
      </p>
      <p className="text-sm text-ink leading-snug">{message}</p>
    </motion.div>
  );
}

function WavyUnderline() {
  return (
    <svg width="200" height="25" className="mb-4" aria-hidden="true">
      <path
        d="M2 8 Q 35 2 70 8 T 138 8"
        stroke="var(--color-inkblue)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HandArrow() {
  return (
    <svg width="60" height="34" className="mb-0.5" aria-hidden="true">
      <path
        d="M2 4 Q 20 30 55 20"
        stroke="var(--color-inkblue)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M46 14 L57 20 L47 26"
        stroke="var(--color-inkblue)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handlePrimaryAction = () => {
    if (!user) {
      navigate("/login");
    } else if (!user.username) {
      navigate("/set-username");
    } else {
      navigate("/chat");
    }
  };

  return (
    <div className="min-h-screen bg-paper relative overflow-hidden flex flex-col">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#18181b 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <nav className="flex items-center justify-between px-6 md:px-8 py-6 max-w-5xl mx-auto w-full relative z-10">
        <span className="font-display text-2xl font-bold tracking-tight text-ink">
          ChatUp
        </span>
        <button
          onClick={handlePrimaryAction}
          className="text-sm font-medium text-ink hover:text-inkblue transition-colors cursor-pointer px-3 py-1.5 rounded-full hover:bg-line/40"
        >
          {user ? "Open chat" : "Sign in"}
        </button>
      </nav>

      <main className="relative max-w-5xl mx-auto w-full px-6 md:px-16 pt-10 md:pt-16 pb-24 flex-1 flex items-center">
        <StickyNote
          sender="SHADOW"
          message="did you see the thing i sent"
          rotate={4}
          delay={0.15}
          className="hidden md:block top-10 right-12"
          colorClass="bg-white"
          borderClass="border-line"
          labelClass="text-stone/70"
        />
        <StickyNote
          sender="YOU"
          message="yeah, give me a sec"
          rotate={-3}
          delay={0.28}
          className="hidden md:block top-38 right-32"
          colorClass="bg-note-blue"
          borderClass="border-note-blue-border"
          labelClass="text-inkblue"
        />
        <StickyNote
          sender="SHADOW"
          message="no rush"
          rotate={2}
          delay={0.4}
          className="hidden md:block top-66 right-8"
          colorClass="bg-note-coral"
          borderClass="border-note-coral-border"
          labelClass="text-stone"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-md relative z-10"
        >
          <h1 className="font-display text-4xl sm:text-5xl md:text-[54px] font-bold text-ink leading-[1.05] mb-1">
            One line,
            <br />
            kept open.
          </h1>
          <WavyUnderline />

          <p className="text-stone text-base leading-relaxed mb-5 max-w-sm">
            Just you and one other person. No feed, no noise — ChatUp is a
            quieter place to talk.
          </p>

          <p className="text-ink text-base mb-8">
            <span className="line-through text-stone/50">ShutUp.</span>{" "}
            <span className="font-semibold">ChatUp is free.</span>
          </p>

          <div className="flex items-end gap-3">
            <button
              onClick={handlePrimaryAction}
              className="bg-ink text-paper text-sm font-semibold px-7 py-3.5 rounded-full hover:bg-inkblue transition-colors cursor-pointer shadow-sm"
            >
              {user ? "Go to your chats" : "Get started"}
            </button>
            <HandArrow />
          </div>
        </motion.div>
      </main>

      <footer className="text-center text-xs text-stone/60 py-8 relative z-10">
        Built as a MERN + Socket.IO project.
      </footer>
    </div>
  );
}

export default Home;
