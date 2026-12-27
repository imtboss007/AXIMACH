import { USER_PROCESS_ICON_CATALOG, USER_PROCESS_ICON_SOURCES, type UserProcessIcon } from "./userProcessIconCatalog.data";
import manufacturingProcessSpriteUrl from "./assets/manufacturing-process-icons.webp";

export type { UserProcessIcon } from "./userProcessIconCatalog.data";
export { USER_PROCESS_ICON_CATALOG, USER_PROCESS_ICON_SOURCES };

export const USER_PROCESS_ICON_SPRITE_URL = manufacturingProcessSpriteUrl;

export function normaliseProcessIconText(value: string): string {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/centre/g, "center")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const iconById = new Map(USER_PROCESS_ICON_CATALOG.map((item) => [item.id, item]));
const exactIndex = new Map<string, UserProcessIcon[]>();
for (const item of USER_PROCESS_ICON_CATALOG) {
  for (const phrase of [item.name, ...(item.aliases || [])]) {
    const key = normaliseProcessIconText(phrase);
    if (!key) continue;
    const matches = exactIndex.get(key) || [];
    matches.push(item);
    exactIndex.set(key, matches);
  }
}

export function findUserProcessIconById(id?: string | null): UserProcessIcon | undefined {
  return id ? iconById.get(id) : undefined;
}

function chooseBest(matches: UserProcessIcon[], category = ""): UserProcessIcon | undefined {
  const categoryKey = normaliseProcessIconText(category);
  return [...matches].sort((a, b) => {
    const categoryScoreA = categoryKey && normaliseProcessIconText(a.category) === categoryKey ? 30 : 0;
    const categoryScoreB = categoryKey && normaliseProcessIconText(b.category) === categoryKey ? 30 : 0;
    return (b.priority + categoryScoreB) - (a.priority + categoryScoreA) || a.id.localeCompare(b.id);
  })[0];
}

/** Deterministic exact/alias lookup shared by Icon Studio and all AXIMACH process renderers. */
export function findManufacturingProcessIcon(label: string, category = ""): UserProcessIcon | undefined {
  const parts = String(label || "")
    .split(/[·|•\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const queries = [...new Set([String(label || "").trim(), ...parts])].filter(Boolean);
  for (const query of queries) {
    const exact = exactIndex.get(normaliseProcessIconText(query))?.filter((item) => !item.referenceOnly);
    if (exact?.length) return chooseBest(exact, category);
  }

  const queryText = normaliseProcessIconText(label);
  if (queryText.length >= 5) {
    const partial: Array<{ item: UserProcessIcon; score: number }> = [];
    for (const item of USER_PROCESS_ICON_CATALOG) {
      if (item.referenceOnly) continue;
      const phrases = [item.name, ...(item.aliases || [])].map(normaliseProcessIconText);
      const matched = phrases.find((phrase) => phrase.length >= 5 && (queryText.includes(phrase) || phrase.includes(queryText)));
      if (matched) partial.push({ item, score: item.priority + Math.min(matched.length, 40) });
    }
    if (partial.length) {
      partial.sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
      return partial[0].item;
    }
  }

  const categoryKey = normaliseProcessIconText(category);
  if (categoryKey) {
    const categoryMatches = exactIndex.get(categoryKey)?.filter((item) => !item.referenceOnly);
    if (categoryMatches?.length) return chooseBest(categoryMatches, category);
  }
  return undefined;
}
