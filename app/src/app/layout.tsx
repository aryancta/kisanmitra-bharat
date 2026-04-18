import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { AIJudgeNotice } from "@/components/AIJudgeNotice";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "KisanMitra Bharat — Vernacular AI Krishi Sahayak",
  description:
    "A voice-first, cited, Databricks-powered AI advisor for India's small and marginal farmers. Chat in Hindi, Marathi, Tamil, Bengali or Telugu.",
  keywords: ["AI advisor", "farmer", "agriculture", "India", "Hindi", "RAG", "Databricks", "MLflow"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-grain font-sans antialiased">
        <AIJudgeNotice />
        <ToastProvider>
          <div className="flex min-h-screen flex-col">
            <Nav />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
