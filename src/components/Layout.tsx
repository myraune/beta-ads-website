import React, { useState, useCallback } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { FinalFooter, FinalNav } from "./home-final/FinalChrome";
import { useKonamiCode } from "@/hooks/useEasterEggs";

export const Layout: React.FC = () => {
  const [partyMode, setPartyMode] = useState(false);

  const activateParty = useCallback(() => {
    setPartyMode(true);
    // Auto-disable after 5 seconds
    setTimeout(() => setPartyMode(false), 5000);
  }, []);

  useKonamiCode(activateParty);

  // The homepage ("/", src/components/home-final) renders the same nav and footer
  // inside its own .bf root, so Layout only adds them on the other routes.
  const { pathname } = useLocation();
  if (pathname === "/") {
    return (
      <>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[300] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-background focus:text-foreground focus:border focus:border-border focus:shadow-lg focus:text-sm focus:font-medium"
        >
          Skip to main content
        </a>
        <Outlet />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background relative" style={{ overflowX: 'clip' }}>
      {/* Skip to main content - accessibility: lets keyboard users bypass the navbar */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[300] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-background focus:text-foreground focus:border focus:border-border focus:shadow-lg focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>
      <div className="bf site-nav">
        <FinalNav />
      </div>
      <main id="main-content" className="relative z-10" key={pathname}>
        <Outlet />
      </main>
      <div className="bf site-foot">
        <FinalFooter />
      </div>

      {/* Konami code easter egg - party mode overlay */}
      {partyMode && (
        <div className="fixed inset-0 z-[200] pointer-events-none overflow-hidden">
          {/* Confetti-like particles */}
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 rounded-full animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                backgroundColor: [
                  "#E05159",
                  "#5adbb5",
                  "#FFD700",
                  "#7B61FF",
                  "#FF6B6B",
                  "#4ECDC4",
                ][i % 6],
                animationDuration: `${1 + Math.random() * 2}s`,
                animationDelay: `${Math.random() * 0.5}s`,
                opacity: 0.8,
              }}
            />
          ))}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl font-bold text-white drop-shadow-lg animate-bounce" style={{ textShadow: '0 0 40px rgba(224,81,89,0.8)' }}>
              GG! 🎮
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
