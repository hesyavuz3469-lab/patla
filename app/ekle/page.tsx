"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toEmbedUrl, getWeekNumber, type Category } from "@/lib/supabase";

const CATS: { value: Category; label: string }[] = [
  { value: "gunluk", label: "Günlük" },
  { value: "mimik", label: "Mimik" },
  { value: "skec", label: "Skeç" },
  { value: "standup", label: "Stand-up" },
  { value: "hayvan", label: "Hayvan" },
  { value: "diger", label: "Diğer" },
];

export default function EklePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("diger");
  const [nickname, setNickname] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const embedUrl = toEmbedUrl(url.trim());

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!embedUrl) { setError("Geçerli bir YouTube veya TikTok linki gir."); return; }
    if (!title.trim()) { setError("Başlık boş olamaz."); return; }

    setSubmitting(true);
    const { week, year } = getWeekNumber();

    const res = await fetch("/api/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        url: url.trim(),
        embed_url: embedUrl,
        category,
        nickname: nickname.trim() || "Anonim",
        week_number: week,
        year,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError("Kayıt başarısız: " + (data.error ?? res.statusText));
      setSubmitting(false);
      return;
    }

    router.push("/");
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <a href="/" className="mb-6 inline-block text-sm text-zinc-400 hover:text-zinc-200 transition-colors">
        ← Geri
      </a>
      <h1 className="mb-1 text-2xl font-black">Video Ekle</h1>
      <p className="mb-8 text-sm text-zinc-400">YouTube veya TikTok linki ile komik videonuzu paylaşın!</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-zinc-300">YouTube / TikTok Linki</label>
          <input
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm outline-none focus:border-amber-400 transition-colors placeholder:text-zinc-500"
            required
          />
          {url && !embedUrl && <p className="mt-1 text-xs text-rose-400">Geçersiz link.</p>}
          {embedUrl && <p className="mt-1 text-xs text-emerald-400">✓ Link geçerli</p>}
        </div>

        {embedUrl && (
          <div className="aspect-video overflow-hidden rounded-xl bg-zinc-800 border border-zinc-700">
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Önizleme"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-zinc-300">Başlık</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Videonun kısa açıklaması"
            maxLength={100}
            className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm outline-none focus:border-amber-400 transition-colors placeholder:text-zinc-500"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-300">Kategori</label>
          <div className="flex flex-wrap gap-2">
            {CATS.map(c => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  category === c.value ? "bg-amber-400 text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-zinc-300">
            Takma İsim <span className="text-zinc-500 font-normal">(opsiyonel)</span>
          </label>
          <input
            type="text"
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="Anonim"
            maxLength={30}
            className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm outline-none focus:border-amber-400 transition-colors placeholder:text-zinc-500"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-rose-900/30 border border-rose-800 px-3 py-2 text-sm text-rose-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting || !embedUrl}
          className="rounded-full bg-amber-400 py-3 text-sm font-bold text-black hover:bg-amber-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting ? "Ekleniyor..." : "💥 Paylaş"}
        </button>
      </form>
    </div>
  );
}
