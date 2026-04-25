import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";

const Logo = () => (
  <svg width="24" height="24" viewBox="0 0 120 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z" />
    <path d="M55 15 H 70 V 85 H 55 V 15 Z" />
    <path d="M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z" />
  </svg>
);

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const hasNoSpaces = password.length > 0 && !/\s/.test(password);
  const hasEightChars = password.length >= 8;
  const isValid = isSignUp 
    ? fullName.trim() && username.trim() && hasNoSpaces && hasEightChars
    : username.trim() && password.length > 0;

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
      if (isValid) {
        setError("");
        setIsTransitioning(true);
        localStorage.setItem("vylu_username", username);
        setTimeout(() => {
          navigate("/app");
        }, 3000);
      }
    } else {
      if ((username === "Jelly" && password === "JellyTest") || (username === "Joanna" && password === "DemoTest")) {
        setError("");
        setIsTransitioning(true);
        localStorage.setItem("vylu_username", username);
        setTimeout(() => {
          navigate("/app");
        }, 3000);
      } else {
        setError("Invalid credentials. Try Jelly / JellyTest or Joanna / DemoTest");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col font-sans text-white relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#8697F7]/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Top Left Logo */}
      <div className="absolute top-8 left-8 flex items-center gap-2 z-20">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-white shadow-[0_0_15px_rgba(255,255,255,0.05)]">
          <Logo />
        </div>
        <span className="text-sm font-black tracking-widest text-white uppercase">VYLU</span>
      </div>

      <AnimatePresence mode="wait">
        {isTransitioning ? (
          <motion.div
            key="transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#050505]"
          >
            {/* Clean minimal loader */}
            <div className="flex flex-col items-center justify-center gap-6">
              <div className="relative flex items-center justify-center w-24 h-24">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-t-2 border-r-2 border-[#8697F7] opacity-80"
                />
                <motion.div 
                  animate={{ rotate: -360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-4 rounded-full border-b-2 border-l-2 border-white/50"
                />
                <Logo />
              </div>
              <motion.h2 
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="text-sm font-bold tracking-widest uppercase text-white/80"
              >
                Entering Vault...
              </motion.h2>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex flex-col items-center justify-center w-full max-w-md mx-auto z-10 px-4"
          >
            <div className="w-full p-8 bg-[#111111] border border-white/5 rounded-[2rem] shadow-2xl">
              <div className="flex flex-col items-center mb-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white mb-4">
                  <Logo />
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  VYLU
                </h1>
              </div>

              <form onSubmit={handleAuth} className="flex flex-col gap-4">
                {isSignUp && (
                  <div className="relative">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      onFocus={() => setFocusedInput("fullName")}
                      onBlur={() => setFocusedInput(null)}
                      className="w-full bg-[#1A1A1A] border border-transparent rounded-xl px-4 py-3.5 text-sm outline-none focus:border-[#8697F7] transition-all text-white placeholder:text-zinc-500"
                      placeholder="Full Name"
                      required={isSignUp}
                    />
                  </div>
                )}

                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onFocus={() => setFocusedInput("username")}
                    onBlur={() => setFocusedInput(null)}
                    className="w-full bg-[#1A1A1A] border border-transparent rounded-xl px-4 py-3.5 text-sm outline-none focus:border-[#8697F7] transition-all text-white placeholder:text-zinc-500"
                    placeholder="Username or Email"
                    required
                  />
                </div>

                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedInput("password")}
                    onBlur={() => setFocusedInput(null)}
                    className="w-full bg-[#1A1A1A] border border-transparent rounded-xl px-4 py-3.5 text-sm outline-none focus:border-[#8697F7] transition-all text-white placeholder:text-zinc-500"
                    placeholder="Password"
                    required
                  />
                </div>

                {isSignUp && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    <div className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border ${hasNoSpaces ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-zinc-800/50 text-zinc-500 border-zinc-700/50'}`}>
                      No Spaces
                    </div>
                    <div className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border ${hasEightChars ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-zinc-800/50 text-zinc-500 border-zinc-700/50'}`}>
                      8+ Characters
                    </div>
                  </div>
                )}

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm text-center mt-2"
                  >
                    {error}
                  </motion.div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={!isValid}
                  className="w-full bg-[#2A2A2A] hover:bg-[#333333] text-white font-medium px-4 py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 border border-white/5"
                >
                  {isSignUp ? "Sign up" : "Sign in"}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  className="w-full bg-[#2A2A2A] hover:bg-[#333333] text-white font-medium px-4 py-3.5 rounded-xl transition-all border border-white/5 flex items-center justify-center gap-3"
                >
                  <GoogleIcon />
                  Continue with Google
                </motion.button>

                <div className="text-center mt-4">
                  <p className="text-sm text-zinc-400">
                    {isSignUp ? "Already have an account? " : "Don't have an account? "}
                    <button 
                      type="button" 
                      onClick={() => {
                        setIsSignUp(!isSignUp);
                        setError("");
                      }} 
                      className="text-white hover:underline"
                    >
                      {isSignUp ? "Sign in" : "Sign up, it's free!"}
                    </button>
                  </p>
                </div>
              </form>
            </div>

            {/* Social Proof */}
            <div className="mt-12 text-center">
              <p className="text-zinc-400 text-sm mb-4">
                Join <span className="text-white font-semibold">thousands</span> of students who are already using VYLU.
              </p>
              <div className="flex justify-center -space-x-2">
                <img className="w-8 h-8 rounded-full border-2 border-[#050505]" src="https://i.pravatar.cc/100?img=1" alt="User" />
                <img className="w-8 h-8 rounded-full border-2 border-[#050505]" src="https://i.pravatar.cc/100?img=2" alt="User" />
                <img className="w-8 h-8 rounded-full border-2 border-[#050505]" src="https://i.pravatar.cc/100?img=3" alt="User" />
                <img className="w-8 h-8 rounded-full border-2 border-[#050505]" src="https://i.pravatar.cc/100?img=4" alt="User" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="absolute bottom-8 left-0 w-full flex justify-center items-center gap-4 sm:gap-6 text-[10px] sm:text-xs font-medium text-zinc-600 z-10">
        <span className="hover:text-zinc-400 transition-colors cursor-pointer">VYLU Learning</span>
        <span>|</span>
        <span className="hover:text-zinc-400 transition-colors cursor-pointer">Privacy</span>
        <span>|</span>
        <span className="hover:text-zinc-400 transition-colors cursor-pointer">Terms</span>
      </div>
    </div>
  );
}
