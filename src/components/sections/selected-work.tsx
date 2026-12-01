import { ArrowRight, ArrowUpRight, PlayCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { buttonClasses } from "@/components/ui/button";
import { ProjectCover } from "@/components/ui/project-cover";
import { Chip, Known, Section, SectionHeading, StatusPill } from "@/components/ui/primitives";
import { LocaleLink } from "@/i18n/link";
import { getProjects, type Project } from "@/lib/content";
import { SHOW_METRIC_TODOS, isTodo } from "@/lib/todo";
import { cn } from "@/lib/utils";

/**
 * Recruiter-optimised cards, scanned top to bottom: cover -> honest status -> title -> one outcome line ->
 * role -> up to 3 proof chips -> up to 4 stack chips -> "Read case study" and, for public live products only,
 * "Live site ↗". Desktop: the first project is a wide featured card, the rest a 2x2 grid. Phones: stacked.
 */
export function SelectedWork() {
  const t = useTranslations("work");
  const [featured, ...rest] = getProjects(useLocale());
  return (
    <Section id="work" labelledBy="work-title">
      <SectionHeading id="work-title" kicker={t("kicker")} title={t("title")} description={t("description")} />
      <ul className="grid gap-5 md:grid-cols-2 md:gap-6">
        <li className="md:col-span-2">
          <ProjectCard project={featured} featured />
        </li>
        {rest.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function ProjectCard({ project: p, featured = false }: { project: Project; featured?: boolean }) {
  const t = useTranslations("work");
  const status = useTranslations("status");
  const titleId = `work-${p.slug}`;
  // Outcome line: the metric when it is known, otherwise the plain outcome (and a TODO marker in development).
  const metricKnown = !isTodo(p.metric);
  const stack = p.stack.flatMap((g) => g.items).slice(0, 4);
  const live = p.links.filter((l) => l.kind === "live");

  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        "card group flex h-full flex-col overflow-hidden p-2 transition-colors duration-200 hover:border-line-strong motion-reduce:transition-none",
        featured && "lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-2",
      )}
    >
      <ProjectCover
        project={p}
        zoom
        sizes={
          featured
            ? "(min-width: 1160px) 580px, (min-width: 1024px) 52vw, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)"
            : "(min-width: 1160px) 536px, (min-width: 768px) calc(50vw - 44px), calc(100vw - 48px)"
        }
      />
      <div className={cn("flex flex-1 flex-col px-3 pt-5 pb-3 md:px-4", featured && "lg:justify-center lg:px-6 lg:py-6")}>
        <div aria-label={status("aria")} role="group">
          <StatusPill status={p.status} />
        </div>

        <h3 id={titleId} className={cn("mt-4 font-semibold", featured ? "text-2xl" : "text-xl")}>
          {p.title} <span className="text-muted">{p.titleAccent}</span>
        </h3>

        <p className="mt-2 text-[0.9375rem] font-medium text-fg">{metricKnown ? p.metric : p.outcome}</p>
        {!metricKnown && SHOW_METRIC_TODOS && <Known value={p.metric} />}

        <p className="mt-3">
          <span className="sr-only">{t("roleAria")}: </span>
          <Chip className="border-line-strong bg-raised text-fg">{p.roleShort}</Chip>
        </p>

        <ul aria-label={t("proofAria")} className="mt-3 flex flex-wrap gap-1.5">
          {p.proofChips.slice(0, 3).map((chip) => (
            <li key={chip}>
              <Chip className="text-fg">{chip}</Chip>
            </li>
          ))}
        </ul>

        <ul aria-label={t("stackAria")} className="mt-2 flex flex-wrap gap-1.5">
          {stack.map((item) => (
            <li key={item}>
              <Chip className="border-transparent bg-transparent px-1.5 font-mono text-muted">{item}</Chip>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          {/* The accessible name starts with the visible words (label-in-name), then names the project. */}
          <LocaleLink href={`/projects/${p.slug}`} className={buttonClasses("secondary", "gap-1.5", "sm")}>
            {t("readCaseStudy")}
            <span className="sr-only">
              {": "}
              {p.title} {p.titleAccent}
            </span>
            <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
          </LocaleLink>
          {live.map((link) => (
            <ProjectLink key={link.href} link={link} />
          ))}
        </div>
      </div>
    </article>
  );
}

export function ProjectLink({ link, variant = "ghost" }: { link: Project["links"][number]; variant?: "ghost" | "secondary" }) {
  const t = useTranslations("work");
  const common = useTranslations("common");
  const label = t(`linkLabels.${link.kind}`);
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={common("externalLabel", { label: `${label}: ${link.label}` })}
      className={buttonClasses(variant, variant === "ghost" ? "gap-1.5 text-muted hover:text-fg" : "gap-1.5", "sm")}
    >
      {link.kind === "github" && <GitHubIcon size={16} />}
      {link.kind === "demo" && <PlayCircle size={16} aria-hidden="true" />}
      {label}
      {/* Diagonal "external" arrow: mirrored in RTL like other directional icons. */}
      <ArrowUpRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
    </a>
  );
}
