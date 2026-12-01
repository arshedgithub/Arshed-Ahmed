import { useLocale } from "next-intl";
import Image from "next/image";
import type { ReactNode } from "react";
import { catalog } from "@/i18n/messages";
import type { Locale } from "@/i18n/routing";
import type { Project } from "@/lib/content";
import { projectCover, projectScreenshots } from "@/lib/project-images";
import { cn } from "@/lib/utils";

/*
 * Project covers, 16:10, in four variants:
 * - screenshot: the real cover.webp in a slim browser frame, plus a phone frame when a phone screenshot exists;
 * - diagram: an original flow diagram (Stripe lifecycle, RAG pipeline, WhatsApp agent, voice interview loop);
 * - metric: one headline fact with supporting facts;
 * - code: a short factual config-style card.
 * A real screenshot always wins. Without one, the project's fallback variant is drawn: never a placeholder, and
 * never a recreation of client UI. All text is live HTML/SVG text from the message catalogs, so it is translated,
 * selectable and read by screen readers through the alt/description.
 */

// Covers sit on a fixed dark surface in both themes; one accent colour.
const C = { bg: "#101317", grid: "rgba(255,255,255,0.045)", node: "#171b21", stroke: "#2d333c", fg: "#e8eaed", muted: "#99a1ad", accent: "#8fa8ff" };

type DiagramKey = "stripe" | "rag" | "whatsapp" | "voice";

type DiagramSpec = {
  cols: number;
  rows: number;
  nodes: { id: string; col: number; row: number; accent?: boolean }[];
  edges: [from: string, to: string][];
  lanes?: string[];
};

const diagrams: Record<DiagramKey, DiagramSpec> = {
  stripe: {
    cols: 5,
    rows: 2,
    nodes: [
      { id: "checkout", col: 0, row: 0 },
      { id: "subscription", col: 1, row: 0 },
      { id: "webhooks", col: 2, row: 0, accent: true },
      { id: "records", col: 3, row: 0 },
      { id: "dashboard", col: 4, row: 0 },
      { id: "proration", col: 1, row: 1 },
      { id: "refunds", col: 2, row: 1 },
    ],
    edges: [
      ["checkout", "subscription"],
      ["subscription", "webhooks"],
      ["webhooks", "records"],
      ["records", "dashboard"],
      ["subscription", "proration"],
      ["refunds", "webhooks"],
    ],
  },
  rag: {
    cols: 4,
    rows: 2,
    lanes: ["index", "answer"],
    nodes: [
      { id: "docs", col: 0, row: 0 },
      { id: "embed", col: 1, row: 0 },
      { id: "qdrant", col: 2, row: 0, accent: true },
      { id: "question", col: 0, row: 1 },
      { id: "retrieve", col: 1, row: 1 },
      { id: "llm", col: 2, row: 1 },
      { id: "reply", col: 3, row: 1 },
    ],
    edges: [
      ["docs", "embed"],
      ["embed", "qdrant"],
      ["qdrant", "retrieve"],
      ["question", "retrieve"],
      ["retrieve", "llm"],
      ["llm", "reply"],
    ],
  },
  whatsapp: {
    cols: 5,
    rows: 1,
    nodes: [
      { id: "customer", col: 0, row: 0 },
      { id: "twilio", col: 1, row: 0 },
      { id: "service", col: 2, row: 0, accent: true },
      { id: "llm", col: 3, row: 0 },
      { id: "reply", col: 4, row: 0 },
    ],
    edges: [
      ["customer", "twilio"],
      ["twilio", "service"],
      ["service", "llm"],
      ["llm", "reply"],
    ],
  },
  voice: {
    cols: 5,
    rows: 1,
    nodes: [
      { id: "speak", col: 0, row: 0 },
      { id: "stt", col: 1, row: 0 },
      { id: "llm", col: 2, row: 0, accent: true },
      { id: "tts", col: 3, row: 0 },
      { id: "feedback", col: 4, row: 0 },
    ],
    edges: [
      ["speak", "stt"],
      ["stt", "llm"],
      ["llm", "tts"],
      ["tts", "feedback"],
    ],
  },
};

const W = 800;
const H = 500;
// Labels must stay legible when the 800-unit cover is shown about 500px wide on a card (about 13px text).
const PAD = 28;
const GAP = 20;
const NODE_H = 104;
const FONT = 20;

/** Splits a label into at most two lines near the middle when it is too long for the box. */
function wrap(label: string, maxChars: number) {
  if (label.length <= maxChars) return [label];
  // Break at the space or hyphen nearest the middle; a hyphen stays at the end of the first line.
  const mid = label.length / 2;
  let best = -1;
  for (let i = 0; i < label.length; i++) {
    if ((label[i] === " " || label[i] === "-") && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  if (best < 0) return [label];
  return label[best] === "-" ? [label.slice(0, best + 1), label.slice(best + 1)] : [label.slice(0, best), label.slice(best + 1)];
}

/** Original flow diagram as inline SVG. Mirrored in RTL so the flow reads in the page's direction. */
export function FlowDiagram({ diagram, className }: { diagram: DiagramKey; className?: string }) {
  const locale = useLocale() as Locale;
  const rtl = locale === "ar";
  const copy = catalog(locale).covers[diagram] as { title: string; nodes: Record<string, string>; lanes?: Record<string, string> };
  const spec = diagrams[diagram];
  const w = (W - PAD * 2 - GAP * (spec.cols - 1)) / spec.cols;
  const rowY = (row: number) => (spec.rows === 1 ? 220 : row === 0 ? 132 : 318);
  const colX = (col: number) => {
    const x = PAD + col * (w + GAP);
    return rtl ? W - x - w : x;
  };
  const box = new Map(spec.nodes.map((n) => [n.id, { x: colX(n.col), y: rowY(n.row), ...n }]));
  const maxChars = Math.floor((w - 14) / (FONT * 0.56));
  const marker = `cover-arrow-${diagram}`;
  const title = copy.title;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("block size-full", className)} role="img" aria-label={title} direction={rtl ? "rtl" : "ltr"}>
      <defs>
        <pattern id={`grid-${diagram}`} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke={C.grid} strokeWidth="1" />
        </pattern>
        <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill={C.accent} />
        </marker>
      </defs>
      <rect width={W} height={H} fill={C.bg} />
      <rect width={W} height={H} fill={`url(#grid-${diagram})`} />
      <text x={rtl ? W - PAD : PAD} y={58} fill={C.muted} fontSize="24" fontWeight="500">
        {title}
      </text>

      {spec.lanes?.map((lane, i) => (
        <text key={lane} x={rtl ? W - PAD : PAD} y={rowY(i) - 14} fill={C.muted} fontSize="18">
          {copy.lanes?.[lane]}
        </text>
      ))}

      {spec.edges.map(([from, to]) => {
        const a = box.get(from)!;
        const b = box.get(to)!;
        let d: string;
        if (a.row === b.row) {
          const forward = rtl ? b.x < a.x : b.x > a.x;
          const x1 = forward !== rtl ? a.x + w : a.x;
          const x2 = forward !== rtl ? b.x - 3 : b.x + w + 3;
          const y = a.y + NODE_H / 2;
          d = `M${x1} ${y} L${x2} ${y}`;
        } else {
          const down = b.y > a.y;
          const x1 = a.x + w / 2;
          const x2 = b.x + w / 2;
          const y1 = down ? a.y + NODE_H : a.y;
          const y2 = down ? b.y - 3 : b.y + NODE_H + 3;
          const my = (y1 + y2) / 2;
          d = `M${x1} ${y1} C${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
        }
        return <path key={`${from}-${to}`} d={d} fill="none" stroke={C.accent} strokeOpacity="0.75" strokeWidth="1.6" markerEnd={`url(#${marker})`} />;
      })}

      {spec.nodes.map((n) => {
        const b = box.get(n.id)!;
        const lines = wrap(copy.nodes[n.id], maxChars);
        const cy = b.y + NODE_H / 2;
        return (
          <g key={n.id}>
            <rect x={b.x} y={b.y} width={w} height={NODE_H} rx="10" fill={C.node} stroke={n.accent ? C.accent : C.stroke} strokeWidth={n.accent ? 1.5 : 1} />
            <text x={b.x + w / 2} y={cy - (lines.length - 1) * 13 + 7} textAnchor="middle" fill={C.fg} fontSize={FONT} fontWeight="500">
              {lines.map((line, i) => (
                <tspan key={i} x={b.x + w / 2} dy={i === 0 ? 0 : 26}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Surface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("relative size-full overflow-hidden", className)}
      style={{
        background: C.bg,
        backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
        color: C.fg,
      }}
    >
      {children}
    </div>
  );
}

function MetricCover({ copyKey }: { copyKey: "flow" }) {
  const locale = useLocale() as Locale;
  const copy = catalog(locale).covers[copyKey];
  return (
    <Surface className="flex flex-col justify-center gap-3 p-[8%]">
      <p className="flex items-center gap-3 text-[clamp(2rem,6cqw,3.5rem)] leading-none font-semibold" style={{ color: C.fg }}>
        <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: "#4ad48a" }} />
        {copy.value}
      </p>
      <p className="max-w-[28ch] text-[clamp(0.95rem,2.4cqw,1.25rem)]" style={{ color: C.muted }}>
        {copy.label}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {copy.facts.map((f) => (
          <li key={f} className="rounded-md border px-2.5 py-1 text-xs" style={{ borderColor: C.stroke, color: C.fg }}>
            <bdi>{f}</bdi>
          </li>
        ))}
      </ul>
    </Surface>
  );
}

function CodeCover({ project }: { project: Project }) {
  const locale = useLocale() as Locale;
  const comment = catalog(locale).covers.marketplace.comment;
  const stack = project.stack.flatMap((g) => g.items).slice(0, 4);
  const k = (s: string) => <span style={{ color: C.accent }}>{s}</span>;
  const str = (s: string) => <span style={{ color: "#c9d4a6" }}>&quot;{s}&quot;</span>;
  return (
    <Surface className="flex items-center p-[7%]">
      {/* Code reads left to right in both languages. */}
      <pre
        dir="ltr"
        className="w-full overflow-hidden text-[clamp(0.75rem,2.3cqw,1.05rem)] leading-relaxed whitespace-pre-wrap"
        // A monospace face on both pages (the Arabic page has no Latin mono font of its own).
        style={{ color: C.fg, fontFamily: "var(--font-plex-mono, ui-monospace), ui-monospace, SFMono-Regular, Consolas, monospace" }}
      >
        <span style={{ color: C.muted }}>{"// "}</span>
        <bdi style={{ color: C.muted }}>{comment}</bdi>
        {"\n"}
        {k("const")} marketplace = {"{\n"}
        {"  "}status: {str("in-development")},{"\n"}
        {"  "}stack: [{stack.map((s, i) => <span key={s}>{str(s)}{i < stack.length - 1 ? ", " : ""}</span>)}],{"\n"}
        {"  "}i18n: {str("locale-based routing")},{"\n"}
        {"}"};
      </pre>
    </Surface>
  );
}

/**
 * The 16:10 cover. `zoom` enables the card hover (image scale 1.03, at most 250ms, none with reduced motion).
 */
export function ProjectCover({
  project,
  sizes,
  preload,
  zoom = false,
  className,
}: {
  project: Project;
  sizes: string;
  preload?: boolean;
  zoom?: boolean;
  className?: string;
}) {
  const cover = projectCover(project);
  const phone = projectScreenshots(project).find((s) => s.device === "phone");
  const zoomClass = zoom ? "transition-transform duration-200 ease-out motion-safe:group-hover:scale-[1.03]" : undefined;
  const fallback = project.coverFallback;

  return (
    <div className={cn("relative aspect-[16/10] overflow-hidden rounded-control border border-line bg-surface", className)} style={{ containerType: "inline-size" }}>
      {cover ? (
        <>
          <div className="flex h-5 items-center gap-1.5 border-b border-line px-2.5" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-line-strong" />
            <span className="size-1.5 rounded-full bg-line-strong" />
            <span className="size-1.5 rounded-full bg-line-strong" />
          </div>
          <div className={cn("relative h-[calc(100%-1.25rem)]", zoomClass)}>
            <Image src={cover.src} alt={cover.alt} fill sizes={sizes} preload={preload} className="object-cover object-top" />
          </div>
          {phone && (
            <div className="absolute end-3 bottom-3 w-[18%] overflow-hidden rounded-[0.9rem] border-[3px] border-line-strong bg-surface shadow-overlay">
              <div className="relative aspect-[390/845]">
                <Image src={phone.src} alt={phone.alt} fill sizes="120px" className="object-cover object-top" />
              </div>
            </div>
          )}
        </>
      ) : (
        <div className={cn("size-full", zoomClass)}>
          {fallback.variant === "diagram" && <FlowDiagram diagram={fallback.diagram} />}
          {fallback.variant === "metric" && <MetricCover copyKey={fallback.key} />}
          {fallback.variant === "code" && <CodeCover project={project} />}
        </div>
      )}
    </div>
  );
}
