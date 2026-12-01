/**
 * Facts shared by every locale: names, URLs, dates, tech names, statuses and structure.
 * Anything people read as a sentence or label lives in messages/<locale>.json; src/lib/content.ts joins the two.
 *
 * HONESTY RULE: facts come from the CV or from Arshed directly. Do not add metrics, clients, testimonials,
 * users or dates that are not confirmed. Unknown values are placeholders that start with "TODO_" (see todo.ts):
 * they render as a visible marker in development and are left out of production builds.
 * Every placeholder is listed in TODO_CONTENT.md.
 */

/** Canonical host. The apex 308s to www on Vercel today, so www is canonical (see README, "Canonical host"). */
export const SITE_URL = "https://www.arshedahmed.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/arshedahmed";
export const ACADEMY_NAME = "Solitrium Academy";
/** SLMarket dates for Experience and both SLMarket case studies ("Jul 2026 – Present"). End stays null until confirmed. */
export const SLMARKET_START_ISO = "2026-07";
export const SLMARKET_END_ISO: string | null = null;

/**
 * Work authorisation and notice, shown in Contact (and About) as "Visa status: … · Notice period: …".
 * Set a value to null to hide that line entirely; nothing renders until it is filled.
 */
export const VISA_STATUS: { en: string; ar: string } | null = { en: "UAE visit visa", ar: "تأشيرة زيارة" };
export const AVAILABILITY: { en: string; ar: string } | null = {
  en: "Available to join immediately",
  ar: "متاح للانضمام فوراً",
};

/**
 * How the Arabic page describes where Arshed is. "متواجد" (present in) rather than "مقيم" (resident), because
 * "مقيم" implies a residence visa.
 */
export const LOCATION_STATUS_AR = "متواجد في الإمارات";

/** The location phrase in the footer line, per locale. */
export const LOCATION_STATUS = { en: "Based in Abu Dhabi", ar: LOCATION_STATUS_AR } as const;

/**
 * Content-updated dates for the sitemap's lastmod (YYYY-MM-DD). Bump the date of the page whose wording or facts
 * you change; shared code changes do not count.
 */
export const CONTENT_UPDATED = {
  home: "2026-12-01",
  projects: {
    slmarket: "2026-12-01",
    "ai-business-support-saas": "2026-12-01",
    "ai-cv-builder": "2026-12-01",
    "rag-chatbots-whatsapp-ai-agent": "2026-12-01",
    "slmarket-marketplace": "2026-12-01",
  } as Record<string, string>,
};

/**
 * "system": first visit follows the OS light/dark preference (dark when unknown).
 * "dark": first visit is always dark; the toggle still persists the visitor's choice.
 */
export const THEME_DEFAULT: "system" | "dark" = "dark";
/** Page background per theme; also the browser-chrome theme-color. Keep in sync with globals.css (--bg). */
export const THEME_COLORS = { dark: "#0d0f12", light: "#f6f6f3" } as const;

export const site = {
  url: SITE_URL,
  name: "Arshed Ahmed",
  email: "arshedahmedmail@gmail.com",
  /** A domain address (e.g. hello@arshedahmed.com) replaces the Gmail address everywhere once set. */
  domainEmail: "TODO_DOMAIN_EMAIL",
  phoneDisplay: "+971 56 428 9291",
  phoneE164: "+971564289291",
  whatsappUrl: "https://wa.me/971564289291",
  /** WhatsApp number for wa.me links with a prefilled message (see whatsappLink). */
  whatsappNumber: "971564289291",
  githubUrl: "https://github.com/arshedgithub",
  githubHandle: "arshedgithub",
  linkedinUrl: LINKEDIN_URL,
  cvPath: "/Arshed-Ahmed-CV.pdf",
  products: {
    marketplace: "https://slmarket.lk",
    flow: "https://flow.slmarket.lk",
  },
} as const;

/** The address shown and linked everywhere: the domain address once it is set, the Gmail address until then. */
export const contactEmail: string = site.domainEmail.startsWith("TODO_") ? site.email : site.domainEmail;

/** wa.me link with a prefilled first message (wording per locale in messages: contact.whatsappMessage). */
export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** "Work with me" offers. Wording per locale in messages: services.items.<key>. No prices on the site. */
export const services = [
  { key: "mvp", icon: "rocket" },
  { key: "billing", icon: "card" },
  { key: "whatsapp", icon: "chat" },
] as const;

/** Header and footer navigation. Five items at most (Hick's law). */
export const nav = [
  { key: "work", href: "/#work" },
  { key: "experience", href: "/#experience" },
  { key: "skills", href: "/#skills" },
  { key: "about", href: "/#about" },
  { key: "contact", href: "/#contact" },
] as const;

/**
 * Proof strip: defensible facts only, rendered as final text in the HTML (no counters).
 * Values are short and language-neutral; labels are in messages: proof.<key>.
 */
export const proof = [
  { key: "years", value: "4+" },
  { key: "transactions", value: "200+" },
  { key: "solo", value: "2" },
  // A fourth cell goes here only once Arshed confirms it (candidate: { key: "mentored", value: "20+" }).
] as const;

/** Skills by depth. Tiers are a draft from the CV: confirm them (TODO_CONTENT.md). */
export const skillTiers = [
  {
    key: "core",
    items: [
      "TypeScript",
      "Next.js",
      "React",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "Prisma",
      { key: "stripe" },
      { key: "restApi" },
      "Tailwind CSS",
      "GitHub Actions CI/CD",
      "Jest",
    ],
  },
  {
    key: "working",
    items: [
      "Laravel",
      "Vue.js",
      "Inertia.js",
      "Redux Toolkit",
      "Zustand",
      "Material UI",
      "React Testing Library",
      "MySQL",
      "MongoDB",
      "Redis",
      "JWT / RBAC",
      { key: "i18n" },
      "OpenAI API",
      "Groq",
      "Whisper",
      "RAG",
      "Qdrant",
      { key: "embeddings" },
      { key: "agentic" },
      "DIFY.ai",
      "Twilio WhatsApp API",
      "Python",
      "FastAPI",
      "Vercel",
    ],
  },
  {
    key: "familiar",
    // Labelled "Working knowledge" (messages: skills.tiers.familiar), as on the CV.
    items: ["LangChain", "LangGraph", "Docker", "Jenkins", "AWS", "Spring Boot", "Java", "Cloudinary", "cPanel"],
  },
] as const;

/** `company: null` is self-employment; `endISO: null` is ongoing. `type` keys into messages: experience.types. */
export const experience = [
  { key: "slmarket", company: "SLMarket", startISO: SLMARKET_START_ISO, endISO: null, type: "founder" },
  { key: "softsora", company: "Softsora (Pvt) Ltd", startISO: "2025-03", endISO: "2026-07", type: "fullTime" },
  { key: "softsoraAssociate", company: "Softsora (Pvt) Ltd", startISO: "2024-08", endISO: "2025-02", type: "fullTime" },
  { key: "freelance", company: null, startISO: "2022-07", endISO: "2024-08", type: "freelance" },
  { key: "elzian", company: "Elzian Agro (Pvt) Ltd", startISO: "2022-01", endISO: "2022-07", type: "internship" },
] as const;

export const teaching = [
  { key: "solitrium", org: ACADEMY_NAME, startISO: "2025", endISO: null },
  { key: "earth", org: "Earth University College", startISO: "2023-03", endISO: "2025-07" },
] as const;

export const education = [
  { key: "bit", startISO: "2021", endISO: "2024" },
  { key: "bsc", startISO: "2022", endISO: "2025" },
] as const;

/** `verifyUrl`: the issuer's credential page. Shown as "Verify" once it is a real URL. */
export const certifications = [
  {
    key: "cyberOps",
    issuer: "Cisco Networking Academy",
    year: "2026",
    verifyUrl: "https://www.credly.com/badges/71e065d5-2e1f-488b-9874-89efefc7a956",
    platform: "credly",
    course: true,
  },
  { key: "ethicalHacker", issuer: "Cisco Networking Academy", year: "2026", verifyUrl: "TODO_LINK", platform: null, course: false },
  { key: "securityFundamentals", issuer: "Palo Alto Networks", year: "2026", verifyUrl: "TODO_LINK", platform: null, course: false },
  { key: "jenkinsDocker", issuer: "School of DevOps (Udemy)", year: "2026", verifyUrl: "TODO_LINK", platform: null, course: false },
] as const;

/**
 * References and testimonials. The section renders only when this has entries, and only real, attributable
 * quotes belong here (with the person's permission). Wording per locale goes in messages: credibility.references.
 */
export const references: { key: string; name: string; role: string; company: string; linkedinUrl?: string }[] = [];

/**
 * Pinned GitHub repositories (public repos only). Empty: the GitHub card shows the profile link alone.
 * Descriptions per locale go in messages: credibility.repos.<name>.
 */
export const pinnedRepos: { name: string; url: string; language: string }[] = [];

/** Language names for JSON-LD, which stays in English. The visible list is in messages: about.languages. */
export const knowsLanguage = ["English", "Sinhala", "Tamil", "Arabic"] as const;

export const knowsAbout = [
  "Full-stack web development",
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Express.js",
  "Laravel",
  "PostgreSQL",
  "Prisma",
  "Redis",
  "Stripe billing",
  "REST API design",
  "OpenAI API",
  "LLM chatbots",
  "Twilio WhatsApp",
  "GitHub Actions CI/CD",
  "Jest",
  "Docker",
] as const;

// ---------- Projects ----------

/**
 * One honest status per project: live (green) only for products Arshed confirms real users use today;
 * in-development (amber); private-client (grey) for company and client work. "TODO_STATUS" renders no chip.
 */
export type ProjectStatusKind = "live" | "in-development" | "private-client";

/**
 * How the card and case-study cover is drawn. A real screenshot always wins when its file exists; otherwise the
 * fallback below is used. Never a placeholder, never a recreation of client UI.
 */
export type CoverFallback =
  | { variant: "diagram"; diagram: "stripe" | "rag" | "whatsapp" | "voice" }
  | { variant: "metric"; key: "flow" }
  | { variant: "code"; key: "marketplace" };

export type ProjectFacts = {
  slug: string;
  status: ProjectStatusKind | "TODO_STATUS";
  /** True only when Arshed built it alone. */
  solo: boolean;
  /** ISO months; placeholders until confirmed. */
  timeline: { startISO: string; endISO: string | null };
  stack: { key: string; items: string[] }[];
  /** Keys into messages: projects.<slug>.proof. Only things that are true of the build. Max 3 on the card. */
  proofChips: string[];
  /**
   * Public links. `live` renders "Live site ↗" on the card (public live products only); `preview` (pre-launch) and
   * the others appear on the case study only.
   */
  links: { key: string; href: string; kind: "live" | "preview" | "demo" | "staging" | "github" }[];
  /**
   * Image slots in /public/images/projects/<slug>/: cover.webp plus <id>.webp per screenshot
   * (browser shots 1600x1000, phone shots 390x845, WebP or AVIF under 150 KB). Missing files fall back to `cover`.
   */
  screenshots: { id: string; device: "browser" | "phone" }[];
  cover: CoverFallback;
  /** Extra original diagrams shown in the case study (translated per locale). */
  diagrams?: ("stripe" | "rag" | "whatsapp" | "voice")[];
  /** Layered system diagram; ids key into the project's messages for labels. */
  architecture: {
    rows: { id: string; nodes: string[] }[];
    edges: [from: string, to: string][];
  };
};

/** Card order: SLMarket Flow (featured), AI Business Support SaaS, RAG & WhatsApp, AI CV Builder, Marketplace. */
export const projects: ProjectFacts[] = [
  {
    slug: "slmarket",
    status: "live",
    solo: true,
    timeline: { startISO: SLMARKET_START_ISO, endISO: SLMARKET_END_ISO },
    stack: [{ key: "flow", items: ["Laravel", "Vue.js", "Inertia.js", "MySQL", "PHP", "GitHub Actions", "cPanel"] }],
    proofChips: ["rbac", "orders", "ci"],
    links: [{ key: "flow", href: site.products.flow, kind: "live" }],
    screenshots: [{ id: "flow-pos", device: "browser" }],
    cover: { variant: "metric", key: "flow" },
    architecture: {
      rows: [
        { id: "users", nodes: ["staff", "sellers"] },
        { id: "app", nodes: ["flow"] },
        { id: "data", nodes: ["mysql"] },
        { id: "delivery", nodes: ["cpanel"] },
      ],
      edges: [
        ["staff", "flow"],
        ["sellers", "flow"],
        ["flow", "mysql"],
        ["mysql", "cpanel"],
      ],
    },
  },
  {
    slug: "ai-business-support-saas",
    status: "private-client",
    solo: false,
    timeline: { startISO: "TODO_DATE", endISO: "TODO_DATE" },
    stack: [{ key: "platform", items: ["Next.js", "TypeScript", "Express.js", "MongoDB", "Stripe", "Jest"] }],
    proofChips: ["webhooks", "proration", "dashboard"],
    links: [],
    screenshots: [
      { id: "payments-dashboard", device: "browser" },
      { id: "chatbot", device: "browser" },
    ],
    cover: { variant: "diagram", diagram: "stripe" },
    architecture: {
      rows: [
        { id: "users", nodes: ["biz", "team"] },
        { id: "frontend", nodes: ["web"] },
        { id: "backend", nodes: ["api"] },
        { id: "services", nodes: ["ai", "stripe", "db"] },
      ],
      edges: [
        ["biz", "web"],
        ["team", "web"],
        ["web", "api"],
        ["api", "ai"],
        ["api", "stripe"],
        ["api", "db"],
      ],
    },
  },
  {
    slug: "rag-chatbots-whatsapp-ai-agent",
    status: "private-client",
    solo: false,
    timeline: { startISO: "2024-08", endISO: "2025-02" },
    stack: [
      { key: "ai", items: ["DIFY.ai", "OpenAI API", "Groq", "Qdrant", "Python"] },
      { key: "channels", items: ["Next.js", "Twilio", "WhatsApp API"] },
    ],
    proofChips: ["qdrant", "whatsapp", "deployed"],
    links: [],
    screenshots: [
      { id: "rag-chat", device: "browser" },
      { id: "whatsapp-chat", device: "phone" },
    ],
    cover: { variant: "diagram", diagram: "rag" },
    diagrams: ["whatsapp"],
    architecture: {
      rows: [
        { id: "users", nodes: ["cust"] },
        { id: "channels", nodes: ["web", "twilio"] },
        { id: "services", nodes: ["dify", "py"] },
        { id: "ai", nodes: ["qdrant", "llm"] },
      ],
      edges: [
        ["cust", "web"],
        ["cust", "twilio"],
        ["web", "dify"],
        ["twilio", "py"],
        ["dify", "qdrant"],
        ["dify", "llm"],
        ["py", "llm"],
      ],
    },
  },
  {
    slug: "ai-cv-builder",
    status: "TODO_STATUS",
    solo: false, // TODO: confirm solo or team (TODO_CONTENT.md).
    timeline: { startISO: "TODO_DATE", endISO: "TODO_DATE" },
    stack: [{ key: "platform", items: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Groq", "Whisper"] }],
    proofChips: ["voice", "ats", "typed"],
    links: [],
    screenshots: [
      { id: "resume-editor", device: "browser" },
      { id: "mock-interview", device: "phone" },
    ],
    cover: { variant: "diagram", diagram: "voice" },
    architecture: {
      rows: [
        { id: "users", nodes: ["cand"] },
        { id: "app", nodes: ["next"] },
        { id: "aiData", nodes: ["groq", "whisper", "tts", "pg"] },
      ],
      edges: [
        ["cand", "next"],
        ["next", "groq"],
        ["next", "whisper"],
        ["next", "tts"],
        ["next", "pg"],
      ],
    },
  },
  {
    slug: "slmarket-marketplace",
    status: "in-development",
    solo: true,
    timeline: { startISO: SLMARKET_START_ISO, endISO: SLMARKET_END_ISO },
    stack: [
      { key: "marketplace", items: ["Next.js", "TypeScript", "PostgreSQL", "Redis", "Prisma", "Tailwind CSS", "Cloudinary", "Vercel"] },
    ],
    proofChips: ["tests", "cache", "i18n"],
    // Reachable but not launched: shown on the case study as a pre-launch preview, never as "Live site".
    links: [{ key: "marketplace", href: site.products.marketplace, kind: "preview" }],
    screenshots: [
      { id: "marketplace-home", device: "browser" },
      { id: "marketplace-mobile", device: "phone" },
    ],
    cover: { variant: "code", key: "marketplace" },
    architecture: {
      rows: [
        { id: "users", nodes: ["buyers", "sellers"] },
        { id: "app", nodes: ["market"] },
        { id: "data", nodes: ["pg", "redis", "cdn"] },
        { id: "delivery", nodes: ["vercel"] },
      ],
      edges: [
        ["buyers", "market"],
        ["sellers", "market"],
        ["market", "pg"],
        ["market", "redis"],
        ["market", "cdn"],
        ["pg", "vercel"],
      ],
    },
  },
];

/** SLMarket's two products, shown as two status rows on both SLMarket case studies. */
export const slmarketEcosystem = [
  { key: "flow", status: "live", slug: "slmarket" },
  { key: "marketplace", status: "in-development", slug: "slmarket-marketplace" },
] as const;

/** Old case-study URLs that moved; permanent redirects in next.config.ts and public/_redirects. */
export const movedProjects = [{ from: "whatsapp-ai-order-bot", to: "rag-chatbots-whatsapp-ai-agent" }] as const;
