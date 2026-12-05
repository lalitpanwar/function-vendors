"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";

import { setLanguageAction } from "@/actions/i18n/set-language.action";
import { cn } from "@/lib/utils";
import { useLanguage } from "./LanguageProvider";

const OPTIONS = [
  { value: "hi", label: "हिंदी" },
  { value: "en", label: "EN" },
];

/**
 * Always-visible हिंदी / EN switch for the professional side. Stores the
 * choice in a cookie via a Server Action (read back by getLang()) and
 * refreshes so Server Components re-render in the new language too.
 */
export function LanguageToggle({ className }) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function choose(value) {
    if (value === lang) return;
    startTransition(async () => {
      await setLanguageAction(value);
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border bg-card p-0.5 text-xs font-semibold shadow-xs",
        isPending && "opacity-70",
        className
      )}
    >
      <Languages className="mx-1.5 size-3.5 text-muted-foreground" aria-hidden />
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => choose(option.value)}
          aria-pressed={lang === option.value}
          className={cn(
            "rounded-full px-2.5 py-1 transition-colors",
            lang === option.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
            option.value === "hi" && "font-hindi text-[13px]"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
