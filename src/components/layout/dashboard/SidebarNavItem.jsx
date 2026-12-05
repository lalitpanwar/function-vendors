import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { useT } from "@/components/i18n/LanguageProvider";

export default function SidebarNavItem({ item }) {
  const pathname = usePathname();
  const t = useT();
  const title = item.titleKey ? t(item.titleKey) : item.title;

  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={title}
        className="h-10 gap-3 text-[0.9rem] font-medium data-[active=true]:bg-accent data-[active=true]:font-semibold data-[active=true]:text-primary"
      >
        <Link href={item.href}>
          {item.icon && <item.icon className="size-[18px]" />}

          <span>{title}</span>

          {item.badge && (
            <span className="ml-auto rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
              {item.badge}
            </span>
          )}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
