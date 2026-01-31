import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useGetLink } from "@/hooks/use-links";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, ExternalLink, AlertTriangle } from "lucide-react";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { motion } from "framer-motion";

export default function Redirect() {
  const [, params] = useRoute("/s/:code");
  const code = params?.code || "";
  const { data: link, isLoading, error } = useGetLink(code);
  const [timeLeft, setTimeLeft] = useState(15);
  const [canRedirect, setCanRedirect] = useState(false);

  useEffect(() => {
    if (!link) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanRedirect(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [link]);

  useEffect(() => {
    if (canRedirect && link) {
      window.location.href = link.originalUrl;
    }
  }, [canRedirect, link]);

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground animate-pulse">Finding your link...</p>
        </div>
      </div>
    );
  }

  // Error State (404)
  if (error || !link) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center space-y-6 shadow-xl border-destructive/20">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle className="w-10 h-10 text-destructive" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-display">Link Not Found</h1>
            <p className="text-muted-foreground">
              The link you are looking for doesn't exist or has been removed.
            </p>
          </div>
          <Button asChild className="w-full">
            <a href="/">Go Home</a>
          </Button>
        </Card>
      </div>
    );
  }

  // Countdown & Ads Page
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex flex-col">
      <header className="bg-background/80 backdrop-blur-md border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            <span className="text-primary">Snip</span>Link
          </div>
          <div className="text-sm font-medium text-muted-foreground">
            Wait <span className="text-foreground font-bold">{timeLeft}s</span> to continue
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl space-y-8">
        {/* Banner Ad Area */}
        <AdPlaceholder type="banner" />

        <div className="grid md:grid-cols-2 gap-8">
          {/* Main Redirect Card */}
          <Card className="p-8 shadow-lg border-primary/10 relative overflow-hidden flex flex-col justify-center text-center space-y-6 h-full">
            <div className="space-y-2 relative z-10">
              <h2 className="text-3xl font-display font-bold">
                {canRedirect ? "Redirecting..." : "Almost there!"}
              </h2>
              <p className="text-muted-foreground">
                Please wait while we prepare your destination URL.
              </p>
            </div>

            <div className="relative z-10 space-y-2">
              <div className="flex justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <span>Progress</span>
                <span>{Math.round(((15 - timeLeft) / 15) * 100)}%</span>
              </div>
              <Progress value={((15 - timeLeft) / 15) * 100} className="h-3" />
            </div>

            <div className="relative z-10 pt-4">
               {canRedirect ? (
                 <Button className="w-full" size="lg" onClick={() => window.location.href = link.originalUrl}>
                   Click if not redirected <ExternalLink className="w-4 h-4 ml-2" />
                 </Button>
               ) : (
                 <Button variant="outline" className="w-full cursor-not-allowed opacity-80" disabled size="lg">
                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                   Redirecting in {timeLeft}s...
                 </Button>
               )}
            </div>

            {/* Background decoration */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-accent/5 rounded-full blur-3xl" />
          </Card>

          {/* Native Ad Area */}
          <AdPlaceholder type="native" />
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t bg-muted/20">
        <p>You are being redirected securely by SnipLink.</p>
      </footer>
    </div>
  );
}
