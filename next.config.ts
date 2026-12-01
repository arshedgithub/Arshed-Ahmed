import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// DEPLOY_TARGET=static builds a fully static site into /out (Cloudflare Pages, Netlify).
// Anything else (default) builds for Vercel / a Node server.
const isStaticExport = process.env.DEPLOY_TARGET === "static";

/**
 * Content-Security-Policy, shipped as Report-Only first: browsers log violations to the console but block nothing.
 * Once a deploy shows no reports, rename the header to Content-Security-Policy (keep public/_headers in sync).
 * 'unsafe-inline' for scripts covers the inline theme script and Next.js's inline bootstrap; a nonce would make the
 * static pages dynamic. Formspree is allowed for the static-export contact form.
 */
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://formspree.io",
  "form-action 'self' https://formspree.io",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Cache Components is off: the site is fully static, and `output: "export"` requires
  // `dynamic = "force-static"` on sitemap/robots, which Cache Components does not allow.
  // Keeping it off means both deploy targets render identically.
  // `*.server.ts` route files (the Resend contact API) only exist in server builds.
  pageExtensions: isStaticExport ? ["tsx", "ts"] : ["tsx", "ts", "server.ts"],
  ...(isStaticExport ? { output: "export" as const } : {}),
  images: isStaticExport
    ? { unoptimized: true }
    : {
        formats: ["image/avif", "image/webp"],
        // Largest source image is 1200px wide, so nothing above that is ever useful.
        // Screenshots are supplied at about 1600x1000, so widths up to 1600 can be served.
        deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1600],
        imageSizes: [48, 96, 128, 192, 256, 384, 480],
      },
  // The canonical host is www (src/lib/site.ts). Vercel's domain settings already 308 the apex to www;
  // public/_redirects does the same on Netlify.
  env: {
    BUILD_YEAR: String(new Date().getFullYear()),
  },
  // Two root layouts (English and Arabic) leave no single layout for a 404 of unmatched URLs.
  experimental: { globalNotFound: true },
  turbopack: {
    // Pin the root: a stray lockfile higher up the tree would otherwise be picked up.
    root: process.cwd(),
  },
  // A renamed case study keeps its old URL working (server builds; public/_redirects covers Netlify).
  async redirects() {
    return [
      { source: "/projects/whatsapp-ai-order-bot", destination: "/projects/rag-chatbots-whatsapp-ai-agent", permanent: true },
      { source: "/ar/projects/whatsapp-ai-order-bot", destination: "/ar/projects/rag-chatbots-whatsapp-ai-agent", permanent: true },
    ];
  },
  async headers() {
    // Vercel ignores public/_headers, so the same security headers are set here for server builds.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          // Enforced now: nobody may frame the site. In the Report-Only policy it would only be reported.
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Content-Security-Policy-Report-Only", value: CSP_REPORT_ONLY },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
