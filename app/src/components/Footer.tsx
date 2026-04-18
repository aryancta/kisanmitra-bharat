import Link from "next/link";
import { Github, Database } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-emerald-100 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="font-deva text-base font-semibold text-kisan-800">किसानमित्र भारत</div>
            <p className="mt-2 max-w-xs text-sm text-slate-600">
              A vernacular, voice-first, cited AI advisor for India's 120M+ small and marginal farmers.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Product</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/chat" className="hover:text-kisan-700">Chat advisor</Link></li>
              <li><Link href="/metrics" className="hover:text-kisan-700">Metrics dashboard</Link></li>
              <li><Link href="/architecture" className="hover:text-kisan-700">Architecture</Link></li>
              <li><Link href="/sources" className="hover:text-kisan-700">Source explorer</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Built with</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2"><Database className="h-4 w-4 text-kisan-700" /> Delta Lake style tables</li>
              <li>Vector Search · BM25 hybrid</li>
              <li>Model Serving (Llama-3)</li>
              <li>MLflow · BhashaBench</li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Community</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="https://github.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-kisan-700"
                >
                  <Github className="h-4 w-4" /> GitHub
                </a>
              </li>
              <li><Link href="/settings" className="hover:text-kisan-700">API keys & settings</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-emerald-100 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} KisanMitra Bharat · Built for farmers, with farmers.
        </div>
      </div>
    </footer>
  );
}
