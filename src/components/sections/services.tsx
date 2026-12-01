import { CreditCard, MessageCircle, Rocket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { buttonClasses } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/ui/primitives";
import { catalog } from "@/i18n/messages";
import type { Locale } from "@/i18n/routing";
import { services, whatsappLink } from "@/lib/site";

const icons = { rocket: Rocket, card: CreditCard, chat: MessageCircle } as const;

/**
 * "Work with me": three offers, each one something already shipped in production (see the case studies).
 * No prices; one action, a WhatsApp message prefilled for a project enquiry.
 */
export function Services() {
  const t = useTranslations("services");
  const common = useTranslations("common");
  const locale = useLocale() as Locale;
  const copy = catalog(locale).services;
  return (
    <Section id="services" labelledBy="services-title">
      <SectionHeading id="services-title" kicker={t("kicker")} title={t("title")} description={t("description")} />
      <ul className="grid gap-5 md:grid-cols-3">
        {services.map(({ key, icon }) => {
          const Icon = icons[icon];
          const item = copy.items[key];
          return (
            <li key={key} className="card flex flex-col p-5 md:p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-control border border-line text-muted">
                <Icon size={18} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-[0.9375rem] text-fg-2">{item.body}</p>
              <ul className="list-dash mt-4 grid gap-1.5 text-sm text-muted">
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <a
        href={whatsappLink(copy.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses("secondary", "mt-8 gap-2")}
      >
        <WhatsAppIcon size={18} />
        {t("cta")}
        <span className="sr-only">{common("externalLabel", { label: "" }).trim()}</span>
      </a>
    </Section>
  );
}
