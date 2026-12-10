"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { CircularStamp } from "../motion/CircularStamp";
import { emitAnalyticsInteraction } from "@/lib/analytics/useInvitationTracker";
import { useBlushBliss } from "../context";

interface RsvpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/**
 * Dreamy Floral Interactive RSVP Modal/Drawer restored verbatim from the original Blush & Bliss design
 * and wired to `/api/invitation/${clientId}/rsvp` + analytics tracker.
 */
export function RsvpDrawer({ isOpen, onClose, onSuccess }: RsvpDrawerProps) {
  const { data, clientId, isEditorPreview } = useBlushBliss();
  const { invitation, families, venue, celebrationsSection } = data;
  const { firstSide, secondSide } = families;

  const isLocalOrDemo =
    !clientId ||
    clientId.startsWith("demo-") ||
    clientId.startsWith("preview") ||
    isEditorPreview;

  const storageKey = `rsvp_${clientId || "demo"}`;
  const eventChoices = celebrationsSection.events.map(
    (ev) => `${ev.name} (${ev.resolvedDateDisplay})`
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(eventChoices);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && !isLocalOrDemo) {
      emitAnalyticsInteraction("rsvp_open", "rsvp");
    }
  }, [isOpen, isLocalOrDemo]);

  useEffect(() => {
    setSelectedEvents((prev) =>
      prev.length > 0
        ? prev
        : celebrationsSection.events.map(
            (ev) => `${ev.name} (${ev.resolvedDateDisplay})`
          )
    );
  }, [celebrationsSection.events]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setName(parsed.name);
        if (parsed.phone) setPhone(String(parsed.phone).replace(/\D/g, "").slice(0, 10));
        if (Array.isArray(parsed.events)) setSelectedEvents(parsed.events);
        if (parsed.message) setNote(parsed.message);
        if (parsed.submitted) setSubmitted(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const toggleEvent = (ev: string) => {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length > 0 && cleanPhone.length !== 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    setErrorMsg(null);

    const trimmedBlessing = note.trim();
    const composedNote = [
      selectedEvents.length > 0
        ? `Ceremonies: ${selectedEvents.join(", ")}`
        : "",
      trimmedBlessing,
    ]
      .filter(Boolean)
      .join(" — ");

    if (!isLocalOrDemo) {
      setIsSubmitting(true);
      try {
        let visitorToken = "";
        try {
          visitorToken =
            window.localStorage.getItem("ahvaanam_visitor_token") || "";
          if (!visitorToken) {
            visitorToken = `vis_${Date.now()}_${Math.random()
              .toString(36)
              .slice(2, 8)}`;
            window.localStorage.setItem("ahvaanam_visitor_token", visitorToken);
          }
        } catch {
          visitorToken = "";
        }

        const res = await fetch(`/api/invitation/${clientId}/rsvp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guest_name: name.trim(),
            phone: phone.trim() || undefined,
            attending: true,
            guest_count: 1,
            message: composedNote || undefined,
            visitor_token: visitorToken || undefined,
          }),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          setErrorMsg(
            errBody?.error ||
              "Could not save your RSVP right now. Please try again."
          );
          setIsSubmitting(false);
          return;
        }

        emitAnalyticsInteraction("rsvp_submit", "rsvp", {
          attending: true,
          ceremonies: selectedEvents,
          has_blessing: Boolean(trimmedBlessing),
          has_phone: Boolean(phone.trim()),
        });
      } catch {
        setErrorMsg("Network error while sending RSVP. Please try again.");
        setIsSubmitting(false);
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          attending: "yes",
          events: selectedEvents,
          message: trimmedBlessing,
          submitted: true,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // ignore
    }

    setSubmitted(true);
    onSuccess?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D1D24]/85 p-0 sm:p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="RSVP Form"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FBF5F2] text-[#24171D] shadow-2xl max-h-[90svh] flex flex-col overflow-hidden border border-[#B86B77]/20"
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 sm:px-8 sm:pt-7 sm:pb-4 shrink-0">
              <div>
                <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#B86B77] uppercase">
                  {invitation.city} · {invitation.dateRange}
                </span>
                <h3 className="mt-1 font-display text-4xl sm:text-5xl leading-none">
                  RSVP PASS
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close RSVP modal"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2D1D24] text-[#FBF5F2] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="px-6 pb-7 sm:px-8 flex flex-col items-center text-center py-6 overflow-y-auto">
                <CircularStamp
                  size={104}
                  centerLabel="RSVP"
                  ringColor="#24171D"
                  accentColor="#B86B77"
                  text={`CONFIRMED · ${firstSide.firstName} & ${secondSide.firstName} · ${invitation.dateShort.toUpperCase()} · `}
                />
                <h4 className="mt-5 font-display text-4xl text-[#24171D]">
                  THANK YOU, {name.toUpperCase()}
                </h4>
                <p className="mt-2 max-w-sm font-serif-editorial italic text-xl text-[#24171D]/80">
                  {`We look forward to celebrating with you at ${venue.name}.`}
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full border border-[#B86B77]/35 px-5 py-3 font-mono-tech text-[10px] tracking-[0.18em] text-[#24171D] uppercase cursor-pointer hover:bg-[#F3E4E1] transition-colors"
                  >
                    EDIT RESPONSE
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-[#2D1D24] px-6 py-3 font-mono-tech text-[10px] tracking-[0.2em] text-[#FBF5F2] uppercase cursor-pointer"
                  >
                    RETURN TO INVITATION
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
                <div className="px-6 sm:px-8 pb-4 space-y-3.5 overflow-y-auto flex-1">
                  {errorMsg && (
                    <div className="rounded-xl bg-[#B86B77]/15 border border-[#B86B77]/40 px-4 py-2.5 text-xs text-[#6B2737]">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.2em] text-[#24171D]/70 uppercase mb-1.5">
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Guest Name & Family"
                      className="w-full rounded-xl border border-[#B86B77]/30 bg-white/80 px-4 py-2.5 text-sm text-[#24171D] focus:border-[#B86B77] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.2em] text-[#24171D]/70 uppercase mb-1.5">
                      MOBILE NUMBER (OPTIONAL)
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-[#B86B77]/30 bg-white/80 px-4 py-2.5 text-sm text-[#24171D] focus:border-[#B86B77] focus:outline-none"
                    />
                  </div>

                  {eventChoices.length > 0 && (
                    <div>
                      <span className="block font-mono-tech text-[10px] tracking-[0.2em] text-[#24171D]/70 uppercase mb-2">
                        CELEBRATIONS ATTENDING
                      </span>
                      <div className="space-y-2">
                        {eventChoices.map((ev) => {
                          const checked = selectedEvents.includes(ev);
                          return (
                            <button
                              key={ev}
                              type="button"
                              onClick={() => toggleEvent(ev)}
                              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                                checked
                                  ? "border-[#5E7460] bg-[#5E7460]/15 text-[#24171D]"
                                  : "border-[#B86B77]/25 text-[#24171D]/70"
                              }`}
                            >
                              <span>{ev}</span>
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full ${
                                  checked
                                    ? "bg-[#5E7460] text-white"
                                    : "border border-[#24171D]/25"
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.2em] text-[#24171D]/70 uppercase mb-1.5">
                      BLESSINGS
                    </label>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Share your warm wishes and blessings for the couple..."
                      className="w-full rounded-xl border border-[#B86B77]/30 bg-white/80 px-4 py-2.5 text-sm text-[#24171D] focus:border-[#B86B77] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="px-6 sm:px-8 pt-3 pb-6 sm:pb-7 border-t border-[#B86B77]/15 bg-[#FBF5F2] shrink-0">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-full bg-[#2D1D24] py-3.5 font-mono-tech text-[11px] tracking-[0.2em] text-[#FBF5F2] uppercase hover:bg-[#B86B77] transition-colors cursor-pointer disabled:opacity-60 shadow-md"
                  >
                    {isSubmitting ? "SENDING RSVP..." : "SEAL & SEND RSVP"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
