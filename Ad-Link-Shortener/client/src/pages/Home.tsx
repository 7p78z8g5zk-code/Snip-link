import { useState, useEffect } from "react";
import { useCreateLink } from "@/hooks/use-links";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Link2, Copy, ArrowRight, Scissors, Sparkles, MoreVertical, History, Trash2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface HistoryItem {
  code: string;
  originalUrl: string;
  shortUrl: string;
  createdAt: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const { mutate: createLink, isPending, data: createdLink } = useCreateLink();
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("link_history");
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (createdLink) {
      const newItem: HistoryItem = {
        code: createdLink.code,
        originalUrl: createdLink.originalUrl,
        shortUrl: `${window.location.origin}/s/${createdLink.code}`,
        createdAt: new Date().toISOString(),
      };
      const updated = [newItem, ...history.filter(h => h.code !== createdLink.code)].slice(0, 50);
      setHistory(updated);
      localStorage.setItem("link_history", JSON.stringify(updated));
    }
  }, [createdLink]);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("link_history");
    toast({ title: "History cleared" });
  };

  const copyHistoryLink = (shortUrl: string) => {
    navigator.clipboard.writeText(shortUrl);
    toast({ title: "Copied!", description: "Link copied to clipboard." });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    createLink(url, {
      onSuccess: () => {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#ec4899', '#8b5cf6']
        });
        toast({
          title: "Link Shortened!",
          description: "Your link is ready to share.",
        });
      },
    });
  };

  const copyToClipboard = () => {
    if (!createdLink) return;
    const shortUrl = `${window.location.origin}/s/${createdLink.code}`;
    navigator.clipboard.writeText(shortUrl);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex flex-col relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-accent/10 blur-[100px] animate-pulse delay-1000" />
      </div>

      <header className="relative z-10 px-6 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-menu">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => setHistoryOpen(true)} data-testid="button-history">
                <History className="w-4 h-4 mr-2" />
                History
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Scissors className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">SnipLink</span>
          </div>
        </div>
      </header>

      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent side="left" className="w-[350px] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Link History
            </SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-3 overflow-y-auto max-h-[calc(100vh-150px)]">
            {history.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No links shortened yet</p>
            ) : (
              <>
                <div className="flex justify-end mb-4">
                  <Button variant="ghost" size="sm" onClick={clearHistory} data-testid="button-clear-history">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </div>
                {history.map((item) => (
                  <div key={item.code} className="p-3 rounded-lg bg-muted/50 border border-border/50 space-y-2">
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-mono text-primary flex-1 truncate">{item.shortUrl}</code>
                      <Button variant="ghost" size="icon" onClick={() => copyHistoryLink(item.shortUrl)} data-testid={`button-copy-${item.code}`}>
                        <Copy className="w-4 h-4" />
                      </Button>
                      <a href={item.shortUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon" data-testid={`button-open-${item.code}`}>
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </a>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{item.originalUrl}</p>
                    <p className="text-xs text-muted-foreground/60">{new Date(item.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-3xl text-center space-y-8"
        >
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight text-foreground">
              Make your links <br />
              <span className="text-gradient">short & sweet.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto">
              Transform long, ugly links into clean, memorable short URLs. 
              Track clicks and share with style.
            </p>
          </div>

          <Card className="glass-card p-2 md:p-3 rounded-2xl md:rounded-full shadow-2xl shadow-primary/10 border-primary/10">
            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  placeholder="Paste your long link here..." 
                  className="pl-12 h-14 rounded-xl md:rounded-full border-transparent bg-transparent text-lg focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isPending}
                />
              </div>
              <Button 
                size="lg" 
                type="submit" 
                disabled={isPending || !url}
                className="h-14 px-8 rounded-xl md:rounded-full font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
              >
                {isPending ? (
                  "Snipping..." 
                ) : (
                  <>
                    Shorten Now <Sparkles className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </Card>

          <AnimatePresence mode="wait">
            {createdLink && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                className="mt-8"
              >
                <div className="bg-card border border-border rounded-2xl p-6 shadow-xl max-w-xl mx-auto">
                  <p className="text-sm font-medium text-muted-foreground mb-3 text-left">Your shortened link:</p>
                  <div className="flex items-center gap-3 bg-muted/50 p-3 rounded-xl border border-border/50">
                    <code className="flex-1 text-lg font-mono text-primary truncate px-2">
                      {window.location.origin}/s/{createdLink.code}
                    </code>
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={copyToClipboard}
                      className="shrink-0"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <a 
                      href={`/s/${createdLink.code}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      <footer className="relative z-10 py-6 text-center text-sm text-muted-foreground/60">
        <p>&copy; {new Date().getFullYear()} SnipLink. Made for Termux.</p>
      </footer>
    </div>
  );
}
