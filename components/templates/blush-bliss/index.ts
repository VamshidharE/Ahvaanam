import { TemplateDefinition } from "@/lib/template-engine/types";
import { BlushBlissTemplate } from "./BlushBlissTemplate";

export const blushBlissDefinition: TemplateDefinition = {
  id: "blush-bliss",
  name: "Blush & Bliss",
  category: "wedding",
  version: "1.0.0",
  description: "Romantic, dreamy and contemporary Indian wedding invitation.",
  tags: ["romantic", "blush", "contemporary", "editorial", "scroll-stack"],

  capabilities: {
    supportsProcessionVideo: false,
    supportsMusic: true,
    supportsGallery: true,
    supportsCountdown: true,
    supportsStoryTimeline: false,
    supportsFamilyTree: true,
    supportsCustomGanesha: false,
    supportsInteractiveEnvelope: true,
  },

  assets: {
    thumbnail: "/images/themes/blush-bliss.webp",
    preview: "/images/themes/blush-bliss.webp",
    backgrounds: {
      main: "/templates/blush-bliss/cutouts/hero-couple.webp",
    },
    decorations: {
      floralCluster: "/templates/blush-bliss/floral/blush-rose-cluster.webp",
    },
  },

  tokens: {
    fonts: {
      heading: "'Cormorant Garamond', Georgia, serif",
      body: "'Plus Jakarta Sans', -apple-system, sans-serif",
      accent: "'Bebas Neue', sans-serif",
    },
    colors: {
      primary: "#6B2737",
      secondary: "#B86B77",
      accent: "#E6B8C0",
      background: "#FBF5F2",
      surface: "#F6ECE8",
      text: "#2D1D24",
      mutedText: "#785A63",
      border: "rgba(45, 29, 36, 0.12)",
    },
  },

  Component: BlushBlissTemplate,
};
