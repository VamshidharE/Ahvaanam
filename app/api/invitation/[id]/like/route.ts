import { NextResponse } from "next/server";
import { getAdminDb, getInvitationById } from "@/lib/db";
import { slugSchema } from "@/lib/validation";
import { getInviteLikesCount } from "@/lib/rsvp/parseRsvpDetails";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsedId = slugSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid invitation ID" }, { status: 400 });
  }

  if (id.startsWith("demo-") || id === "demo") {
    return NextResponse.json({
      success: true,
      demo: true,
      totalLikes: 0,
      liked: false,
    });
  }

  try {
    const url = new URL(request.url);
    const visitorToken = (url.searchParams.get("visitor_token") || "").trim();
    const adminDb = getAdminDb();
    const invite = await getInvitationById(id, adminDb).catch(() => null);
    if (!invite) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    const tokens: string[] = Array.isArray(invite.config?._likeTokens)
      ? invite.config._likeTokens
      : [];
    const totalLikes = getInviteLikesCount(invite.config);
    const liked = Boolean(visitorToken && tokens.includes(visitorToken));

    return NextResponse.json({
      success: true,
      totalLikes,
      liked,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load invitation likes" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsedId = slugSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid invitation ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const action =
    body?.action === "unlike" || body?.action === "toggle" ? body.action : "like";
  const source =
    typeof body?.source === "string" && body.source.trim()
      ? body.source.trim()
      : "button";

  if (id.startsWith("demo-") || id === "demo") {
    const liked = action !== "unlike";
    return NextResponse.json({
      success: true,
      demo: true,
      liked,
      totalLikes: liked ? 1 : 0,
    });
  }

  try {
    const adminDb = getAdminDb();
    const invite = await getInvitationById(id, adminDb).catch(() => null);
    if (!invite) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    const visitorToken =
      typeof body?.visitor_token === "string" && body.visitor_token.trim()
        ? body.visitor_token.trim()
        : `anon_like_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const currentConfig = invite.config || {};
    const tokenSet = new Set<string>(
      Array.isArray(currentConfig._likeTokens)
        ? currentConfig._likeTokens.filter((t: any) => typeof t === "string" && t.trim())
        : []
    );

    const wasLiked = tokenSet.has(visitorToken);
    let nextLiked = wasLiked;

    if (action === "toggle") {
      if (wasLiked) {
        tokenSet.delete(visitorToken);
        nextLiked = false;
      } else {
        tokenSet.add(visitorToken);
        nextLiked = true;
      }
    } else if (action === "like") {
      tokenSet.add(visitorToken);
      nextLiked = true;
    } else if (action === "unlike") {
      tokenSet.delete(visitorToken);
      nextLiked = false;
    }

    const nextTokens = Array.from(tokenSet);
    const totalLikes = nextTokens.length;

    const { error: updateErr } = await adminDb
      .from("invitations")
      .update({
        config: {
          ...currentConfig,
          _likeTokens: nextTokens,
          _likesCount: totalLikes,
        },
      })
      .eq("id", id);

    if (updateErr) {
      console.error("Failed to persist invitation like:", updateErr);
      return NextResponse.json(
        { error: "Failed to persist like." },
        { status: 500 }
      );
    }

    if (wasLiked !== nextLiked) {
      try {
        await adminDb.from("invitation_analytics_events").insert([
          {
            invitation_id: id,
            session_id: visitorToken,
            event_type: nextLiked ? "invite_like" : "invite_unlike",
            section_id: "hero",
            event_data: { source },
            created_at: new Date().toISOString(),
          },
        ]);
      } catch {
        // Ignore optional analytics table failures
      }
    }

    return NextResponse.json({
      success: true,
      liked: nextLiked,
      totalLikes,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update like." },
      { status: 500 }
    );
  }
}
