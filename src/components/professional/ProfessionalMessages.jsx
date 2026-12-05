"use client";

import { formatDistanceToNow } from "date-fns";
import { enIN, hi } from "date-fns/locale";
import { MessageSquareText } from "lucide-react";

import { useLanguage } from "@/components/i18n/LanguageProvider";

/**
 * Unread messages from the Hathodi team (sent by staff from the manage
 * panel), shown on the professional's home so they're seen without opening
 * the bell. Renders nothing when there are none.
 */
export function ProfessionalMessages({ messages }) {
  const { t, lang } = useLanguage();
  if (!messages || messages.length === 0) return null;

  return (
    <div className="space-y-3 rounded-2xl border-2 border-primary/40 bg-primary/5 p-4 sm:p-5">
      <p className="flex items-center gap-2 font-heading font-semibold">
        <MessageSquareText className="size-5 text-primary" />
        {t("overview.messages")}
      </p>
      <ul className="space-y-3">
        {messages.map((m) => (
          <li key={m.id} className="rounded-xl bg-card p-3 shadow-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-semibold">{m.title}</p>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(m.createdAt), { addSuffix: true, locale: lang === "hi" ? hi : enIN })}
              </span>
            </div>
            <p className="mt-1 text-sm whitespace-pre-line">{m.message}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t("overview.messagesHint")}</p>
    </div>
  );
}
