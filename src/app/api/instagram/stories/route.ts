import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface GraphStory {
  id: string;
  media_type: "IMAGE" | "VIDEO";
  media_url: string;
  thumbnail_url?: string;
  timestamp?: string;
  permalink?: string;
}

export async function GET() {
  const igUserId = process.env.IG_USER_ID?.trim();
  const accessToken = process.env.IG_ACCESS_TOKEN?.trim();

  if (!igUserId || !accessToken) {
    return NextResponse.json({ live: false, configured: false, stories: [] });
  }

  try {
    const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(
      igUserId
    )}/stories?fields=id,media_type,media_url,thumbnail_url,timestamp,permalink&access_token=${encodeURIComponent(
      accessToken
    )}`;

    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) {
      return NextResponse.json({ live: false, configured: true, stories: [] });
    }

    const data = await res.json();
    const raw: GraphStory[] = Array.isArray(data.data) ? data.data : [];

    const stories = raw
      .filter((s) => Boolean(s.media_url))
      .map((s) => ({
        id: s.id,
        mediaType: s.media_type === "VIDEO" ? "VIDEO" : "IMAGE",
        mediaUrl: s.media_url,
        thumbnailUrl: s.thumbnail_url || s.media_url,
        timestamp: s.timestamp || new Date().toISOString(),
        permalink: s.permalink || "https://www.instagram.com/zaheed_perfumes/",
      }));

    return NextResponse.json({
      live: stories.length > 0,
      configured: true,
      stories,
    });
  } catch (err) {
    console.error("Instagram stories fetch failed:", err);
    return NextResponse.json({ live: false, configured: true, stories: [] });
  }
}
