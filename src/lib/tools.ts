import { nammakasaTools } from "@/lib/tools/nammakasa";

export const appTools = {
  ...nammakasaTools,
} as const;

export const appToolNames = new Set(Object.keys(appTools));
