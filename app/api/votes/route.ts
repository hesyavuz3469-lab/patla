import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

export async function POST(req: NextRequest) {
  const { video_id, voter_key } = await req.json();
  if (!video_id || !voter_key) {
    return NextResponse.json({ error: "Eksik parametre" }, { status: 400 });
  }
  try {
    await sql`
      INSERT INTO votes (video_id, voter_key) VALUES (${video_id}, ${voter_key})
      ON CONFLICT DO NOTHING
    `;
    await sql`UPDATE videos SET vote_count = vote_count + 1 WHERE id = ${video_id}`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { video_id, voter_key } = await req.json();
  if (!video_id || !voter_key) {
    return NextResponse.json({ error: "Eksik parametre" }, { status: 400 });
  }
  try {
    const result = await sql`
      DELETE FROM votes WHERE video_id = ${video_id} AND voter_key = ${voter_key}
    `;
    if (result.length > 0 || (result as unknown as { count: number }).count > 0) {
      await sql`UPDATE videos SET vote_count = GREATEST(vote_count - 1, 0) WHERE id = ${video_id}`;
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
