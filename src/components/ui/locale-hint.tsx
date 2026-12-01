"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { Messages } from "@/i18n/messages";
import { LOCALE_STORAGE_KEY, localeDirection, localePath, type Locale } from "@/i18n/routing";
import { buttonClasses } from "./button";
import { currentHash, equivalentPath } from "./language-switcher";

const DISMISSED_KEY = "locale-hint-dismissed";
const subscribeToNothing = () => () => {};

/**
 * The language to suggest, if any. Two signals, in order:
 * 1. A language the visitor explicitly chose with the switcher (saved in localStorage).
 * 2. With no saved choice: an Arabic browser language (navigator.language "ar…"), which only ever suggests /ar.
 * Dismissing the hint hides it for good on this browser. Nobody is redirected either way.
 */
function suggestedLocale(): Locale | null {
  try {
    if (localStorage.getItem(DISMISSED_KEY)) return null;
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "en" || saved === "ar") return saved;
    return navigator.language?.toLowerCase().startsWith("ar") ? "ar" : null;
  } catch {
    return null;
  }
}

/**
 * Suggests the other language without redirecting anyone (see suggestedLocale): a small dismissible bar offers
 * the equivalent page and section. Fixed position, so it never
 * shifts layout; rendered only in the browser, so it is not in the prerendered HTML.
 */
export function LocaleHint({ locale, copy }: { locale: Locale; copy: Record<Locale, Messages["localeHint"]> }) {
  const path = equivalentPath(usePathname());
  const saved = useSyncExternalStore(subscribeToNothing, suggestedLocale, () => null);
  const [dismissed, setDismissed] = useState(false);

  if (!saved || saved === locale || dismissed) return null;
  const text = copy[saved];

  function dismiss() {
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {}
    setDismissed(true);
  }

  return (
    <div
      role="region"
      aria-label={text.text}
      lang={saved}
      dir={localeDirection(saved)}
      className="toast-in no-print fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-card border border-line-strong bg-surface p-3 ps-4 shadow-overlay"
    >
      <p className="flex-1 text-sm text-fg">{text.text}</p>
      <a
        href={localePath(saved, path)}
        hrefLang={saved}
        onClick={(e) => {
          e.currentTarget.href = localePath(saved, path) + currentHash();
        }}
        className={buttonClasses("secondary", "shrink-0", "sm")}
      >
        {text.action}
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label={text.dismiss}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-control text-muted hover:bg-raised hover:text-fg"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
