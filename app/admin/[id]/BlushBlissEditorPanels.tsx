"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  GripVertical,
  Image as ImageIcon,
  MapPin,
  Music,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { uploadMediaFile } from "@/lib/utils/uploadFile";
import { createBlushBlissDefaults } from "@/components/templates/blush-bliss/defaults";

export const BLUSH_BLISS_TABS = [
  { id: "weddingDetails", label: "Wedding Details", icon: "Calendar" },
  { id: "hero", label: "Hero", icon: "Sparkles" },
  { id: "families", label: "Our Families", icon: "Users" },
  { id: "celebrations", label: "Wedding Events", icon: "Calendar" },
  { id: "gallery", label: "Wedding Gallery", icon: "Palette" },
  { id: "venue", label: "Venue & Directions", icon: "MapPin" },
  { id: "closing", label: "Closing & RSVP", icon: "Heart" },
  { id: "music", label: "Music & Media", icon: "Video" },
  { id: "settings", label: "Invitation Settings", icon: "Sliders" },
];

export function setBlushBlissByPath(prev: any, bindingPath: string, value: any): any {
  const parts = bindingPath.split(".");
  const cloned = JSON.parse(JSON.stringify(prev || {}));
  const target =
    cloned && typeof cloned === "object" && "config" in cloned && cloned.config
      ? cloned.config
      : cloned;

  let cur: any = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const nextIsIdx = /^\d+$/.test(parts[i + 1]);
    if (cur[key] === undefined || cur[key] === null || typeof cur[key] !== "object") {
      cur[key] = nextIsIdx ? [] : {};
    }
    cur = cur[key];
  }
  cur[parts[parts.length - 1]] = value;
  return cloned;
}

export function getBlushBlissByPath(source: any, bindingPath: string, fallback: any = ""): any {
  const parts = bindingPath.split(".");
  let cur: any = source;
  for (const key of parts) {
    if (cur === null || cur === undefined) return fallback;
    cur = cur[key];
  }
  return cur === null || cur === undefined ? fallback : cur;
}

async function readImageDimensions(
  file: File
): Promise<{ width?: number; height?: number }> {
  if (!file.type.startsWith("image/")) return {};
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth > 0 ? img.naturalWidth : undefined;
      const height = img.naturalHeight > 0 ? img.naturalHeight : undefined;
      URL.revokeObjectURL(objectUrl);
      resolve({ width, height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({});
    };
    img.src = objectUrl;
  });
}

function BlushMediaUploadBox({
  label,
  value,
  accept = "image/*",
  bindingPath,
  onUploaded,
  onClear,
  onFocusPreview,
  activeBindingPath,
  kind = "image",
}: {
  label: string;
  value?: string;
  accept?: string;
  bindingPath: string;
  onUploaded: (url: string, dims?: { width?: number; height?: number }) => void;
  onClear?: () => void;
  onFocusPreview?: (bindingPath: string) => void;
  activeBindingPath?: string | null;
  kind?: "image" | "video" | "audio";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isHighlighted = activeBindingPath === bindingPath;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size using Ahvaanam's upload conventions before uploading
    const maxBytes = kind === "video" ? 100 * 1024 * 1024 : 25 * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`File too large. Maximum allowed size is ${kind === "video" ? "100 MB" : "25 MB"}.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (kind === "video" && accept.includes("mp4")) {
      const lowerName = file.name.toLowerCase();
      const lowerType = (file.type || "").toLowerCase();
      const isMp4OrWebm =
        lowerType === "video/mp4" ||
        lowerType === "video/webm" ||
        lowerName.endsWith(".mp4") ||
        lowerName.endsWith(".webm");
      if (!isMp4OrWebm) {
        setError("Unsupported video format. Please upload an MP4 or WebM video.");
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
    }

    setUploading(true);
    setError(null);
    try {
      const dimsPromise = kind === "image" ? readImageDimensions(file) : Promise.resolve({});
      const [url, dims] = await Promise.all([uploadMediaFile(file), dimsPromise]);
      onUploaded(url, dims);
    } catch (err: any) {
      setError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div
      data-sidebar-field={bindingPath}
      className={`rounded-xl border p-3 transition-all ${
        isHighlighted
          ? "border-[#C49B27] bg-amber-50/40 ring-2 ring-[#C49B27]/25"
          : "border-zinc-200 bg-[#FAF9F6]/70"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#241E1C]/65">
          {label}
        </span>
        {onFocusPreview && (
          <button
            type="button"
            onClick={() => onFocusPreview(bindingPath)}
            className="text-[9px] font-semibold text-[#C49B27] hover:underline cursor-pointer"
          >
            Locate in preview
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {value ? (
          kind === "video" ? (
            <video
              src={value}
              muted
              playsInline
              className="w-16 h-12 rounded-lg object-cover border border-zinc-200 shrink-0 bg-black"
            />
          ) : kind === "audio" ? (
            <div className="w-12 h-12 rounded-lg bg-[#6B2737]/10 text-[#6B2737] flex items-center justify-center shrink-0">
              <Music size={16} />
            </div>
          ) : (
            <img
              src={value}
              alt={label}
              className="w-14 h-14 rounded-lg object-cover border border-zinc-200 shrink-0 bg-white"
            />
          )
        ) : (
          <div className="w-14 h-14 rounded-lg border border-dashed border-zinc-300 flex items-center justify-center text-zinc-400 shrink-0 bg-white">
            {kind === "video" ? <Film size={16} /> : kind === "audio" ? <Music size={16} /> : <ImageIcon size={16} />}
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-zinc-300 hover:border-[#C49B27] px-2.5 py-1.5 text-[11px] font-bold text-[#241E1C] cursor-pointer disabled:opacity-50"
            >
              <Upload size={11} className={uploading ? "animate-spin" : ""} />
              {uploading ? "Uploading..." : value ? "Replace" : "Upload"}
            </button>
            {value && onClear && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 size={11} /> Remove
              </button>
            )}
          </div>
          {value && (
            <p className="text-[10px] text-zinc-500 truncate" title={value}>
              {value}
            </p>
          )}
          {error && <p className="text-[10px] font-semibold text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  label,
  bindingPath,
  value,
  onChange,
  onFocusPreview,
  activeBindingPath,
  type = "text",
  placeholder,
  multiline = false,
  helperText,
  disabled = false,
}: {
  label: string;
  bindingPath: string;
  value: string;
  onChange: (next: string) => void;
  onFocusPreview?: (bindingPath: string) => void;
  activeBindingPath?: string | null;
  type?: "text" | "date" | "time" | "url";
  placeholder?: string;
  multiline?: boolean;
  helperText?: string;
  disabled?: boolean;
}) {
  const isHighlighted = activeBindingPath === bindingPath;
  const baseInputClass = `w-full rounded-xl border px-3 py-2 text-xs text-[#241E1C] outline-none transition-all disabled:bg-zinc-100 disabled:text-zinc-500 ${
    isHighlighted
      ? "border-[#C49B27] bg-amber-50/30 ring-2 ring-[#C49B27]/25"
      : "border-zinc-200 bg-white focus:border-[#C49B27]"
  }`;

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[10px] uppercase font-bold text-[#241E1C]/60 tracking-[0.8px]">
          {label}
        </label>
        {onFocusPreview && (
          <button
            type="button"
            onClick={() => onFocusPreview(bindingPath)}
            className="text-[9px] font-semibold text-[#C49B27] hover:underline cursor-pointer"
          >
            Locate
          </button>
        )}
      </div>
      {multiline ? (
        <textarea
          rows={3}
          data-sidebar-field={bindingPath}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={baseInputClass}
        />
      ) : (
        <input
          type={type}
          data-sidebar-field={bindingPath}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={baseInputClass}
        />
      )}
      {helperText && (
        <span className="text-[10px] text-zinc-500 leading-snug">{helperText}</span>
      )}
    </div>
  );
}

/**
 * Pointer + Touch + Keyboard Sortable List for Blush & Bliss Wedding Gallery photos.
 * Uses only the dedicated GripVertical handle (`touch-none`) so mobile scrolling stays smooth.
 */
function BlushGallerySortableList({
  photos,
  onReorder,
  onPatchPhoto,
  onRemovePhoto,
  onFocusPreview,
  activeBindingPath,
}: {
  photos: any[];
  onReorder: (nextPhotos: any[]) => void;
  onPatchPhoto: (index: number, patch: Record<string, any>) => void;
  onRemovePhoto: (index: number) => void;
  onFocusPreview: (bindingPath: string) => void;
  activeBindingPath: string | null;
}) {
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dragStateRef = useRef<{
    fromIdx: number;
    startY: number;
    active: boolean;
  } | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);
  const dropIdxRef = useRef<number | null>(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const onReorderRef = useRef(onReorder);
  onReorderRef.current = onReorder;

  useEffect(() => {
    const computeTargetIndex = (clientY: number, fallbackIdx: number) => {
      const nodes = itemRefs.current;
      for (let i = 0; i < photosRef.current.length; i++) {
        const node = nodes[i];
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (clientY < midY) return i;
      }
      return Math.max(0, Math.min(photosRef.current.length - 1, fallbackIdx));
    };

    const handlePointerMove = (e: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st) return;
      if (!st.active) {
        if (Math.abs(e.clientY - st.startY) < 4) return;
        st.active = true;
        setDraggingIdx(st.fromIdx);
      }
      const nextTarget = computeTargetIndex(e.clientY, photosRef.current.length - 1);
      if (dropIdxRef.current !== nextTarget) {
        dropIdxRef.current = nextTarget;
        setDropIdx(nextTarget);
      }
    };

    const finishDrag = () => {
      const st = dragStateRef.current;
      if (!st) return;
      const from = st.fromIdx;
      const to = dropIdxRef.current;
      const wasActive = st.active;
      dragStateRef.current = null;
      dropIdxRef.current = null;
      setDraggingIdx(null);
      setDropIdx(null);

      if (wasActive && to !== null && to !== from && from >= 0 && to < photosRef.current.length) {
        const next = [...photosRef.current];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        onReorderRef.current(next);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, []);

  const handleKeyboardReorder = (idx: number, e: React.KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const target = e.key === "ArrowUp" ? idx - 1 : idx + 1;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onReorder(next);
  };

  return (
    <div className="space-y-2.5">
      {photos.map((photo, idx) => {
        const isDragging = draggingIdx === idx;
        const isDropBefore =
          draggingIdx !== null && dropIdx === idx && draggingIdx > idx;
        const isDropAfter =
          draggingIdx !== null && dropIdx === idx && draggingIdx < idx;

        return (
          <div
            key={photo.id || idx}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            className={`relative rounded-xl border p-2.5 bg-white transition-all duration-150 ${
              isDragging
                ? "border-[#6B2737] bg-[#FAF9F6] ring-2 ring-[#6B2737]/25 shadow-md opacity-90 z-10 scale-[1.01]"
                : "border-zinc-200"
            } ${
              isDropBefore
                ? "border-t-2 border-t-[#C49B27]"
                : isDropAfter
                ? "border-b-2 border-b-[#C49B27]"
                : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Drag to reorder Photo ${idx + 1} (or use Up/Down arrow keys)`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    dragStateRef.current = {
                      fromIdx: idx,
                      startY: e.clientY,
                      active: false,
                    };
                    dropIdxRef.current = idx;
                  }}
                  onKeyDown={(e) => handleKeyboardReorder(idx, e)}
                  className="touch-none inline-flex items-center justify-center rounded-md p-1 text-zinc-400 hover:text-[#6B2737] hover:bg-zinc-100 cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-[#C49B27]"
                >
                  <GripVertical size={14} />
                </button>
                <span className="text-xs font-bold text-[#6B2737]">
                  Photo {idx + 1}
                </span>
              </div>

              <button
                type="button"
                aria-label={`Remove Photo ${idx + 1}`}
                onClick={() => onRemovePhoto(idx)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-[10px] font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={11} />
                Remove
              </button>
            </div>

            <BlushMediaUploadBox
              label={`Photo ${idx + 1}`}
              value={String(photo.src || "")}
              bindingPath={`gallery.photos.${idx}.src`}
              onUploaded={(url, dims) =>
                onPatchPhoto(idx, {
                  src: url,
                  fullSrc: url,
                  srcSet: undefined,
                  ...(dims?.width && dims?.height
                    ? { width: dims.width, height: dims.height }
                    : { width: undefined, height: undefined }),
                })
              }
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
          </div>
        );
      })}
    </div>
  );
}

interface BlushBlissEditorPanelsProps {
  sectionId: string;
  data: any;
  clientEmail?: string;
  updateInvitationData: (updater: (prev: any) => any) => void;
  activeBindingPath: string | null;
  onFocusPreview: (bindingPath: string) => void;
  onOpenSection?: (sectionId: string, bindingPath?: string) => void;
}

export function BlushBlissEditorPanels({
  sectionId,
  data,
  clientEmail,
  updateInvitationData,
  activeBindingPath,
  onFocusPreview,
  onOpenSection,
}: BlushBlissEditorPanelsProps) {
  const defaults = createBlushBlissDefaults();
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const galleryMultiInputRef = useRef<HTMLInputElement>(null);

  const setField = (bindingPath: string, value: any) => {
    updateInvitationData((prev) => setBlushBlissByPath(prev, bindingPath, value));
  };

  const val = (bindingPath: string, fallback: any = "") =>
    getBlushBlissByPath(data, bindingPath, fallback);

  if (sectionId === "weddingDetails") {
    const primarySide = val("couple.primarySide", defaults.couple.primarySide);
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-[#FAF9F6] border border-zinc-200 p-3 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#241E1C]/65">
            Primary Side (Hero & Families Order)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(["bride", "groom"] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setField("couple.primarySide", side)}
                className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                  primarySide === side
                    ? "bg-[#6B2737] text-white border-[#6B2737]"
                    : "bg-white text-[#241E1C] border-zinc-200 hover:border-zinc-300"
                }`}
              >
                {side === "bride" ? "Bride First" : "Groom First"}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 p-3 space-y-3 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#6B2737]">
            Bride Details (Authoritative)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Hero Display Name"
              bindingPath="couple.bride.name"
              value={String(val("couple.bride.name", defaults.couple.bride.name))}
              onChange={(v) => setField("couple.bride.name", v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
            <FieldRow
              label="Family Surname"
              bindingPath="couple.bride.surname"
              value={String(val("couple.bride.surname", defaults.couple.bride.surname))}
              onChange={(v) => setField("couple.bride.surname", v)}
              activeBindingPath={activeBindingPath}
            />
          </div>
          <FieldRow
            label="Bride Full Name"
            bindingPath="couple.bride.firstName"
            value={String(val("couple.bride.firstName", defaults.couple.bride.firstName))}
            onChange={(v) => setField("couple.bride.firstName", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
        </div>

        <div className="rounded-xl border border-zinc-200 p-3 space-y-3 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#5E7460]">
            Groom Details (Authoritative)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Hero Display Name"
              bindingPath="couple.groom.name"
              value={String(val("couple.groom.name", defaults.couple.groom.name))}
              onChange={(v) => setField("couple.groom.name", v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
            <FieldRow
              label="Family Surname"
              bindingPath="couple.groom.surname"
              value={String(val("couple.groom.surname", defaults.couple.groom.surname))}
              onChange={(v) => setField("couple.groom.surname", v)}
              activeBindingPath={activeBindingPath}
            />
          </div>
          <FieldRow
            label="Groom Full Name"
            bindingPath="couple.groom.firstName"
            value={String(val("couple.groom.firstName", defaults.couple.groom.firstName))}
            onChange={(v) => setField("couple.groom.firstName", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
        </div>

        <div className="rounded-xl border border-zinc-200 p-3 space-y-3 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#C49B27]">
            Wedding Date, Muhurtham & Countdown
          </p>
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Wedding Date"
              type="date"
              bindingPath="weddingDetails.weddingDate"
              value={String(val("weddingDetails.weddingDate", defaults.weddingDetails.weddingDate))}
              onChange={(v) => setField("weddingDetails.weddingDate", v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
            <FieldRow
              label="Muhurtham Time"
              type="time"
              bindingPath="weddingDetails.muhurthamTime"
              value={String(val("weddingDetails.muhurthamTime", defaults.weddingDetails.muhurthamTime))}
              onChange={(v) => setField("weddingDetails.muhurthamTime", v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Muhurtham Label"
              bindingPath="weddingDetails.muhurthamLabel"
              value={String(val("weddingDetails.muhurthamLabel", defaults.weddingDetails.muhurthamLabel))}
              onChange={(v) => setField("weddingDetails.muhurthamLabel", v)}
              activeBindingPath={activeBindingPath}
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-[#241E1C]/60 tracking-[0.8px]">
                Timezone
              </label>
              <select
                data-sidebar-field="weddingDetails.timezone"
                value={String(val("weddingDetails.timezone", "+05:30"))}
                onChange={(e) => setField("weddingDetails.timezone", e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-[#241E1C] outline-none focus:border-[#C49B27]"
              >
                <option value="+05:30">IST (+05:30)</option>
                <option value="+00:00">UTC (+00:00)</option>
                <option value="-05:00">EST (-05:00)</option>
                <option value="-08:00">PST (-08:00)</option>
                <option value="+04:00">GST (+04:00)</option>
                <option value="+08:00">SGT (+08:00)</option>
              </select>
            </div>
          </div>
          <FieldRow
            label="Celebration Span Pill (optional)"
            bindingPath="weddingDetails.dateRange"
            value={String(val("weddingDetails.dateRange", ""))}
            onChange={(v) => setField("weddingDetails.dateRange", v)}
            placeholder="Auto-derived from event dates (e.g. Oct 16–18, 2027)"
            helperText="Leave blank to derive automatically from your ceremony dates."
            activeBindingPath={activeBindingPath}
          />
          <FieldRow
            label="Ganesh Mantra (Top Intro · Leave empty to hide)"
            bindingPath="weddingDetails.mantra"
            value={String(val("weddingDetails.mantra", defaults.weddingDetails.mantra))}
            onChange={(v) => setField("weddingDetails.mantra", v)}
            placeholder="ॐ गं गणपतये नमः"
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
          <FieldRow
            label="Wedding Invitation Message"
            multiline
            bindingPath="weddingDetails.blessingMessage"
            value={String(val("weddingDetails.blessingMessage", defaults.weddingDetails.blessingMessage))}
            onChange={(v) => setField("weddingDetails.blessingMessage", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
        </div>
      </div>
    );
  }

  if (sectionId === "hero") {
    const heroEnabled = val("hero.enabled", true) !== false && val("sections.showHero", true) !== false;
    const curtainEnabled = val("hero.showOpeningCurtain", true) !== false;
    const butterflyEnabled = val("hero.showButterfly", true) !== false;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setField("hero.enabled", !heroEnabled);
              setField("sections.showHero", !heroEnabled);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              heroEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
            }`}
          >
            {heroEnabled ? "Hero Visible" : "Hero Hidden"}
          </button>
          <button
            type="button"
            onClick={() => setField("hero.showOpeningCurtain", !curtainEnabled)}
            className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              curtainEnabled ? "bg-amber-50 border-amber-200 text-[#9A7415]" : "bg-zinc-50 border-zinc-200 text-zinc-500"
            }`}
          >
            {curtainEnabled ? "Envelope Curtain: On" : "Envelope Curtain: Off"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setField("hero.showButterfly", !butterflyEnabled)}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
            butterflyEnabled
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-zinc-50 border-zinc-200 text-zinc-500"
          }`}
        >
          {butterflyEnabled ? "3D Butterfly Companion: Enabled" : "3D Butterfly Companion: Disabled"}
        </button>

        <BlushMediaUploadBox
          label="Hero Couple Portrait Cutout"
          value={String(val("hero.coupleCutout", defaults.hero.coupleCutout))}
          bindingPath="hero.coupleCutout"
          onUploaded={(url) => setField("hero.coupleCutout", url)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        <FieldRow
          label="Hero RSVP Button Label"
          bindingPath="hero.rsvpButtonLabel"
          value={String(val("hero.rsvpButtonLabel", defaults.hero.rsvpButtonLabel))}
          onChange={(v) => setField("hero.rsvpButtonLabel", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />
      </div>
    );
  }

  if (sectionId === "families") {
    const familiesEnabled = val("families.enabled", true) !== false && val("sections.showFamilies", true) !== false;
    const renderSideForm = (sideKey: "bride" | "groom", labelTitle: string) => {
      const members: Array<{ label: string; value: string }> = Array.isArray(
        val(`couple.${sideKey}.additionalMembers`, [])
      )
        ? val(`couple.${sideKey}.additionalMembers`, [])
        : [];

      return (
        <div className="rounded-xl border border-zinc-200 p-3 space-y-3 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#6B2737]">
            {labelTitle}
          </p>
          <BlushMediaUploadBox
            label={`${sideKey === "bride" ? "Bride" : "Groom"} Family Photo`}
            value={String(val(`couple.${sideKey}.familyPhoto`, ""))}
            bindingPath={`couple.${sideKey}.familyPhoto`}
            onUploaded={(url) => {
              setField(`couple.${sideKey}.familyPhoto`, url);
              setField(`couple.${sideKey}.familyPhotoSrcSet`, undefined);
            }}
            onClear={() => setField(`couple.${sideKey}.familyPhoto`, "")}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Family Title"
              bindingPath={`couple.${sideKey}.familyTitle`}
              value={String(val(`couple.${sideKey}.familyTitle`, ""))}
              onChange={(v) => setField(`couple.${sideKey}.familyTitle`, v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
            <FieldRow
              label="Relationship Line"
              bindingPath={`couple.${sideKey}.relationshipPrefix`}
              value={String(val(`couple.${sideKey}.relationshipPrefix`, ""))}
              onChange={(v) => setField(`couple.${sideKey}.relationshipPrefix`, v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Father's Name"
              bindingPath={`couple.${sideKey}.fatherName`}
              value={String(val(`couple.${sideKey}.fatherName`, ""))}
              onChange={(v) => setField(`couple.${sideKey}.fatherName`, v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
            <FieldRow
              label="Mother's Name"
              bindingPath={`couple.${sideKey}.motherName`}
              value={String(val(`couple.${sideKey}.motherName`, ""))}
              onChange={(v) => setField(`couple.${sideKey}.motherName`, v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
          </div>
          <FieldRow
            label="Grandparents (optional)"
            bindingPath={`couple.${sideKey}.grandparentsNames`}
            value={String(val(`couple.${sideKey}.grandparentsNames`, ""))}
            onChange={(v) => setField(`couple.${sideKey}.grandparentsNames`, v)}
            placeholder="e.g. Grandchild of Shri ... & Smt. ..."
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Family Hometown"
              bindingPath={`couple.${sideKey}.familyLocation`}
              value={String(val(`couple.${sideKey}.familyLocation`, ""))}
              onChange={(v) => setField(`couple.${sideKey}.familyLocation`, v)}
              onFocusPreview={onFocusPreview}
              activeBindingPath={activeBindingPath}
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-[#241E1C]/60 tracking-[0.8px]">
                Photo Focal Point
              </label>
              <select
                data-sidebar-field={`couple.${sideKey}.familyPhotoPosition`}
                value={String(val(`couple.${sideKey}.familyPhotoPosition`, "50% 36%"))}
                onChange={(e) => setField(`couple.${sideKey}.familyPhotoPosition`, e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-[#241E1C] outline-none focus:border-[#C49B27]"
              >
                <option value="50% 25%">Upper Center (Faces high)</option>
                <option value="50% 36%">Portrait Default (50% 36%)</option>
                <option value="50% 50%">Center (50% 50%)</option>
                <option value="50% 65%">Lower Center</option>
              </select>
            </div>
          </div>

          {/* Optional additional family members */}
          <div className="space-y-2 pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.8px] text-[#241E1C]/60">
                Additional Family Members
              </span>
              <button
                type="button"
                onClick={() =>
                  setField(`couple.${sideKey}.additionalMembers`, [
                    ...members,
                    { label: "With Blessings", value: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#6B2737]/10 px-2.5 py-1 text-[10px] font-bold text-[#6B2737] hover:bg-[#6B2737]/20 cursor-pointer"
              >
                <Plus size={11} /> Add Line
              </button>
            </div>
            {members.map((m, mIdx) => (
              <div key={mIdx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={m.label}
                  onChange={(e) => {
                    const next = [...members];
                    next[mIdx] = { ...next[mIdx], label: e.target.value };
                    setField(`couple.${sideKey}.additionalMembers`, next);
                  }}
                  placeholder="Role (e.g. Sister)"
                  className="w-28 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={m.value}
                  onChange={(e) => {
                    const next = [...members];
                    next[mIdx] = { ...next[mIdx], value: e.target.value };
                    setField(`couple.${sideKey}.additionalMembers`, next);
                  }}
                  placeholder="Member name"
                  className="flex-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      `couple.${sideKey}.additionalMembers`,
                      members.filter((_, i) => i !== mIdx)
                    )
                  }
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                  aria-label="Remove family line"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setField("families.enabled", !familiesEnabled);
            setField("sections.showFamilies", !familiesEnabled);
          }}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
            familiesEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
          }`}
        >
          {familiesEnabled ? "Our Families Section: Visible" : "Our Families Section: Hidden"}
        </button>

        <FieldRow
          label="Section Eyebrow"
          bindingPath="families.eyebrow"
          value={String(val("families.eyebrow", defaults.families.eyebrow))}
          onChange={(v) => setField("families.eyebrow", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />
        <FieldRow
          label="Section Heading"
          bindingPath="families.sectionHeading"
          value={String(val("families.sectionHeading", defaults.families.sectionHeading))}
          onChange={(v) => setField("families.sectionHeading", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />
        <FieldRow
          label="Closing Blessing Line"
          multiline
          bindingPath="families.connectingLine"
          value={String(val("families.connectingLine", defaults.families.connectingLine))}
          onChange={(v) => setField("families.connectingLine", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        {renderSideForm("bride", "Bride's Family")}
        {renderSideForm("groom", "Groom's Family")}
      </div>
    );
  }

  if (sectionId === "celebrations") {
    const secEnabled =
      val("celebrationsSection.enabled", true) !== false &&
      val("sections.showCelebrations", true) !== false;
    const events: any[] = Array.isArray(val("events", defaults.events))
      ? val("events", defaults.events)
      : [];

    const addEvent = () => {
      const next = [
        ...events,
        {
          id: `event-${Date.now()}`,
          enabled: true,
          eventType: "custom",
          venueRef: "independent",
          name: "New Celebration",
          date: val("weddingDetails.weddingDate", defaults.weddingDetails.weddingDate),
          startTime: "18:00",
          endTime: "",
          venue: val("venue.name", defaults.venue.name),
          location: [val("venue.city", defaults.venue.city), val("venue.state", defaults.venue.state)]
            .filter(Boolean)
            .join(", "),
          shortDescription: "Join us for joy, music and warm celebration together.",
          imageSrc: "/templates/blush-bliss/photos/event-reception.webp",
          mapsUrl: val("venue.mapsUrl", defaults.venue.mapsUrl),
          floraKey: "wedding",
        },
      ];
      setField("events", next);
    };

    const moveEvent = (index: number, dir: -1 | 1) => {
      const targetIdx = index + dir;
      if (targetIdx < 0 || targetIdx >= events.length) return;
      const next = [...events];
      [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
      setField("events", next);
    };

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setField("celebrationsSection.enabled", !secEnabled);
            setField("sections.showCelebrations", !secEnabled);
          }}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
            secEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
          }`}
        >
          {secEnabled ? "Events Section: Visible" : "Events Section: Hidden"}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <FieldRow
            label="Section Eyebrow"
            bindingPath="celebrationsSection.eyebrow"
            value={String(val("celebrationsSection.eyebrow", defaults.celebrationsSection.eyebrow))}
            onChange={(v) => setField("celebrationsSection.eyebrow", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
          <FieldRow
            label="Section Heading"
            bindingPath="celebrationsSection.heading"
            value={String(val("celebrationsSection.heading", defaults.celebrationsSection.heading))}
            onChange={(v) => setField("celebrationsSection.heading", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#241E1C]/65">
            Celebrations ({events.length})
          </span>
          <button
            type="button"
            onClick={addEvent}
            className="inline-flex items-center gap-1 rounded-xl bg-[#6B2737] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#531C29] cursor-pointer"
          >
            <Plus size={12} /> Add Event
          </button>
        </div>

        <div className="space-y-3">
          {events.map((ev, idx) => {
            const canonicalDate = String(
              val("weddingDetails.weddingDate", defaults.weddingDetails.weddingDate)
            );
            const canonicalTime = String(
              val("weddingDetails.muhurthamTime", defaults.weddingDetails.muhurthamTime)
            );
            const canonicalVenueName = String(
              val("venue.name", defaults.venue.name)
            );
            const canonicalCityState = [
              String(val("venue.city", defaults.venue.city)),
              String(val("venue.state", defaults.venue.state)),
            ]
              .filter(Boolean)
              .join(", ");

            const isMainWedding =
              ev.eventType === "main-wedding" ||
              Boolean(ev.linkToMainWedding) ||
              (!ev.eventType &&
                ev.id === "wedding" &&
                (!ev.date || ev.date === canonicalDate));

            const usesMainVenue =
              ev.venueRef === "main-venue" ||
              (!ev.venueRef &&
                isMainWedding &&
                (!ev.venue ||
                  String(ev.venue).trim().toLowerCase() ===
                    canonicalVenueName.trim().toLowerCase()));

            const patchEv = (patch: Record<string, any>) => {
              const next = [...events];
              next[idx] = { ...next[idx], ...patch };
              setField("events", next);
            };
            return (
              <div
                key={ev.id || idx}
                className={`rounded-xl border p-3 space-y-3 ${
                  ev.enabled === false ? "bg-zinc-50 border-zinc-200 opacity-75" : "bg-white border-zinc-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-100">
                  <span className="text-xs font-bold text-[#6B2737] truncate">
                    {idx + 1}. {ev.name || "Untitled Event"}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveEvent(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded border border-zinc-200 disabled:opacity-30 cursor-pointer"
                      aria-label="Move event up"
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveEvent(idx, 1)}
                      disabled={idx === events.length - 1}
                      className="p-1 rounded border border-zinc-200 disabled:opacity-30 cursor-pointer"
                      aria-label="Move event down"
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => patchEv({ enabled: ev.enabled === false })}
                      className="p-1 rounded border border-zinc-200 cursor-pointer"
                      title={ev.enabled === false ? "Show event" : "Hide event"}
                    >
                      {ev.enabled === false ? <EyeOff size={11} /> : <Eye size={11} />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setField(
                          "events",
                          events.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete event"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                <FieldRow
                  label="Event Title"
                  bindingPath={`events.${idx}.name`}
                  value={String(ev.name || "")}
                  onChange={(v) => patchEv({ name: v })}
                  onFocusPreview={onFocusPreview}
                  activeBindingPath={activeBindingPath}
                />

                {isMainWedding ? (
                  <div className="rounded-xl bg-[#FAF9F6] border border-[#C49B27]/35 px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[9px] font-bold uppercase tracking-[0.8px] text-[#9A7415]">
                        Main Ceremony Date &amp; Muhurtham
                      </span>
                      <span className="text-xs font-semibold text-[#241E1C]">
                        {canonicalDate} · {canonicalTime}
                      </span>
                    </div>
                    {onOpenSection && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenSection("weddingDetails", "weddingDetails.weddingDate")
                        }
                        className="shrink-0 rounded-lg border border-[#C49B27]/40 bg-white px-2.5 py-1 text-[10px] font-bold text-[#9A7415] hover:bg-amber-50 cursor-pointer"
                      >
                        Edit in Wedding Details
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    <FieldRow
                      label="Date"
                      type="date"
                      bindingPath={`events.${idx}.date`}
                      value={String(ev.date || "")}
                      onChange={(v) => patchEv({ date: v })}
                      activeBindingPath={activeBindingPath}
                    />
                    <FieldRow
                      label="Start"
                      type="time"
                      bindingPath={`events.${idx}.startTime`}
                      value={String(ev.startTime || "")}
                      onChange={(v) => patchEv({ startTime: v })}
                      activeBindingPath={activeBindingPath}
                    />
                    <FieldRow
                      label="End (opt)"
                      type="time"
                      bindingPath={`events.${idx}.endTime`}
                      value={String(ev.endTime || "")}
                      onChange={(v) => patchEv({ endTime: v })}
                      activeBindingPath={activeBindingPath}
                    />
                  </div>
                )}

                {usesMainVenue ? (
                  <div className="rounded-xl bg-[#FAF9F6] border border-[#6B2737]/25 px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[9px] font-bold uppercase tracking-[0.8px] text-[#6B2737]">
                        Main Ceremony Venue
                      </span>
                      <span className="block text-xs font-semibold text-[#241E1C] truncate">
                        {canonicalVenueName} · {canonicalCityState}
                      </span>
                    </div>
                    {onOpenSection && (
                      <button
                        type="button"
                        onClick={() => onOpenSection("venue", "venue.name")}
                        className="shrink-0 rounded-lg border border-[#6B2737]/30 bg-white px-2.5 py-1 text-[10px] font-bold text-[#6B2737] hover:bg-rose-50 cursor-pointer"
                      >
                        Edit in Venue
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <FieldRow
                      label="Event Venue"
                      bindingPath={`events.${idx}.venue`}
                      value={String(ev.venue || "")}
                      onChange={(v) => patchEv({ venue: v })}
                      onFocusPreview={onFocusPreview}
                      activeBindingPath={activeBindingPath}
                    />
                    <FieldRow
                      label="City / Area"
                      bindingPath={`events.${idx}.location`}
                      value={String(ev.location || "")}
                      onChange={(v) => patchEv({ location: v })}
                      activeBindingPath={activeBindingPath}
                    />
                  </div>
                )}

                <FieldRow
                  label="Description"
                  multiline
                  bindingPath={`events.${idx}.shortDescription`}
                  value={String(ev.shortDescription || "")}
                  onChange={(v) => patchEv({ shortDescription: v })}
                  onFocusPreview={onFocusPreview}
                  activeBindingPath={activeBindingPath}
                />

                <div className={usesMainVenue ? "grid grid-cols-1 gap-2" : "grid grid-cols-2 gap-2"}>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-[#241E1C]/60 tracking-[0.8px]">
                      Floral Card Theme
                    </label>
                    <select
                      data-sidebar-field={`events.${idx}.floraKey`}
                      value={String(ev.floraKey || "wedding")}
                      onChange={(e) => patchEv({ floraKey: e.target.value })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-[#241E1C] outline-none"
                    >
                      <option value="haldi">Haldi (Marigold Amber)</option>
                      <option value="mehendi">Mehendi (Botanical Sage)</option>
                      <option value="wedding">Muhurtham (Ivory Blush)</option>
                      <option value="reception">Reception (Deep Burgundy)</option>
                    </select>
                  </div>
                  {!usesMainVenue && (
                    <FieldRow
                      label="Maps URL"
                      type="url"
                      bindingPath={`events.${idx}.mapsUrl`}
                      value={String(ev.mapsUrl || "")}
                      onChange={(v) => patchEv({ mapsUrl: v })}
                      activeBindingPath={activeBindingPath}
                    />
                  )}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#241E1C]">
                    <MapPin size={12} className="text-[#6B2737]" />
                    Map Button on Card
                  </span>
                  <button
                    type="button"
                    onClick={() => patchEv({ showMap: !(ev.showMap !== false) })}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      ev.showMap !== false
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-zinc-50 border-zinc-200 text-zinc-500"
                    }`}
                  >
                    {ev.showMap !== false ? "Enabled" : "Disabled"}
                  </button>
                </div>

                <BlushMediaUploadBox
                  label="Event Photograph"
                  value={String(ev.imageSrc || "")}
                  bindingPath={`events.${idx}.imageSrc`}
                  onUploaded={(url) => patchEv({ imageSrc: url })}
                  onFocusPreview={onFocusPreview}
                  activeBindingPath={activeBindingPath}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (sectionId === "gallery") {
    const galleryEnabled =
      val("gallery.enabled", true) !== false && val("sections.showGallery", true) !== false;
    const photos: any[] = Array.isArray(val("gallery.photos", defaults.gallery.photos))
      ? val("gallery.photos", defaults.gallery.photos)
      : [];

    const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      setGalleryUploading(true);
      setGalleryError(null);
      try {
        const uploaded = await Promise.all(
          files.map(async (f) => {
            const [url, dims] = await Promise.all([
              uploadMediaFile(f),
              readImageDimensions(f),
            ]);
            return { url, dims };
          })
        );
        const nextPhotos = [
          ...photos,
          ...uploaded.map(({ url, dims }, idx) => ({
            id: `gal-${Date.now()}-${idx}`,
            src: url,
            fullSrc: url,
            alt: `Wedding photograph ${photos.length + idx + 1}`,
            ...(dims.width && dims.height
              ? { width: dims.width, height: dims.height }
              : {}),
          })),
        ];
        setField("gallery.photos", nextPhotos);
      } catch (err: any) {
        setGalleryError(err?.message || "Failed to upload one or more photos.");
      } finally {
        setGalleryUploading(false);
        if (galleryMultiInputRef.current) galleryMultiInputRef.current.value = "";
      }
    };

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setField("gallery.enabled", !galleryEnabled);
            setField("sections.showGallery", !galleryEnabled);
          }}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
            galleryEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
          }`}
        >
          {galleryEnabled ? "Gallery Section: Visible" : "Gallery Section: Hidden"}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <FieldRow
            label="Eyebrow"
            bindingPath="gallery.eyebrow"
            value={String(val("gallery.eyebrow", defaults.gallery.eyebrow))}
            onChange={(v) => setField("gallery.eyebrow", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
          <FieldRow
            label="Heading"
            bindingPath="gallery.heading"
            value={String(val("gallery.heading", defaults.gallery.heading))}
            onChange={(v) => setField("gallery.heading", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
        </div>
        <FieldRow
          label="Subtitle"
          multiline
          bindingPath="gallery.subtitle"
          value={String(val("gallery.subtitle", defaults.gallery.subtitle))}
          onChange={(v) => setField("gallery.subtitle", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        <div className="flex items-center justify-between pt-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#241E1C]/65">
              Photographs ({photos.length})
            </span>
            <p className="text-[10px] text-zinc-400">
              Drag handle to reorder · Natural ratios preserved automatically
            </p>
          </div>
          <div>
            <input
              ref={galleryMultiInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleMultiUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={galleryUploading}
              onClick={() => galleryMultiInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6B2737] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#531C29] cursor-pointer disabled:opacity-50"
            >
              <Upload size={11} className={galleryUploading ? "animate-spin" : ""} />
              {galleryUploading ? "Uploading..." : "Add Photos"}
            </button>
          </div>
        </div>
        {galleryError && <p className="text-[11px] text-red-600 font-semibold">{galleryError}</p>}

        <BlushGallerySortableList
          photos={photos}
          onReorder={(next) => setField("gallery.photos", next)}
          onPatchPhoto={(idx, patch) => {
            const next = [...photos];
            next[idx] = { ...next[idx], ...patch };
            setField("gallery.photos", next);
          }}
          onRemovePhoto={(idx) =>
            setField(
              "gallery.photos",
              photos.filter((_, i) => i !== idx)
            )
          }
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />
      </div>
    );
  }

  if (sectionId === "venue") {
    const venueEnabled =
      val("venue.enabled", true) !== false && val("sections.showVenue", true) !== false;
    const lat = Number(val("venue.coordinates.lat", defaults.venue.coordinates.lat));
    const lng = Number(val("venue.coordinates.lng", defaults.venue.coordinates.lng));

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setField("venue.enabled", !venueEnabled);
            setField("sections.showVenue", !venueEnabled);
          }}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
            venueEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
          }`}
        >
          {venueEnabled ? "Venue Section: Visible" : "Venue Section: Hidden"}
        </button>

        <BlushMediaUploadBox
          label="Venue Photograph"
          value={String(val("venue.photo", defaults.venue.photo))}
          bindingPath="venue.photo"
          onUploaded={(url) => setField("venue.photo", url)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        <FieldRow
          label="Venue Name"
          bindingPath="venue.name"
          value={String(val("venue.name", defaults.venue.name))}
          onChange={(v) => setField("venue.name", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />
        <FieldRow
          label="Street / Line 1"
          bindingPath="venue.addressLine1"
          value={String(val("venue.addressLine1", defaults.venue.addressLine1))}
          onChange={(v) => setField("venue.addressLine1", v)}
          activeBindingPath={activeBindingPath}
        />
        <div className="grid grid-cols-2 gap-2">
          <FieldRow
            label="City"
            bindingPath="venue.city"
            value={String(val("venue.city", defaults.venue.city))}
            onChange={(v) => setField("venue.city", v)}
            activeBindingPath={activeBindingPath}
          />
          <FieldRow
            label="State"
            bindingPath="venue.state"
            value={String(val("venue.state", defaults.venue.state))}
            onChange={(v) => setField("venue.state", v)}
            activeBindingPath={activeBindingPath}
          />
        </div>
        <FieldRow
          label="Full Display Address"
          multiline
          bindingPath="venue.fullPostalAddress"
          value={String(val("venue.fullPostalAddress", defaults.venue.fullPostalAddress))}
          onChange={(v) => setField("venue.fullPostalAddress", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        <div className="rounded-xl border border-zinc-200 p-3 space-y-2.5 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#6B2737] flex items-center gap-1">
              <MapPin size={11} /> Coordinates & Map Link
            </span>
            <button
              type="button"
              onClick={() =>
                setField(
                  "venue.mapsUrl",
                  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
                )
              }
              className="text-[10px] font-semibold text-[#C49B27] hover:underline cursor-pointer"
            >
              Generate Maps URL
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <FieldRow
              label="Latitude"
              bindingPath="venue.coordinates.lat"
              value={String(lat)}
              onChange={(v) => {
                const parsed = parseFloat(v);
                if (!isNaN(parsed)) setField("venue.coordinates.lat", parsed);
              }}
              activeBindingPath={activeBindingPath}
            />
            <FieldRow
              label="Longitude"
              bindingPath="venue.coordinates.lng"
              value={String(lng)}
              onChange={(v) => {
                const parsed = parseFloat(v);
                if (!isNaN(parsed)) setField("venue.coordinates.lng", parsed);
              }}
              activeBindingPath={activeBindingPath}
            />
          </div>
          <FieldRow
            label="Google Maps Navigation URL"
            type="url"
            bindingPath="venue.mapsUrl"
            value={String(val("venue.mapsUrl", defaults.venue.mapsUrl))}
            onChange={(v) => setField("venue.mapsUrl", v)}
            activeBindingPath={activeBindingPath}
          />
        </div>

        <FieldRow
          label="Arrival & Transport Info"
          multiline
          bindingPath="venue.transportInfo"
          value={String(val("venue.transportInfo", defaults.venue.transportInfo))}
          onChange={(v) => setField("venue.transportInfo", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />
      </div>
    );
  }

  if (sectionId === "closing") {
    const closingEnabled =
      val("closing.enabled", true) !== false && val("sections.showClosing", true) !== false;
    const rsvpEnabled = val("rsvp.enabled", true) !== false;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setField("closing.enabled", !closingEnabled);
              setField("sections.showClosing", !closingEnabled);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              closingEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
            }`}
          >
            {closingEnabled ? "Closing: Visible" : "Closing: Hidden"}
          </button>
          <button
            type="button"
            onClick={() => setField("rsvp.enabled", !rsvpEnabled)}
            className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              rsvpEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
            }`}
          >
            {rsvpEnabled ? "RSVP Drawer: On" : "RSVP Drawer: Off"}
          </button>
        </div>

        <p className="text-[11px] text-zinc-500 bg-[#FAF9F6] border border-zinc-200 rounded-xl px-3 py-2">
          Couple names, wedding date, countdown timer, and invitation message automatically stay in sync with <strong className="text-[#241E1C]">Wedding Details</strong>.
        </p>

        <FieldRow
          label="Closing Heading"
          bindingPath="closing.heading"
          value={String(val("closing.heading", defaults.closing.heading))}
          onChange={(v) => setField("closing.heading", v)}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        <BlushMediaUploadBox
          label="Closing Couple Cutout"
          value={String(val("closing.coupleCutout", defaults.closing.coupleCutout))}
          bindingPath="closing.coupleCutout"
          onUploaded={(url) => setField("closing.coupleCutout", url)}
          onClear={() => setField("closing.coupleCutout", "")}
          onFocusPreview={onFocusPreview}
          activeBindingPath={activeBindingPath}
        />

        <div className="grid grid-cols-2 gap-2">
          <FieldRow
            label="RSVP Button Label"
            bindingPath="closing.rsvpAction"
            value={String(val("closing.rsvpAction", defaults.closing.rsvpAction))}
            onChange={(v) => setField("closing.rsvpAction", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
          <FieldRow
            label="RSVP Update Label"
            bindingPath="closing.rsvpUpdateAction"
            value={String(val("closing.rsvpUpdateAction", defaults.closing.rsvpUpdateAction))}
            onChange={(v) => setField("closing.rsvpUpdateAction", v)}
            onFocusPreview={onFocusPreview}
            activeBindingPath={activeBindingPath}
          />
        </div>

        <FieldRow
          label="RSVP Support Note / Phone (optional)"
          bindingPath="rsvp.whatsappNumber"
          value={String(val("rsvp.whatsappNumber", ""))}
          onChange={(v) => setField("rsvp.whatsappNumber", v)}
          placeholder="e.g. +91 98765 43210"
          activeBindingPath={activeBindingPath}
        />
      </div>
    );
  }

  if (sectionId === "music") {
    const musicEnabled = val("music.enabled", true) !== false;
    const musicFile = String(val("music.file", defaults.music.file));
    const musicAutoplay = val("music.autoplay", true) !== false;
    const musicVolume =
      typeof val("music.volume", defaults.music.volume) === "number"
        ? Number(val("music.volume", defaults.music.volume))
        : defaults.music.volume;
    const clips: any[] = Array.isArray(
      val("closing.carouselClips", defaults.closing.carouselClips)
    )
      ? val("closing.carouselClips", defaults.closing.carouselClips)
      : [];

    const moveClip = (index: number, dir: -1 | 1) => {
      const targetIdx = index + dir;
      if (targetIdx < 0 || targetIdx >= clips.length) return;
      const next = [...clips];
      [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
      setField("closing.carouselClips", next);
    };

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-zinc-200 p-3 space-y-3 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#6B2737]">
              Background Music
            </span>
            <button
              type="button"
              onClick={() => setField("music.enabled", !musicEnabled)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                musicEnabled ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
              }`}
            >
              {musicEnabled ? "Enabled" : "Disabled"}
            </button>
          </div>
          <BlushMediaUploadBox
            label="Audio File (MP3 / M4A / WAV)"
            kind="audio"
            accept="audio/*"
            value={musicFile}
            bindingPath="music.file"
            onUploaded={(url) => {
              setField("music.file", url);
              setField("music.enabled", true);
            }}
            onClear={() => {
              setField("music.file", "");
              setField("music.enabled", false);
            }}
            activeBindingPath={activeBindingPath}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setField("music.file", "/music/theme.mp3");
                setField("music.enabled", true);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                musicFile === "/music/theme.mp3"
                  ? "border-[#6B2737] bg-[#6B2737]/10 text-[#6B2737]"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300"
              }`}
            >
              Use Default Ahvaanam Track
            </button>

            <label className="flex items-center gap-2 text-xs font-medium text-[#241E1C] cursor-pointer">
              <input
                type="checkbox"
                checked={musicAutoplay}
                onChange={(e) => setField("music.autoplay", e.target.checked)}
                className="accent-[#6B2737]"
              />
              <span>Auto-attempt playback on open</span>
            </label>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.8px] text-[#241E1C]/60">
              <span>Initial Volume</span>
              <span>{Math.round(musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={musicVolume}
              onChange={(e) => setField("music.volume", parseFloat(e.target.value))}
              className="w-full accent-[#6B2737] cursor-pointer"
            />
          </div>

          {musicFile && (
            <div className="pt-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.8px] text-[#241E1C]/60 mb-1">
                Preview Selected Audio
              </p>
              <audio controls src={musicFile} className="w-full h-9" preload="metadata" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#241E1C]/65">
            Closing Backdrop Video Clips ({clips.length})
          </span>
          <button
            type="button"
            onClick={() =>
              setField("closing.carouselClips", [
                ...clips,
                {
                  id: `clip-${Date.now()}`,
                  title: `Clip ${clips.length + 1}`,
                  videoSrc: "",
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#6B2737] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#531C29] cursor-pointer"
          >
            <Plus size={12} /> Add Clip
          </button>
        </div>

        <div className="space-y-3">
          {clips.map((clip, idx) => {
            const patchClip = (patch: Record<string, any>) => {
              const next = [...clips];
              next[idx] = { ...next[idx], ...patch };
              setField("closing.carouselClips", next);
            };
            const clipHeading = clip.title || `Clip ${idx + 1}`;
            return (
              <div
                key={clip.id || idx}
                className="rounded-xl border border-zinc-200 p-3 space-y-2.5 bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B2737]">
                    Clip {idx + 1}: {clipHeading}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveClip(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move Clip ${idx + 1} up`}
                      className="p-1 rounded border border-zinc-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveClip(idx, 1)}
                      disabled={idx === clips.length - 1}
                      aria-label={`Move Clip ${idx + 1} down`}
                      className="p-1 rounded border border-zinc-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setField(
                          "closing.carouselClips",
                          clips.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label={`Remove Clip ${idx + 1}`}
                      className="p-1 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                <FieldRow
                  label="Clip Identifier (Editor Only)"
                  bindingPath={`closing.carouselClips.${idx}.title`}
                  value={String(clip.title || "")}
                  onChange={(v) => patchClip({ title: v })}
                  placeholder={`Clip ${idx + 1}`}
                  helperText="For editor organization only — never displayed on the invitation."
                  activeBindingPath={activeBindingPath}
                />

                <BlushMediaUploadBox
                  label="Video File (MP4 / WebM)"
                  kind="video"
                  accept="video/mp4,video/webm,.mp4,.webm"
                  value={String(clip.videoSrc || "")}
                  bindingPath={`closing.carouselClips.${idx}.videoSrc`}
                  onUploaded={(url) => patchClip({ videoSrc: url })}
                  activeBindingPath={activeBindingPath}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (sectionId === "settings") {
    const clientEmailVal = String(clientEmail ?? (data as any)?.clientEmail ?? "");
    const trimmedEmail = clientEmailVal.trim();
    const hasEmailError =
      trimmedEmail.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    const sectionsFlags = val("sections", defaults.sections) || {};
    const middleOrder: string[] = (
      Array.isArray(val("sectionOrder", defaults.sectionOrder))
        ? val("sectionOrder", defaults.sectionOrder)
        : defaults.sectionOrder
    ).filter((id: string) =>
      ["details", "families", "celebrations", "gallery", "venue", "closing"].includes(id)
    );

    const middleLabels: Record<string, string> = {
      details: "Quick Details Strip",
      families: "Our Families",
      celebrations: "Wedding Events",
      gallery: "Wedding Gallery",
      venue: "Venue & Directions",
      closing: "Closing & Countdown",
    };

    const toggleFlag = (flag: string, nestedKey?: string) => {
      const current = sectionsFlags[flag] !== false;
      setField(`sections.${flag}`, !current);
      if (nestedKey) {
        setField(`${nestedKey}.enabled`, !current);
      }
    };

    const moveMiddle = (idx: number, dir: -1 | 1) => {
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= middleOrder.length) return;
      const nextMiddle = [...middleOrder];
      [nextMiddle[idx], nextMiddle[targetIdx]] = [nextMiddle[targetIdx], nextMiddle[idx]];
      setField("sectionOrder", ["hero", ...nextMiddle, "footer"]);
    };

    return (
      <div className="space-y-4">
        {/* Assigned Client Email (reuses existing Ahvaanam client linking & Resend publish workflow) */}
        <div className="flex flex-col gap-1.5 w-full bg-[#FAF9F6] p-3.5 border border-zinc-200/80 rounded-xl">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="blush-bliss-client-email"
              className="text-[9px] uppercase font-bold text-[#241E1C]/65 tracking-[1.5px]"
            >
              Assigned Client Email
            </label>
            <span className="text-[9px] text-[#C49B27] font-semibold">
              Links to Client Dashboard
            </span>
          </div>
          <input
            id="blush-bliss-client-email"
            type="email"
            placeholder="e.g. client@example.com"
            value={clientEmailVal}
            onChange={(e) => {
              const nextEmail = e.target.value;
              updateInvitationData((prev: any) => {
                const next = { ...prev, clientEmail: nextEmail };
                if (next.config) {
                  next.config = { ...next.config, clientEmail: nextEmail };
                }
                return next;
              });
            }}
            aria-invalid={hasEmailError}
            className={`bg-white border rounded-xl px-4 py-2 text-xs text-[#241E1C] outline-none font-medium w-full ${
              hasEmailError
                ? "border-red-400 focus:border-red-500"
                : "border-zinc-200 focus:border-[#C49B27]"
            }`}
          />
          {hasEmailError ? (
            <p className="text-[10px] font-semibold text-red-600 mt-0.5">
              Please enter a valid client email address (e.g. name@domain.com).
            </p>
          ) : (
            <p className="text-[10px] text-zinc-500 mt-0.5 leading-snug">
              The user with this email automatically sees this invitation in their dashboard and receives the Resend notification email once published.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-zinc-200 p-3 space-y-2 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#6B2737]">
            Section Visibility
          </p>
          {[
            { flag: "showHero", label: "Hero Section", nested: "hero" },
            { flag: "showDetails", label: "Quick Details Strip" },
            { flag: "showFamilies", label: "Our Families", nested: "families" },
            { flag: "showCelebrations", label: "Wedding Events", nested: "celebrationsSection" },
            { flag: "showGallery", label: "Wedding Gallery", nested: "gallery" },
            { flag: "showVenue", label: "Venue & Directions", nested: "venue" },
            { flag: "showClosing", label: "Closing & Countdown", nested: "closing" },
          ].map((item) => {
            const on = sectionsFlags[item.flag] !== false;
            return (
              <div
                key={item.flag}
                className="flex items-center justify-between py-1.5 border-b border-zinc-100 last:border-0"
              >
                <span className="text-xs font-medium text-[#241E1C]">{item.label}</span>
                <button
                  type="button"
                  onClick={() => toggleFlag(item.flag, item.nested)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    on ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
                  }`}
                >
                  {on ? "Shown" : "Hidden"}
                </button>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-zinc-200 p-3 space-y-2 bg-white">
          <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#6B2737]">
            Body Section Order
          </p>
          <p className="text-[10px] text-zinc-500">
            Hero remains fixed at top and the Ahvaanam footer remains fixed at the bottom.
          </p>
          {middleOrder.map((id, idx) => (
            <div
              key={id}
              className="flex items-center justify-between rounded-lg bg-[#FAF9F6] border border-zinc-200 px-3 py-2"
            >
              <span className="text-xs font-semibold text-[#241E1C]">
                {idx + 1}. {middleLabels[id] || id}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveMiddle(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 rounded border border-zinc-200 bg-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => moveMiddle(idx, 1)}
                  disabled={idx === middleOrder.length - 1}
                  className="p-1 rounded border border-zinc-200 bg-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
