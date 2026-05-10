"use client";

import { useEffect, useState } from "react";
import { type Video, getWeekNumber } from "@/lib/supabase";
import VideoCard from "./components/VideoCard";

type FilterCat = "hepsi" | "gunluk" | "mimik" | "skec" | "standup" | "hayvan" | "diger";

const CATS: { value: FilterCat; label: string }[] = [
  { value: "hepsi", label: "Hepsi" },
  { value: "gunluk", label: "Günlük" },
  { value: "mimik", label: "Mimik" },
  { value: "skec", label: "Skeç" },
  { value: "standup", label: "Stand-up" },
  { value: "hayvan", label: "Hayvan" },
  { value: "diger", label: "Diğer" },
];

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [cat, setCat] = useState<FilterCat>("hepsi");
  const [loading, setLoading] = useState(true);
  const { week, year } = getWeekNumber();

  useEffect(() => {
    async function load() {
      setLoading(true);
      const params = new URLSearchParams({
        week: String(week),
        year: String(year),
        category: cat,
      });
      const res = await fetch(`/api/videos?${params}`);
      const data = await res.json();
      setVideos(Array.isArray(data) ? data : []);
      setLoading(false);
    }
    load();
  }, [cat, week, year]);

  function onVoteChange(id: string, delta: number) {
    setVideos(v => v.map(x => x.id === id ? { ...x, vote_count: x.vote_count + delta } : x));
  }

  const showLeaderboard = cat === "hepsi" && videos.length >= 1;
  const top3 = showLeaderboard ? videos.slice(0, 3) : [];
  const rest = showLeaderboard ? videos.slice(3) : videos;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">

      {!loading && showLeaderboard && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-lg font-bold text-amber-400">🏆 Bu Haftanın Öne Çıkanları</h2>
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-400">
              {week}. Hafta {year}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {top3.map((v, i) => (
              <VideoCard key={v.id} video={v} rank={i + 1} onVoteChange={onVoteChange} />
            ))}
          </div>
          {rest.length > 0 && <hr className="mt-10 border-zinc-800" />}
        </section>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {CATS.map(c => (
          <button
            key={c.value}
            onClick={() => setCat(c.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              cat === c.value
                ? "bg-amber-400 text-black"
                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-video rounded-xl bg-zinc-800 animate-pulse" />
          ))}
        </div>
      ) : rest.length === 0 && top3.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-5xl mb-4">🎭</p>
          <p className="text-lg text-zinc-400">Bu kategoride henüz video yok.</p>
          <a href="/ekle" className="mt-4 inline-block text-amber-400 hover:text-amber-300 underline text-sm">
            İlk videoyu sen ekle!
          </a>
        </div>
      ) : rest.length > 0 ? (
        <>
          {showLeaderboard && (
            <h3 className="mb-4 text-sm font-semibold text-zinc-400">Diğer Videolar</h3>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map(v => (
              <VideoCard key={v.id} video={v} onVoteChange={onVoteChange} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
