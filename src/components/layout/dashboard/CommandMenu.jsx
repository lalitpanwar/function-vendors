"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useT } from "@/components/i18n/LanguageProvider";

/**
 * CommandMenu
 *
 * Quick "go to page" palette for the dashboards — opened by the header's
 * Search button (which dispatches `open-command-menu`) or Ctrl/⌘+K.
 * `navigation` is the already permission-filtered nav for this area.
 */
export function CommandMenu({ navigation }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const t = useT();

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key?.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    function onOpenRequest() {
      setOpen(true);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("open-command-menu", onOpenRequest);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("open-command-menu", onOpenRequest);
    };
  }, []);

  function go(href) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Go to page" description="Search pages">
      <Command>
        <CommandInput placeholder="Search pages..." />
        <CommandList>
          <CommandEmpty>No pages found.</CommandEmpty>
          {navigation.map((group) => (
            <CommandGroup key={group.title} heading={group.titleKey ? t(group.titleKey) : group.title}>
              {group.items.map((item) => {
                const title = item.titleKey ? t(item.titleKey) : item.title;
                return (
                  <CommandItem key={item.href} value={`${title} ${item.title}`} onSelect={() => go(item.href)}>
                    {item.icon && <item.icon className="size-4" />}
                    {title}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
