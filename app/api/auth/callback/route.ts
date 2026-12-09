import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function sanitizeNextPath(rawNext: unknown): string {
  if (typeof rawNext !== "string" || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/dashboard";
  }
  return rawNext;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const code = typeof body?.code === "string" ? body.code : null;
    const tokenHash = typeof body?.token_hash === "string" ? body.token_hash : null;
    const type = typeof body?.type === "string" ? (body.type as EmailOtpType) : null;
    const accessToken = typeof body?.access_token === "string" ? body.access_token : null;
    const refreshToken = typeof body?.refresh_token === "string" ? body.refresh_token : null;
    const safeNext = sanitizeNextPath(body?.next);

    const redirectTo = type === "recovery" && safeNext === "/dashboard" ? "/reset-password" : safeNext;
    const response = NextResponse.json(
      { ok: true, redirectTo },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );

    const supabase = await createClient(request, response);

    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
        );
      }
      return response;
    }

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
        );
      }
      return response;
    }

    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
        );
      }
      return response;
    }

    return NextResponse.json(
      { error: "Missing authentication token or code." },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Authentication failed." },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
