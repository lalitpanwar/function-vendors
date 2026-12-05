"use client";

import { useState, useTransition } from "react";
import { Bell, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { sendProfessionalNotificationAction } from "@/actions/notification/send-professional-notification.action";
import { NOTIFICATION_TEMPLATES } from "@/data/notification-templates";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NOTIFICATION_MESSAGE_MAX, NOTIFICATION_TITLE_MAX } from "@/validations/notification/send-notification.schema";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { value: "hi", label: "हिंदी" },
  { value: "en", label: "English" },
];

/**
 * SendNotificationDialog
 *
 * Staff → professional message, sent to the professional's dashboard bell.
 * Pick a template (Hindi by default, English available), edit freely, send.
 * Controlled by the parent (`open` / `onOpenChange`) so it can be opened
 * from a button on the detail page or from a table row's menu.
 */
export function SendNotificationDialog({ professionalId, professionalName, open, onOpenChange }) {
  const [templateKey, setTemplateKey] = useState(NOTIFICATION_TEMPLATES[0].key);
  const [lang, setLang] = useState("hi");
  const [title, setTitle] = useState(NOTIFICATION_TEMPLATES[0].hi.title);
  const [message, setMessage] = useState(NOTIFICATION_TEMPLATES[0].hi.message);
  const [errors, setErrors] = useState({});
  const [isPending, startTransition] = useTransition();

  function applyTemplate(key, language) {
    const template = NOTIFICATION_TEMPLATES.find((tpl) => tpl.key === key);
    setTemplateKey(key);
    setLang(language);
    setTitle(template[language].title);
    setMessage(template[language].message);
    setErrors({});
  }

  function handleSend(event) {
    event.preventDefault();
    startTransition(async () => {
      const result = await sendProfessionalNotificationAction(professionalId, { title, message });
      if (result?.success) {
        toast.success(result.message);
        onOpenChange(false);
        applyTemplate(NOTIFICATION_TEMPLATES[0].key, "hi");
      } else {
        setErrors(result?.errors ?? {});
        if (!result?.errors || Object.keys(result.errors).length === 0) {
          toast.error(result?.message || "Couldn't send the notification.");
        }
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="size-4" />
            Send notification
          </DialogTitle>
          <DialogDescription>
            {professionalName || "The professional"} will see this in the bell on their dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSend} className="space-y-4">
          <div className="space-y-2">
            <Label>Template</Label>
            <div className="flex flex-wrap gap-1.5">
              {NOTIFICATION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.key}
                  type="button"
                  onClick={() => applyTemplate(tpl.key, lang)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    templateKey === tpl.key ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  )}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Language</Label>
            <div className="inline-flex rounded-full border p-0.5">
              {LANGUAGES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => applyTemplate(templateKey, option.value)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                    lang === option.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notification-title">Title</Label>
            <Input
              id="notification-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={NOTIFICATION_TITLE_MAX}
              placeholder="e.g. Please complete your profile"
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="notification-message">Message</Label>
              <span className="text-xs text-muted-foreground">
                {message.length}/{NOTIFICATION_MESSAGE_MAX}
              </span>
            </div>
            <Textarea
              id="notification-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={NOTIFICATION_MESSAGE_MAX}
              rows={5}
              placeholder="Write your message…"
            />
            {errors.message && <p className="text-sm text-destructive">{errors.message}</p>}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !title.trim() || !message.trim()}>
              {isPending ? <Loader2 className="animate-spin" /> : <Send />}
              Send
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Button that opens SendNotificationDialog — for the professional detail page. */
export function SendNotificationButton({ professionalId, professionalName }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Bell className="h-4 w-4" />
        Send notification
      </Button>
      <SendNotificationDialog
        professionalId={professionalId}
        professionalName={professionalName}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
