"use client";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { Moon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function ThemeToast() {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevTheme = useRef<string | null>(null);

  useEffect(() => {
    // Only show when switching TO dark (not on initial render)
    if (prevTheme.current !== null && theme === "dark" && prevTheme.current !== "dark") {
      setExiting(false);
      setVisible(true);

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => dismiss(), 4000);
    }
    prevTheme.current = theme;
  }, [theme]);

  // Cleanup only on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const dismiss = () => {
    setExiting(true);
    setTimeout(() => setVisible(false), 300);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed top-6 right-6 z-[9999] max-w-sm w-full animate-in fade-in slide-in-from-top duration-300 transition-opacity ${
        exiting ? "opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="bg-neutral-900 border-2 border-neutral-700 rounded-lg shadow-lg p-4 flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5 text-yellow-400">
          <Moon size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white text-sm font-petra">Modo escuro ativado</p>
          <p className="text-neutral-400 text-xs mt-1">
            Funcionalidade em desenvolvimento — podem aparecer falhas visuais.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={dismiss}
          className="flex-shrink-0 text-neutral-400 hover:text-white bg-neutral-700 hover:bg-neutral-600 focus:ring-2 focus:ring-offset-2 focus:ring-neutral-500"
          aria-label="Fechar"
        >
          <X size={16} />
        </Button>
      </div>
    </div>
  );
}
