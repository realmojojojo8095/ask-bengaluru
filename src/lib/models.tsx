import type { ModelOption } from "@openuidev/react-ui";

// Set NEXT_PUBLIC_DEFAULT_MODEL (e.g. "anthropic/claude-haiku-5.5") once the account has credits.
export const DEFAULT_MODEL = process.env.NEXT_PUBLIC_DEFAULT_MODEL || "google/gemini-4-neon-free";

// Per-model { light, dark } logo pairs — the switcher swaps them by theme.
const logo = {
  anthropic: {
    light: <img src="/logos/anthropic-light.svg" alt="" />,
    dark: <img src="/logos/anthropic-dark.svg" alt="" />,
  },
  openai: {
    light: <img src="/logos/openai-light.svg" alt="" />,
    dark: <img src="/logos/openai-dark.svg" alt="" />,
  },
  google: {
    light: <img src="/logos/google-light.svg" alt="" />,
    dark: <img src="/logos/google-dark.svg" alt="" />,
  },
};

// The app's model menu, a curated subset of https://www.openui.com/cloud/gateway/models.
// `group` drives the dropdown sections, in this order.
export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: "google/gemini-4-neon-free",
    name: "Gemini 4 Neon",
    group: "Included",
    badge: "Free",
    logo: logo.google,
  },
  {
    id: "google/gemini-4-hydrogen-free",
    name: "Gemini 4 Hydrogen",
    group: "Included",
    badge: "Free",
    logo: logo.google,
  },
  {
    id: "google/gemini-4-carbon-free",
    name: "Gemini 4 Carbon",
    group: "Included",
    badge: "Free",
    logo: logo.google,
  },

  {
    id: "anthropic/claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    group: "Anthropic",
    logo: logo.anthropic,
  },
  {
    id: "anthropic/claude-sonnet-5.5",
    name: "Claude Sonnet 5.5",
    group: "Anthropic",
    logo: logo.anthropic,
  },
  {
    id: "anthropic/claude-opus-5.5",
    name: "Claude Opus 5.5",
    group: "Anthropic",
    logo: logo.anthropic,
  },
  {
    id: "anthropic/claude-opus-5",
    name: "Claude Opus 5",
    group: "Anthropic",
    logo: logo.anthropic,
  },
  {
    id: "anthropic/claude-sonnet-5",
    name: "Claude Sonnet 5",
    group: "Anthropic",
    logo: logo.anthropic,
  },

];

const MODEL_IDS = new Set(MODEL_OPTIONS.map((model) => model.id));

/** Absent → default; unknown → null (the route rejects it). */
export function resolveRequestedModel(model: unknown): string | null {
  if (model === undefined || model === null || model === "") return DEFAULT_MODEL;
  return typeof model === "string" && MODEL_IDS.has(model) ? model : null;
}
