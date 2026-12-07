"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { TemplateRenderProps } from "./types";

function TemplateChunkFallback() {
  return (
    <div className="min-h-screen bg-[#2D1D24] flex items-center justify-center p-6 text-center">
      <div className="h-8 w-8 rounded-full border-2 border-[#E6B8C0]/30 border-t-[#E6B8C0] animate-spin" />
    </div>
  );
}

const BlushBlissDynamic = dynamic(
  () =>
    import("@/components/templates/blush-bliss/BlushBlissTemplate").then(
      (m) => m.BlushBlissTemplate
    ),
  { ssr: true, loading: () => <TemplateChunkFallback /> }
);

const RoseMandapDynamic = dynamic(
  () =>
    import("@/components/templates/rose-mandap").then(
      (m) => m.roseMandapDefinition.Component
    ),
  { ssr: true }
);

const RoyalTempleDynamic = dynamic(
  () =>
    import("@/components/templates/royal-temple").then(
      (m) => m.royalTempleDefinition.Component
    ),
  { ssr: true }
);

const EmeraldPalaceDynamic = dynamic(
  () =>
    import("@/components/templates/emerald-palace").then(
      (m) => m.emeraldPalaceDefinition.Component
    ),
  { ssr: true }
);

const LotusMandapamDynamic = dynamic(
  () =>
    import("@/components/templates/lotus-mandapam").then(
      (m) => m.lotusMandapamDefinition.Component
    ),
  { ssr: true }
);

const SacredCourtyardDynamic = dynamic(
  () =>
    import("@/components/templates/lotus-mandapam").then(
      (m) => m.sacredCourtyardDefinition.Component
    ),
  { ssr: true }
);

const PelliPandiriDynamic = dynamic(
  () =>
    import("@/components/templates/pelli-pandiri").then(
      (m) => m.pelliPandiriDefinition.Component
    ),
  { ssr: true }
);

const GopuramDynamic = dynamic(
  () =>
    import("@/components/templates/gopuram").then(
      (m) => m.gopuramDefinition.Component
    ),
  { ssr: true }
);

const DYNAMIC_MAP: Record<string, ComponentType<TemplateRenderProps>> = {
  "blush-bliss": BlushBlissDynamic,
  "rose-mandap": RoseMandapDynamic,
  "royal-temple": RoyalTempleDynamic,
  "emerald-palace": EmeraldPalaceDynamic,
  "lotus-mandapam": LotusMandapamDynamic,
  "lotus-mandap": LotusMandapamDynamic,
  "sacred-courtyard": SacredCourtyardDynamic,
  "pelli-pandiri": PelliPandiriDynamic,
  gopuram: GopuramDynamic,
};

const LEGACY_THEMES = new Set([
  "floral-garden",
  "south-indian",
  "palace-luxury",
  "lotus-serenity",
  "marigold",
  "peacock",
  "heritage",
  "moonlight",
  "grand-mandap",
  "wedding-premium",
  "azure-serenity",
]);

export function resolveDynamicTemplateComponent(
  id: string
): ComponentType<TemplateRenderProps> | null {
  if (!id) return null;
  const normalizedId = id.trim().toLowerCase();
  if (DYNAMIC_MAP[normalizedId]) return DYNAMIC_MAP[normalizedId];

  if (normalizedId === "lotus_mandap") return DYNAMIC_MAP["lotus-mandapam"];
  if (normalizedId === "sacred_courtyard") return DYNAMIC_MAP["sacred-courtyard"];
  if (LEGACY_THEMES.has(normalizedId)) return DYNAMIC_MAP["royal-temple"];

  return null;
}
