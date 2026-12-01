import { Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { catalog } from "@/i18n/messages";
import type { Locale } from "@/i18n/routing";
import { contactEmail, site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from "./brand-icons";

/**
 * Icon-only contact links: 44px targets, each with a localized accessible name and a tooltip.
 * WhatsApp comes first (the primary contact channel) and opens with a prefilled message in the page's language.
 */
export function SocialLinks({ className, ariaLabel }: { className?: string; ariaLabel?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const socials = [
    { key: "whatsapp", href: whatsappLink(catalog(locale).contact.whatsappMessage), Icon: WhatsAppIcon },
    { key: "email", href: `mailto:${contactEmail}`, Icon: Mail },
    { key: "linkedin", href: site.linkedinUrl, Icon: LinkedInIcon },
    { key: "github", href: site.githubUrl, Icon: GitHubIcon },
  ] as const;
  return (
    <ul className={cn("flex items-center gap-1", className)} aria-label={ariaLabel}>
      {socials.map(({ key, href, Icon }) => {
        const external = href.startsWith("http");
        const label = t(`channels.${key}`);
        return (
          <li key={key}>
            <a
              href={href}
              aria-label={external ? t("externalLabel", { label }) : t("emailLabel", { label, email: contactEmail })}
              title={label}
              // rel="me" only on profiles that identify the same person (they are also in the Person sameAs).
              {...(external ? { target: "_blank", rel: key === "whatsapp" ? "noopener noreferrer" : "noopener noreferrer me" } : {})}
              className="inline-flex size-11 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface hover:text-fg"
            >
              <Icon size={18} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
