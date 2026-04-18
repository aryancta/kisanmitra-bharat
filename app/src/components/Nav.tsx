"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, MessageCircle, BarChart3, Workflow, BookOpen, Settings } from "lucide-react";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/metrics", label: "Metrics", icon: BarChart3 },
  { href: "/architecture", label: "Architecture", icon: Workflow },
  { href: "/sources", label: "Sources", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-kisan-600 to-emerald-500 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-deva text-[15px] font-semibold text-kisan-800">
              किसानमित्र भारत
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
              KisanMitra Bharat
            </span>
          </div>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname?.startsWith(l.href + "/");
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-kisan-50 text-kisan-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/chat"
            className="rounded-lg bg-kisan-700 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-kisan-800 transition"
          >
            Start Chatting →
          </Link>
        </div>
      </div>
      {/* Mobile nav */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-emerald-100 px-2 py-1.5 md:hidden">
        {LINKS.map((l) => {
          const active = pathname === l.href || pathname?.startsWith(l.href + "/");
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap",
                active ? "bg-kisan-50 text-kisan-800" : "text-slate-600"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
