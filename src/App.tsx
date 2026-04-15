import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Globe, Link as LinkIcon, ArrowRight, Loader2, Info, Sparkles, ExternalLink, ChevronRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { searchWithGemini } from "./services/gemini";
import { SearchResult } from "./types";

export default function App() {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isShareSuccess, setIsShareSuccess] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Handle URL query parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      setQuery(q);
      // We need to wait for the component to be ready or just call handleSearch with the query
      const triggerSearch = async () => {
        setIsSearching(true);
        setError(null);
        setHasSearched(true);
        try {
          const data = await searchWithGemini(q);
          setResult(data);
        } catch (err) {
          setError("Failed to fetch results. Please try again.");
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      };
      triggerSearch();
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);
    setHasSearched(true);
    
    // Update URL without reloading
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set("q", query);
    window.history.pushState({}, "", newUrl);
    
    try {
      const data = await searchWithGemini(query);
      setResult(data);
    } catch (err) {
      setError("Failed to fetch results. Please try again.");
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: "InsightSearch Result",
      text: `Check out this search result for: ${query}`,
      url: shareUrl,
    };

    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setIsShareSuccess(true);
        setTimeout(() => setIsShareSuccess(false), 2000);
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  useEffect(() => {
    if (result && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [result]);

  const suggestedQueries = [
    "How does quantum computing work?",
    "Latest breakthroughs in fusion energy",
    "History of the Renaissance in 5 minutes",
    "Best practices for React 19",
  ];

  return (
    <div className="min-h-screen bg-app-bg text-white selection:bg-accent/20 selection:text-accent font-sans flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-app-bg/80 backdrop-blur-md border-b border-border">
        <div className="max-w-[1440px] mx-auto px-12 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => {
            setHasSearched(false);
            setResult(null);
            setQuery("");
          }}>
            <span className="font-light text-sm tracking-[0.3em] uppercase text-accent">InsightSearch</span>
          </div>
          
          {hasSearched && (
            <div className="hidden md:block text-xs text-text-muted bg-white/5 px-4 py-2 rounded border border-border">
              Query: {query}
            </div>
          )}

          <div className="flex items-center gap-6">
            <Button 
              onClick={() => {
                setHasSearched(false);
                setResult(null);
                setQuery("");
              }}
              className="rounded-full bg-accent hover:bg-accent/90 text-black text-[11px] font-bold uppercase tracking-widest px-6 h-9"
            >
              New Search
            </Button>
          </div>
        </div>
      </header>

      <main className={`flex-1 flex flex-col ${hasSearched ? 'pt-20' : 'pt-32'} transition-all duration-500`}>
        {!hasSearched ? (
          <div className="max-w-3xl mx-auto w-full px-4 mt-20 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h1 className="text-5xl sm:text-6xl font-serif font-light tracking-tight mb-6 text-white">
                Search with <span className="italic text-accent">Intelligence</span>.
              </h1>
              <p className="text-lg text-text-muted max-w-xl mx-auto font-light">
                Direct answers, synthesized summaries, and verified sources.
              </p>
            </motion.div>

            <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-text-dim group-focus-within:text-accent transition-colors" />
              </div>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask anything..."
                className="w-full h-16 pl-12 pr-32 rounded-lg border-border bg-pane-bg focus:border-accent focus:ring-0 text-lg transition-all shadow-2xl"
              />
              <div className="absolute inset-y-3 right-3 flex items-center">
                <Button 
                  type="submit" 
                  disabled={isSearching || !query.trim()}
                  className="h-10 px-6 rounded bg-accent hover:bg-accent/90 text-black font-bold uppercase text-[10px] tracking-widest transition-all"
                >
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Search"
                  )}
                </Button>
              </div>
            </form>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-12 flex flex-wrap justify-center gap-3"
            >
              {suggestedQueries.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setQuery(q);
                    setTimeout(() => handleSearch(), 0);
                  }}
                  className="px-5 py-2 rounded border border-border bg-pane-bg text-xs text-text-muted hover:border-accent hover:text-accent transition-all uppercase tracking-widest"
                >
                  {q}
                </button>
              ))}
            </motion.div>
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_380px] h-full overflow-hidden">
            {/* Answer Pane */}
            <div className="overflow-y-auto border-r border-border custom-scrollbar">
              <div className="max-w-4xl mx-auto px-12 py-16">
                <AnimatePresence mode="wait">
                  {isSearching ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-8"
                    >
                      <div className="space-y-4">
                        <span className="text-[11px] uppercase tracking-[0.2em] text-accent font-bold">Synthesis</span>
                        <Skeleton className="h-12 w-3/4 bg-white/5" />
                        <div className="space-y-3 pt-4">
                          <Skeleton className="h-4 w-full bg-white/5" />
                          <Skeleton className="h-4 w-full bg-white/5" />
                          <Skeleton className="h-4 w-2/3 bg-white/5" />
                        </div>
                      </div>
                    </motion.div>
                  ) : error ? (
                    <motion.div
                      key="error"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-6 bg-red-950/20 border border-red-900/30 rounded text-red-400 flex items-center gap-3"
                    >
                      <Info className="w-5 h-5" />
                      <p>{error}</p>
                    </motion.div>
                  ) : result ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8"
                      ref={scrollRef}
                    >
                      <div>
                        <span className="text-[11px] uppercase tracking-[0.2em] text-accent font-bold block mb-6">Synthesis</span>
                        <div className="font-serif text-2xl sm:text-3xl leading-snug text-white mb-8 markdown-body">
                          <ReactMarkdown>{result.answer}</ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

            {/* Sources Pane */}
            <aside className="bg-pane-bg overflow-y-auto custom-scrollbar border-l border-border">
              <div className="p-10">
                <span className="text-[11px] uppercase tracking-[0.2em] text-accent font-bold block mb-8">Relevant Sources</span>
                
                <div className="space-y-4">
                  {isSearching ? (
                    Array(4).fill(0).map((_, i) => (
                      <Skeleton key={i} className="h-32 w-full bg-white/5 rounded" />
                    ))
                  ) : result?.sources.map((source, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <a 
                        href={source.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block p-5 bg-card-bg border border-card-border rounded hover:border-accent/30 transition-all group"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-[10px] font-bold text-accent uppercase tracking-widest">
                            {new URL(source.url).hostname}
                          </span>
                          <ExternalLink className="w-3 h-3 text-text-dim group-hover:text-accent transition-colors" />
                        </div>
                        <h3 className="font-medium text-sm mb-2 text-white group-hover:text-accent transition-colors line-clamp-2">
                          {source.title}
                        </h3>
                        <p className="text-xs text-text-muted line-clamp-3 leading-relaxed font-light">
                          {source.snippet}
                        </p>
                      </a>
                    </motion.div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-app-bg border-t border-border py-6 px-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-text-dim">
        <div className="flex items-center gap-4">
          <span>Derived from verified sources</span>
          <span className="w-1 h-1 rounded-full bg-text-dim" />
          <span>Last updated {new Date().toLocaleDateString()}</span>
          <span className="w-1 h-1 rounded-full bg-text-dim" />
          <span>Dmitry Koshelenko</span>
        </div>
        <div className="flex items-center gap-6">
          <button 
            onClick={handleShare}
            className="hover:text-accent transition-colors flex items-center gap-2"
          >
            {isShareSuccess ? "Link Copied!" : "Share"}
          </button>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}} />
    </div>
  );
}
