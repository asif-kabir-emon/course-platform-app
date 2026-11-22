"use client";
import UserAvatar from "@/components/UserAvatar";
import { useClientSession } from "@/hooks/useClientSession";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const links = [
  { href: "/profile", label: "Profile" },
  { href: "/profile/photo", label: "Photo" },
  { href: "/profile/security", label: "Account security" },
  { href: "/profile/privacy", label: "Privacy" },
];

export default function ProfileLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const { session } = useClientSession();
  const name = session?.name || session?.email?.split("@")[0] || "";

  return (
    <div className="layout-container py-8 sm:py-12">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-border bg-card md:grid md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="border-b border-border md:border-b-0 md:border-r">
          <div className="flex items-center gap-3 px-5 py-5 md:flex-col md:gap-3 md:px-6 md:py-8 md:text-center">
            <UserAvatar
              imageUrl={session?.imageUrl}
              name={name}
              className="size-12 md:size-24"
              fallbackClassName="text-lg md:text-3xl"
            />
            <div className="min-w-0">
              <p className="truncate font-semibold">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{session?.email}</p>
            </div>
          </div>

          <nav
            aria-label="Account settings"
            className="flex overflow-x-auto border-t border-border md:block md:border-t-0 md:pb-6"
          >
            {links.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "shrink-0 border-b-2 px-4 py-3 text-sm transition-colors md:block md:border-b-0 md:border-l-[3px] md:px-6 md:py-2.5",
                    active
                      ? "border-primary font-semibold text-foreground md:bg-muted/60"
                      : "border-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
