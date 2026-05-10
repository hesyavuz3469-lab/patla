"use client";

import { useEffect, useState } from "react";
import type { Video } from "@/lib/supabase";

const CAT_LABELS: Record<string, string> = {
  gunluk: "Günlük",
  mimik: "Mimik",
  skec: "Skeç",
  standup: "Stand-up",
  hayvan: "Hayvan",
  diger: "Diğer",
};

const MEDALS = ["🥇", "🥈", "🥉"];

function getVoterKey(): string {
  let key = localStorage.getItem("patla_voter_key");
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem("patla_voter_key", key);
  }
  return key;
}

function isVoted(id: string): boolean {
  try {
    const s = localStorage.getItem("patla_voted");
    return s ? JSON.parse(s).includes(id) : false;
  } catch { return false; }
}

function persistVote(id: string, add: boolean) {
  try {
    const s = localStorage.getItem("patla_voted");
    const arr: string[] = s ? JSON.parse(s) : [];
    if (add && !arr.includes(id)) {
      localStorage.setItem("patla_voted", JSON.stringify([...arr, id]));
    } else if (!add) {
      localStorage.setItem("patla_voted", JSON.stringify(arr.filter(x => x !== id)));
    }
  } catch { /* ignore */ }
}

interface Props {
  video: Video;
  rank?: number;
  onVoteChange?: (id: string, delta: number) => void;
}

export default function VideoCard({ video, rank, onVoteChange }: Props) {
  const [voted, setVoted] = useState(false);
  const [count, setCount] = useState(video.vote_count);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setVoted(isVoted(video.id));
    setCount(video.vote_count);
  }, [video.id, video.vote_count]);

  async function toggleVote() {
    if (busy) return;
    setBusy(true);
    const voter_key = getVoterKey();

    const method = voted ? "DELETE" : "POST";
    const res = await fetch("/api/votes", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ video_id: video.id, voter_key }),
    });

    if (res.ok) {
      const delta = voted ? -1 : 1;
      setVoted(!voted);
      persistVote(video.id, !voted);
      setCount(c => c + delta);
      onVoteChange?.(video.id, delta);
    }
    setBusy(false);
  }

  return (
    <div
      className={`group relative flex flex-col rounded-xl overflow-hidden bg-zinc-900 border transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-amber-500/10 ${
        rank ? "border-amber-400/50" : "border-zinc-800"
      }`}
    >
      {rank && (
        <div className="absolute top-2 left-2 z-10 text-2xl leading-none drop-shadow-lg">
          {MEDALS[rank - 1]}
        </div>
      )}

      <div className="relative aspect-video bg-zinc-800 shrink-0">
        <iframe
          src={video.embed_url}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          title={video.title}
        />
      </div>

      <div className="flex flex-col flex-1 p-3">
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm leading-snug line-clamp-2">{video.title}</p>
            <p className="mt-1 text-xs text-zinc-400">@{video.nickname}</p>
          </div>

          <button
            onClick={toggleVote}
            disabled={busy}
            aria-label={voted ? "Oyunu geri al" : "Oy ver"}
            className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-xs font-bold transition-all active:scale-95 ${
              voted ? "bg-amber-400 text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            } ${busy ? "opacity-50 cursor-wait" : "cursor-pointer"}`}
          >
            <span className="text-base">{voted ? "🔥" : "👍"}</span>
            <span>{count}</span>
          </button>
        </div>

        <div className="mt-2">
          <span className="inline-block rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
            {CAT_LABELS[video.category] ?? video.category}
          </span>
        </div>
      </div>
    </div>
  );
}
