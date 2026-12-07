import { TemplateDefinition } from "./types";
import { roseMandapDefinition } from "@/components/templates/rose-mandap";
import { royalTempleDefinition } from "@/components/templates/royal-temple";
import { emeraldPalaceDefinition } from "@/components/templates/emerald-palace";
import { lotusMandapamDefinition, sacredCourtyardDefinition } from "@/components/templates/lotus-mandapam";
import { pelliPandiriDefinition } from "@/components/templates/pelli-pandiri";
import { gopuramDefinition } from "@/components/templates/gopuram";
import { blushBlissDefinition } from "@/components/templates/blush-bliss";

/**
 * Internal static registry mapping templateId -> TemplateDefinition.
 */
const TEMPLATE_REGISTRY: Map<string, TemplateDefinition> = new Map();

// Register the production templates
TEMPLATE_REGISTRY.set(roseMandapDefinition.id, roseMandapDefinition);
TEMPLATE_REGISTRY.set(royalTempleDefinition.id, royalTempleDefinition);
TEMPLATE_REGISTRY.set(emeraldPalaceDefinition.id, emeraldPalaceDefinition);
TEMPLATE_REGISTRY.set(lotusMandapamDefinition.id, lotusMandapamDefinition);
TEMPLATE_REGISTRY.set("lotus-mandap", { ...lotusMandapamDefinition, id: "lotus-mandap" });
TEMPLATE_REGISTRY.set(sacredCourtyardDefinition.id, sacredCourtyardDefinition);
TEMPLATE_REGISTRY.set(pelliPandiriDefinition.id, pelliPandiriDefinition);
TEMPLATE_REGISTRY.set(gopuramDefinition.id, gopuramDefinition);
TEMPLATE_REGISTRY.set(blushBlissDefinition.id, blushBlissDefinition);

/**
 * Registers a new template definition in the engine.
 */
export function registerTemplate(definition: TemplateDefinition): void {
  if (TEMPLATE_REGISTRY.has(definition.id)) {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[TemplateEngine] Template "${definition.id}" is already registered. Overwriting with new definition.`);
    }
  }
  TEMPLATE_REGISTRY.set(definition.id, definition);
}

/**
 * Retrieves a template definition by its ID.
 * Returns undefined if no template is found matching the ID.
 */
export function getTemplate(id: string): TemplateDefinition | undefined {
  if (!id) return undefined;
  const normalizedId = id.trim().toLowerCase();
  
  if (TEMPLATE_REGISTRY.has(normalizedId)) {
    return TEMPLATE_REGISTRY.get(normalizedId);
  }

  // Alias fallbacks for lotus-mandap variants
  if (
    normalizedId === "lotus-mandap" ||
    normalizedId === "lotus_mandap" ||
    normalizedId === "lotus-mandapam" ||
    normalizedId === "sacred-courtyard" ||
    normalizedId === "sacred_courtyard"
  ) {
    return TEMPLATE_REGISTRY.get("lotus-mandapam") || TEMPLATE_REGISTRY.get("lotus-mandap");
  }

  // Graceful fallback for any previously published invitations using older legacy themes
  const legacyThemes = [
    "floral-garden", "south-indian", "palace-luxury", "lotus-serenity", 
    "marigold", "peacock", "heritage", "moonlight", "grand-mandap", 
    "wedding-premium", "azure-serenity"
  ];
  if (legacyThemes.includes(normalizedId)) {
    return TEMPLATE_REGISTRY.get("royal-temple");
  }

  return undefined;
}

/**
 * Returns all currently registered template definitions.
 */
export function getAllTemplates(): TemplateDefinition[] {
  return Array.from(TEMPLATE_REGISTRY.values());
}

/**
 * Returns all templates for a specific category (e.g. "wedding").
 */
export function getTemplatesByCategory(category: string): TemplateDefinition[] {
  const cat = (category || "").toLowerCase();
  return getAllTemplates().filter((t) => t.category.toLowerCase() === cat);
}

/**
 * Checks whether a template ID exists in the registry.
 */
export function hasTemplate(id: string): boolean {
  if (!id) return false;
  return !!getTemplate(id);
}
