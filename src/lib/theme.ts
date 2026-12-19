import type { Theme } from "@openuidev/intelligent-ui-library";

// NammaKasa palette: brand red #DD3333, deep red #B91C1C, ink #111827, greys.
const charts = {
  intelligentChart1: "#DD3333",
  intelligentChart3: "#F59E0B",
  intelligentChart4: "#16A34A",
  intelligentChart5: "#F6A5A5",
  intelligentChart6: "#6B7280",
};

export const NK_LIGHT: Theme = {
  ...charts,
  intelligentChart2: "#111827",
  intelligentDanger: "#DD3333",
  intelligentDangerSoft: "#FDE7E7",
  intelligentBadgeDanger: "#B91C1C",
  intelligentBadgeDangerSoft: "#FDE7E7",
  intelligentFocus: "#DD3333",
  intelligentBorder: "#E5E7EB",
  intelligentRadiusLg: "20px",
};

export const NK_DARK: Theme = {
  ...charts,
  intelligentChart2: "#E5E7EB",
  intelligentDanger: "#F87171",
  intelligentBadgeDanger: "#FCA5A5",
  intelligentFocus: "#F87171",
};
