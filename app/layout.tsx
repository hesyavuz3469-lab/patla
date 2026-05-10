import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Patla 💥 — En Komik Videolar",
  description: "Türkiye'nin en komik video platformu. Oy ver, kazananı seç!",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="h-full">
      <body className="min-h-full bg-zinc-950 text-white">
        <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
          <div className="mx-auto max-w-7xl px-4 flex h-14 items-center justify-between">
            <a href="/" className="text-2xl font-black tracking-tight">
              PATLA<span className="text-amber-400">💥</span>
            </a>
            <a
              href="/ekle"
              className="rounded-full bg-amber-400 px-4 py-1.5 text-sm font-semibold text-black hover:bg-amber-300 transition-colors"
            >
              + Video Ekle
            </a>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="mt-20 border-t border-zinc-800 py-8 text-center text-sm text-zinc-500">
          PATLA 💥 — Her hafta yeni yarışma!
        </footer>
      </body>
    </html>
  );
}
