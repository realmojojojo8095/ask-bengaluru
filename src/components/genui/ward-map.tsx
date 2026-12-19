"use client";

import { defineComponent } from "@openuidev/react-lang";
import { track } from "@/lib/track";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

// NammaKasa colours: light blush to brand red to deep red.
const NK_SCALE = ["#FDE7E7", "#F6A5A5", "#DD3333", "#B91C1C", "#7F1D1D"];

type Pin = { lat: number; lng: number; open: boolean; days: number };

type Ward = { id: number; n: string; c: string; s: string; ll: [number, number]; r: number[][][] };

let wardsPromise: Promise<Ward[]> | null = null;
function loadWards(): Promise<Ward[]> {
  wardsPromise ??= fetch("/wards.json").then((r) => r.json());
  return wardsPromise;
}

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function scaleColor(t: number) {
  const x = Math.max(0, Math.min(1, t)) * (NK_SCALE.length - 1);
  const i = Math.min(Math.floor(x), NK_SCALE.length - 2);
  const a = hexToRgb(NK_SCALE[i]);
  const b = hexToRgb(NK_SCALE[i + 1]);
  const f = x - i;
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

const LAT0 = Math.cos((12.97 * Math.PI) / 180);
const project = ([lng, lat]: number[]) => [lng * LAT0 * 1000, -lat * 1000];

function WardMapView({
  wards,
  label,
  height,
}: {
  wards: { ward_id: number; value: number }[];
  label?: string | null;
  height?: number | null;
}) {
  const [all, setAll] = useState<Ward[] | null>(null);
  const [hover, setHover] = useState<{ w: Ward; v?: number; x: number; y: number } | null>(null);
  const [pins, setPins] = useState<Pin[]>([]);

  useEffect(() => {
    let live = true;
    loadWards().then((w) => live && setAll(w));
    return () => {
      live = false;
    };
  }, []);

  const values = useMemo(() => {
    const m = new Map<number, number>();
    for (const w of wards ?? []) {
      const id = Number(w?.ward_id);
      const v = Number(w?.value);
      if (Number.isFinite(id) && Number.isFinite(v)) m.set(id, v);
    }
    return m;
  }, [wards]);

  const geo = useMemo(() => {
    if (!all) return null;
    const paths = all.map((w) => ({
      w,
      d: w.r
        .map(
          (ring) =>
            "M" +
            ring
              .map((p) => {
                const [x, y] = project(p);
                return `${x.toFixed(2)},${y.toFixed(2)}`;
              })
              .join("L") +
            "Z",
        )
        .join(""),
    }));
    // Fit to the wards with data when they are a small part of the city, else the whole city.
    const focus = values.size > 0 && values.size < 120 ? all.filter((w) => values.has(w.id)) : all;
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const w of focus)
      for (const ring of w.r)
        for (const p of ring) {
          const [x, y] = project(p);
          x0 = Math.min(x0, x);
          y0 = Math.min(y0, y);
          x1 = Math.max(x1, x);
          y1 = Math.max(y1, y);
        }
    const pad = Math.max(Math.max(x1 - x0, y1 - y0) * 0.08, values.size < 4 ? 30 : 8);
    return { paths, vb: [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2] };
  }, [all, values]);

  // Zoomed in on a few wards: show each report as a pin (red open, green cleared).
  const pinWards = values.size > 0 && values.size <= 6 ? [...values.keys()].sort().join(",") : "";
  useEffect(() => {
    if (!pinWards) return;
    let live = true;
    fetch(`/api/pins?wards=${pinWards}`)
      .then((r) => r.json())
      .then((d: { pins?: Pin[] }) => live && setPins(d.pins ?? []))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [pinWards]);
  const shownPins = pinWards ? pins : [];

  const nums = [...values.values()];
  const min = nums.length ? Math.min(...nums) : 0;
  const max = nums.length ? Math.max(...nums) : 1;
  const t = (v: number) => (max === min ? 1 : (v - min) / (max - min));
  const h = height && height > 120 ? Math.min(height, 720) : 380;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: h,
          borderRadius: 16,
          overflow: "hidden",
          border: "1px solid var(--openui-intelligent-border, #E5E7EB)",
          background: "var(--openui-intelligent-surface, #F9FAFB)",
        }}
        onMouseLeave={() => setHover(null)}
      >
        {!geo ? (
          <div style={{ padding: 16, fontSize: 13, opacity: 0.6 }}>Loading map…</div>
        ) : (
          <svg
            viewBox={geo.vb.join(" ")}
            preserveAspectRatio="xMidYMid meet"
            style={{ width: "100%", height: "100%", display: "block" }}
            role="img"
            aria-label={`Bengaluru ward map${label ? `: ${label}` : ""}`}
          >
            {geo.paths.map(({ w, d }) => {
              const v = values.get(w.id);
              const has = v !== undefined;
              const isHover = hover?.w.id === w.id;
              return (
                <path
                  key={w.id}
                  d={d}
                  fill={has ? scaleColor(shownPins.length ? 0.12 : t(v)) : "var(--openui-intelligent-canvas, #FFFFFF)"}
                  fillOpacity={has ? 1 : 0.55}
                  stroke={isHover ? "#111827" : "var(--openui-intelligent-border-strong, #D1D5DB)"}
                  strokeWidth={isHover ? 1.6 : 0.5}
                  vectorEffect="non-scaling-stroke"
                  style={{ cursor: "pointer", transition: "fill 300ms" }}
                  onMouseMove={(e) => {
                    const box = (e.currentTarget.ownerSVGElement?.parentElement as HTMLElement).getBoundingClientRect();
                    setHover({ w, v, x: e.clientX - box.left, y: e.clientY - box.top });
                  }}
                  onClick={() => {
                    track("map_ward_opened");
                    window.open(`https://nammakasa.in/ward/${w.s}`, "_blank", "noopener");
                  }}
                />
              );
            })}
            {shownPins.map((p, i) => {
              const [x, y] = project([p.lng, p.lat]);
              const r = geo.vb[2] / 140;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={r}
                  fill={p.open ? "#DD3333" : "#16A34A"}
                  stroke="#fff"
                  strokeWidth={r * 0.35}
                  opacity={0.9}
                  pointerEvents="none"
                />
              );
            })}
          </svg>
        )}
        {hover && (
          <div
            style={{
              position: "absolute",
              left: Math.min(hover.x + 12, 9999),
              top: hover.y + 12,
              pointerEvents: "none",
              background: "#111827",
              color: "#fff",
              borderRadius: 10,
              padding: "6px 10px",
              fontSize: 12,
              lineHeight: 1.35,
              boxShadow: "0 4px 16px rgba(0,0,0,.2)",
              whiteSpace: "nowrap",
              transform: hover.x > 260 ? "translateX(calc(-100% - 24px))" : undefined,
            }}
          >
            <div style={{ fontWeight: 600 }}>{hover.w.n}</div>
            <div style={{ opacity: 0.75 }}>
              {hover.w.c} corporation
              {hover.v !== undefined ? ` · ${hover.v.toLocaleString("en-IN")} ${label ?? ""}` : ""}
            </div>
          </div>
        )}
        <div
          style={{
            position: "absolute",
            right: 10,
            bottom: 8,
            fontSize: 10,
            opacity: 0.55,
            pointerEvents: "none",
          }}
        >
          {shownPins.length > 0
            ? `${shownPins.filter((p) => p.open).length} open (red) · ${shownPins.filter((p) => !p.open).length} cleared (green) · tap a ward to open it`
            : "Tap a ward to open it on NammaKasa"}
        </div>
      </div>
      {nums.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
          <span style={{ opacity: 0.7 }}>{min.toLocaleString("en-IN")}</span>
          <div
            style={{
              flex: "0 1 220px",
              height: 8,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${NK_SCALE.join(",")})`,
            }}
          />
          <span style={{ opacity: 0.7 }}>{max.toLocaleString("en-IN")}</span>
          {label && <span style={{ opacity: 0.7 }}>{label}</span>}
        </div>
      )}
    </div>
  );
}

export const WardMap = defineComponent({
  name: "WardMap",
  description:
    "Map of Bengaluru's 369 wards, shaded in NammaKasa red by value (darker = more). wards: [{ward_id, value}] where ward_id is the ward_id (1-369) the NammaKasa tools return, never a ward number inside a corporation. label names the measure, e.g. \"open reports\" or \"days oldest open\". Wards without a value show as outlines; the map zooms to the given wards when they are few. Hover shows the name, tap opens the ward page. With 1 to 6 wards it also pins every report (red open, green cleared) automatically.",
  props: z.object({
    wards: z.array(z.object({ ward_id: z.number(), value: z.number() })),
    label: z.string().optional(),
    height: z.number().optional(),
  }),
  component: ({ props }) => (
    <WardMapView wards={props.wards} label={props.label} height={props.height} />
  ),
});
