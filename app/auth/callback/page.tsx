"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Loader2 } from "lucide-react";

function AuthCallbackContent() {
  const searchParams = useSearchParams();
  const startedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const hashParams =
      typeof window !== "undefined" && window.location.hash
        ? new URLSearchParams(window.location.hash.replace(/^#/, ""))
        : null;

    const urlError =
      searchParams.get("error_description") ||
      searchParams.get("error") ||
      hashParams?.get("error_description") ||
      hashParams?.get("error");
    if (urlError) {
      setError(urlError);
      return;
    }

    const code = searchParams.get("code");
    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") || hashParams?.get("type");
    const accessToken = hashParams?.get("access_token");
    const refreshToken = hashParams?.get("refresh_token");
    const next = searchParams.get("next") || "/dashboard";

    if (!code && (!tokenHash || !type) && (!accessToken || !refreshToken)) {
      setError("This sign-in link is incomplete or invalid. Please request a new link or sign in.");
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/auth/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            code,
            token_hash: tokenHash,
            type,
            access_token: accessToken,
            refresh_token: refreshToken,
            next,
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data?.ok) {
          if (!cancelled) {
            setError(
              data?.error ||
                "This sign-in link has expired or was already used. Please request a new link or sign in."
            );
          }
          return;
        }

        window.location.replace(data.redirectTo || "/dashboard");
      } catch {
        if (!cancelled) {
          setError("Unable to complete sign-in right now. Please try again.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#241E1C] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white border border-amber-500/15 p-8 rounded-3xl shadow-sm text-center space-y-5">
        <div className="flex justify-center">
          <img src="/images/logo.png" alt="Ahvaanam" className="h-8 w-auto object-contain" />
        </div>

        {error ? (
          <div className="space-y-4">
            <div className="bg-red-500/5 border border-red-500/20 text-red-600 text-xs px-4 py-3 rounded-xl flex items-start gap-2 text-left">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full bg-[#C49B27] hover:bg-[#B0871B] text-white px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-[1.5px] transition-all"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#C49B27] mx-auto" />
            <p className="text-sm font-semibold text-[#241E1C]">Signing you in to Ahvaanam...</p>
            <p className="text-xs text-[#241E1C]/55">
              Please wait while we verify your invitation access.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] text-[#241E1C] flex items-center justify-center p-4 font-sans">
          <div className="w-full max-w-md bg-white border border-amber-500/15 p-8 rounded-3xl shadow-sm text-center space-y-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#C49B27] mx-auto" />
            <p className="text-sm font-semibold text-[#241E1C]">Preparing your dashboard...</p>
          </div>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
