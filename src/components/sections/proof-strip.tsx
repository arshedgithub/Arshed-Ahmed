import { useTranslations } from "next-intl";
import { proof } from "@/lib/site";

/**
 * Defensible facts only, as final text in the HTML. There is deliberately no count-up: the numbers are short, and
 * an animation from 0 would show wrong values to crawlers, screen readers, print and reduced-motion visitors.
 * Phones: one row per fact (number beside its label). From sm: one column per fact.
 */
export function ProofStrip() {
  const t = useTranslations("proof");
  return (
    <section aria-label={t("aria")} className="border-t border-line">
      <div className="container-page">
        <dl className="grid sm:grid-cols-3">
          {proof.map((item) => (
            <div
              key={item.key}
              className="flex items-baseline gap-4 border-b border-line py-4 last:border-b-0 sm:flex-col-reverse sm:items-start sm:justify-end sm:gap-1.5 sm:border-b-0 sm:py-8 sm:pe-6 sm:not-last:border-e sm:not-first:ps-6"
            >
              <dt className="text-sm leading-snug text-muted">{t(item.key)}</dt>
              <dd className="order-first min-w-16 font-mono text-3xl font-medium text-fg sm:order-none md:text-4xl">
                {/* Isolated LTR so "200+" never renders as "+200" on the Arabic page. */}
                <bdi dir="ltr">{item.value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
