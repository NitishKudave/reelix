"use client";

import { useState } from "react";
import { Download, Link as LinkIcon, Loader2, CheckCircle, AlertCircle, Sparkles, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ url_list?: string[] } | null>(null);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.includes("instagram.com")) {
      setError("Please enter a valid Instagram URL.");
      return;
    }
    
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch video. Instagram might have blocked the request.");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (videoUrl: string) => {
    window.location.href = `/api/proxy?url=${encodeURIComponent(videoUrl)}`;
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030014] text-white font-[family-name:var(--font-sans)] flex flex-col items-center justify-between">
      
      {/* Animated Background Gradients */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-700/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-fuchsia-600/20 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[40%] left-[50%] translate-x-[-50%] w-[60%] h-[20%] rounded-full bg-indigo-600/10 blur-[100px]" />
      </div>

      <div className="relative z-10 flex-grow flex flex-col items-center justify-center w-full px-4 py-20 max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center w-full"
        >
          {/* Logo / Brand Name */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-600 shadow-[0_0_30px_rgba(217,70,239,0.4)]">
              <Sparkles className="w-6 h-6 text-white" />
              <div className="absolute inset-0 rounded-2xl ring-1 ring-white/20" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Reelix<span className="text-fuchsia-400">.</span>
            </h1>
          </div>

          <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            Download at <br className="hidden md:block" /> Light Speed
          </h2>
          <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            The fastest, most elegant way to save Instagram Reels and Videos directly to your device in original quality.
          </p>

          {/* Main Card */}
          <motion.div 
            className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2rem] p-4 md:p-8 shadow-2xl shadow-black/50"
            whileHover={{ borderColor: "rgba(255,255,255,0.15)" }}
            transition={{ duration: 0.3 }}
          >
            <form onSubmit={handleFetch} className="relative group flex flex-col md:flex-row gap-4">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <LinkIcon className="h-5 w-5 text-slate-500 group-focus-within:text-fuchsia-400 transition-colors" />
                </div>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste Instagram link here..."
                  className="w-full bg-black/40 border border-white/5 text-white rounded-2xl py-5 pl-14 pr-6 outline-none focus:border-fuchsia-500/50 focus:ring-4 focus:ring-fuchsia-500/10 transition-all text-lg placeholder:text-slate-600"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading || !url}
                className="relative overflow-hidden bg-white text-black font-bold rounded-2xl px-10 py-5 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group/btn shrink-0"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Fetch Video'}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-200 to-indigo-200 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
              </button>
            </form>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-200 flex items-center justify-center gap-3 overflow-hidden"
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
                  <p className="text-sm font-medium">{error}</p>
                </motion.div>
              )}

              {result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", damping: 20, stiffness: 100 }}
                  className="mt-8 pt-8 border-t border-white/5 flex flex-col items-center"
                >
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 mb-6">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm font-bold tracking-wide uppercase">Ready for Download</span>
                  </div>
                  
                  {result.url_list && result.url_list.length > 0 && (
                    <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-white/10 mb-8 bg-black/50 relative group/video">
                      <video 
                        src={result.url_list[0]} 
                        controls 
                        className="w-full h-auto max-h-[450px] object-contain transition-transform duration-700 group-hover/video:scale-[1.02]"
                        preload="metadata"
                      />
                      <div className="absolute inset-0 pointer-events-none border border-white/10 rounded-2xl mix-blend-overlay" />
                    </div>
                  )}
                  
                  {result.url_list && result.url_list.length > 0 && (
                    <button
                      onClick={() => handleDownload(result.url_list![0])}
                      className="w-full sm:w-auto relative group/dl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-lg font-bold py-5 px-12 rounded-2xl shadow-[0_0_40px_rgba(217,70,239,0.3)] hover:shadow-[0_0_60px_rgba(217,70,239,0.5)] transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/dl:translate-y-0 transition-transform duration-300 ease-out" />
                      <Download className="w-6 h-6 relative z-10" />
                      <span className="relative z-10">Download MP4 File</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full py-8 text-center border-t border-white/5 mt-auto bg-black/20 backdrop-blur-lg">
        <p className="flex items-center justify-center gap-2 text-slate-400 text-sm font-medium">
          Designed and developed with <Heart className="w-4 h-4 text-fuchsia-500 animate-pulse" /> by <span className="text-white font-bold tracking-wide">Nitish</span>
        </p>
      </footer>
    </main>
  );
}
