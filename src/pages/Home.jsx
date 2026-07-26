import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

function StickyNote({ sender, message, rotate, className, colorClass, borderClass, labelClass }) {
  return (
    <div
      className={`absolute ${className} bg-blue border ${borderClass} px-4 py-3 rounded-sm shadow-[2px_3px_0_var(--tw-shadow-color)] max-w-[170px] ${colorClass}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <p className={`font-mono text-[10px] mb-1 ${labelClass}`}>{sender}</p>
      <p className="text-sm text-ink">{message}</p>
    </div>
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

  return (
    <div className="min-h-screen bg-paper relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(black 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      <nav className="flex items-center justify-between px-8 py-6 max-w-5xl mx-auto w-full relative z-10">
        <span className="font-display text-xl font-bold text-ink">ChatUp</span>
        <button
          onClick={() => navigate("/login")}
          className="text-sm font-medium text-ink hover:text-inkblue transition-colors"
        >
          Sign in
        </button>
      </nav>

      <main className="relative max-w-5xl mx-auto w-full px-6 md:px-16 pt-10 pb-24 min-h-[480px]">
        <StickyNote
          sender="SHADOW"
          message="did you see the thing i sent"
          rotate={4}
          className="hidden md:block top-4 right-8"
          colorClass=""
          borderClass="border-line"
          labelClass="text-stone/70"
        />
        <StickyNote
          sender="YOU"
          message="yeah, give me a sec"
          rotate={-3}
          className="hidden md:block top-32 right-24 bg-note-blue"
          colorClass="bg-note-blue"
          borderClass="border-note-blue-border"
          labelClass="text-inkblue"
        />
        <StickyNote
          sender="SHADOW"
          message="no rush"
          rotate={2}
          className="hidden md:block top-60 right-4 bg-note-coral"
          colorClass="bg-note-coral"
          borderClass="border-note-coral-border"
          labelClass="text-stone"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-sm relative z-10"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold text-ink leading-[1.05] mb-1">
            One line,
            <br />
            kept open.
          </h1>
          <WavyUnderline />

          <p className="text-stone text-sm md:text-base leading-relaxed mb-4 max-w-xs">
            Just you and one other person. No feed, no noise — ChatUp is a
            quieter place to talk.
          </p>

          <p className="text-ink text-base mb-7">
            <span className="line-through text-stone/50">ShutUp.</span>{" "}
            <span className="font-bold">ChatUp is free.</span>
          </p>

          <div className="flex items-end gap-3">
            <button
              onClick={() => navigate("/login")}
              className="bg-ink text-paper text-sm font-semibold px-7 py-3 rounded-full hover:bg-stone transition-colors"
            >
              Get started
            </button>
            <HandArrow />
          </div>
        </motion.div>
      </main>

      <footer className="text-center text-xs text-stone/60 py-8 relative z-10">
        Built as a MERN + Socket.IO learning project.
      </footer>
    </div>
  );
}

export default Home;