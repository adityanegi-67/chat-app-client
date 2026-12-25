import { useState, useEffect } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import axiosInstance from "../api/axios.jsx";
import { useAuth } from "../context/authContext.jsx";
import { generateKeyPair, exportPublicKey } from "../crypto/crypto.js"
import { savePrivateKey, getPrivateKey } from "../crypto/keyStore.js"

function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate(user.username ? "/chat" : "/set-username", { replace: true });
    }
  }, [user, navigate]);

  const handleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);
    try {
      // 1. Sign in / register with Google first
      const res = await axiosInstance.post("/auth/google", {
        idToken: credentialResponse.credential,
      });

      const { token, user: loggedInUser, needsUsername } = res.data.data;

      // 2. Save auth state & token so axiosInstance sends the Bearer token
      login(token, loggedInUser);

      // 3. Check if this browser already has the user's private key
      const existingPrivateKey = await getPrivateKey(loggedInUser._id);

      if (!existingPrivateKey) {
        // Generate a new ECDH key pair for this user
        const keyPair = await generateKeyPair();
        const publicKeyStr = await exportPublicKey(keyPair.publicKey);

        // Upload the public key to MongoDB
        await axiosInstance.put("/users/public-key", {
          publicKey: publicKeyStr,
        });

        // Save the private key locally in IndexedDB
        await savePrivateKey(loggedInUser._id, keyPair.privateKey);
      }

      navigate(needsUsername ? "/set-username" : "/chat", { replace: true });
    } catch (err) {
      console.error("Login failed:", err);
      setError(
        err.response?.data?.message ||
          "Could not sign in with Google. Please try again."
      );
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
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-stone hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-ink"
        >
          ChatUp
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center py-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-md bg-white border border-line rounded-2xl p-8 sm:p-10 shadow-[0_12px_40px_rgba(24,24,27,0.06)]"
        >
          <div className="mb-8">
            <span className="inline-block font-mono text-[11px] uppercase tracking-widest text-inkblue bg-note-blue border border-note-blue-border px-2.5 py-1 rounded-full mb-4">
              Welcome back
            </span>
            <h1 className="font-display text-3xl font-bold text-ink leading-tight mb-2">
              Sign in to ChatUp
            </h1>
            <p className="text-sm text-stone leading-relaxed">
              Use your Google account to jump straight into your conversations.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            {loading ? (
              <div className="flex items-center gap-2.5 text-sm text-stone py-3">
                <Loader2 className="w-4 h-4 animate-spin text-inkblue" />
                <span>Signing you in...</span>
              </div>
            ) : (
              <div className="w-full flex justify-center">
                <GoogleLogin
                  onSuccess={handleSuccess}
                  onError={() =>
                    setError("Google sign-in was cancelled or failed.")
                  }
                  shape="pill"
                  size="large"
                  theme="outline"
                  text="continue_with"
                />
              </div>
            )}
          </div>

          {error && (
            <div className="mt-5 rounded-xl bg-note-coral border border-note-coral-border px-4 py-3 text-xs text-ink">
              {error}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-line flex items-center gap-2.5 text-xs text-stone">
            <ShieldCheck className="w-4 h-4 text-inkblue shrink-0" />
            <span>
              We only use Google to verify your identity — no passwords to
              remember.
            </span>
          </div>
        </motion.div>
      </main>

      <footer className="text-center text-xs text-stone/60 relative z-10">
        One line, kept open.
      </footer>
    </div>
  );
}

export default Login;
