"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type Toast = { id: number; title: string; kind?: "success" | "error" | "info" };
type Ctx = { push: (t: Omit<Toast, "id">) => void };

const ToastCtx = createContext<Ctx>({ push: () => {} });
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((cur) => [...cur, { id, ...t }]);
    setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = t.kind === "error" ? AlertCircle : t.kind === "info" ? Info : CheckCircle2;
            const color =
              t.kind === "error" ? "text-rose-600 bg-rose-50 border-rose-200" :
              t.kind === "info" ? "text-sky-700 bg-sky-50 border-sky-200" :
              "text-kisan-700 bg-kisan-50 border-kisan-200";
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 80 }}
                className={`pointer-events-auto flex items-start gap-2 rounded-xl border px-3.5 py-2.5 shadow-md ${color}`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="text-sm font-medium">{t.title}</div>
                <button
                  onClick={() => setToasts((cur) => cur.filter((x) => x.id !== t.id))}
                  className="ml-2 rounded p-0.5 opacity-60 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
