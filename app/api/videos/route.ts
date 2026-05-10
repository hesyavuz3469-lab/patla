import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const week = searchParams.get("week");
  const year = searchParams.get("year");
  const category = searchParams.get("category");

  try {
    let rows;
    if (category && category !== "hepsi") {
      rows = await sql`
        SELECT * FROM videos
        WHERE week_number = ${week} AND year = ${year} AND category = ${category}
        ORDER BY vote_count DESC
      `;
    } else {
      rows = await sql`
        SELECT * FROM videos
        WHERE week_number = ${week} AND year = ${year}
        ORDER BY vote_count DESC
      `;
    }
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, url, embed_url, category, nickname, week_number, year } = body;

  try {
    const rows = await sql`
      INSERT INTO videos (title, url, embed_url, category, nickname, week_number, year)
      VALUES (${title}, ${url}, ${embed_url}, ${category}, ${nickname}, ${week_number}, ${year})
      RETURNING *
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
