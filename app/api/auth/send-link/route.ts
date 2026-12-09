import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/db";
import { sendEmail } from "@/lib/email/send-email";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getOrigin(request: NextRequest): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    request.nextUrl.origin;
  return configured.replace(/\/+$/, "");
}

function sanitizeNext(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }
  return raw;
}

function buildAuthEmailHtml(params: {
  heading: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  footnote: string;
}) {
  return `
    <div style="background:#FAF9F6;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#241E1C;">
      <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(196,155,39,0.2);border-radius:20px;padding:32px;text-align:center;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#C49B27;font-weight:700;">Ahvaanam</p>
        <h1 style="margin:0 0 14px;font-size:22px;font-weight:700;color:#241E1C;">${params.heading}</h1>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#57504D;">${params.body}</p>
        <a href="${params.ctaUrl}" style="display:inline-block;background:#C49B27;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:14px 28px;border-radius:12px;">
          ${params.ctaLabel}
        </a>
        <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#8A817C;">${params.footnote}</p>
      </div>
    </div>
  `;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const mode = body?.mode;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const adminDb = getAdminDb();
    const origin = getOrigin(request);

    if (mode === "signup") {
      if (!password || password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters long." },
          { status: 400 }
        );
      }

      const nextPath = sanitizeNext(body?.next, "/dashboard");
      const { data, error } = await adminDb.auth.admin.generateLink({
        type: "signup",
        email,
        password,
        options: {
          redirectTo: `${origin}${nextPath}`,
        },
      });

      if (error) {
        const msg = error.message || "Failed to create account.";
        const alreadyExists = /already|registered|exists/i.test(msg);
        return NextResponse.json(
          {
            error: alreadyExists
              ? "An account with this email already exists. Please sign in with your password, Magic Link, or Forgot Password."
              : msg,
          },
          { status: 400 }
        );
      }

      const tokenHash = data?.properties?.hashed_token;
      if (!tokenHash) {
        return NextResponse.json(
          { error: "Could not generate verification link. Please try again." },
          { status: 500 }
        );
      }

      const verifyUrl = `${origin}/auth/callback?token_hash=${encodeURIComponent(tokenHash)}&type=signup&next=${encodeURIComponent(nextPath)}`;
      const emailResult = await sendEmail({
        to: email,
        subject: "Verify your Ahvaanam account",
        html: buildAuthEmailHtml({
          heading: "Verify Your Email",
          body: "Welcome to Ahvaanam! Click the button below to verify your email address and access your dashboard.",
          ctaLabel: "Verify Email & Sign In",
          ctaUrl: verifyUrl,
          footnote: "If you did not create an Ahvaanam account, you can safely ignore this email.",
        }),
        text: `Welcome to Ahvaanam! Verify your email address here: ${verifyUrl}`,
        tags: [{ name: "category", value: "auth_signup_verification" }],
      });

      if (!emailResult.success) {
        return NextResponse.json(
          { error: emailResult.error || "Failed to send verification email." },
          { status: 500 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    if (mode === "recovery") {
      const { data, error } = await adminDb.auth.admin.generateLink({
        type: "recovery",
        email,
        options: {
          redirectTo: `${origin}/reset-password`,
        },
      });

      if (!error && data?.properties?.hashed_token) {
        const resetUrl = `${origin}/auth/callback?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=recovery&next=/reset-password`;
        await sendEmail({
          to: email,
          subject: "Reset your Ahvaanam password",
          html: buildAuthEmailHtml({
            heading: "Reset Your Password",
            body: "We received a request to reset your Ahvaanam account password. Click the button below to choose a new password.",
            ctaLabel: "Reset Password",
            ctaUrl: resetUrl,
            footnote: "If you did not request a password reset, you can safely ignore this email.",
          }),
          text: `Reset your Ahvaanam password here: ${resetUrl}`,
          tags: [{ name: "category", value: "auth_password_recovery" }],
        });
      }

      return NextResponse.json({ ok: true });
    }

    if (mode === "magiclink") {
      const nextPath = sanitizeNext(body?.next, "/dashboard");
      const { data, error } = await adminDb.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: {
          redirectTo: `${origin}${nextPath}`,
        },
      });

      if (!error && data?.properties?.hashed_token) {
        const magicUrl = `${origin}/auth/callback?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=magiclink&next=${encodeURIComponent(nextPath)}`;
        await sendEmail({
          to: email,
          subject: "Your Ahvaanam sign-in link",
          html: buildAuthEmailHtml({
            heading: "Sign In to Ahvaanam",
            body: "Click the button below to sign in directly to your Ahvaanam client dashboard.",
            ctaLabel: "Open My Dashboard",
            ctaUrl: magicUrl,
            footnote: "This one-time link is valid for your next sign-in.",
          }),
          text: `Sign in to your Ahvaanam dashboard here: ${magicUrl}`,
          tags: [{ name: "category", value: "auth_magic_link" }],
        });
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid link mode." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to send email." },
      { status: 500 }
    );
  }
}
