"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/new", label: "New", icon: PlusIcon, center: true },
  { href: "/my-profile", label: "Profile", icon: PersonIcon },
  { href: "/saved", label: "Saved", icon: BookmarkIcon },
];

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className={active ? "text-purple" : "text-neutral-mid"}>
      <path d="M3 10.5L12 3l9 7.5V21a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1v-10.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function PersonIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className={active ? "text-purple" : "text-neutral-mid"}>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5 20v-1a7 7 0 0114 0v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function BookmarkIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className={active ? "text-purple" : "text-neutral-mid"}>
      <path d="M6 4h12v16l-6-4-6 4V4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/onboarding") return null;
  const hide =
    pathname.startsWith("/giver/") ||
    pathname.startsWith("/receiver/") ||
    pathname.startsWith("/profile/");
  if (hide) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-black/[0.06] bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md items-end justify-around px-2 pt-2 pb-2">
        {tabs.map((t) => {
          const active = pathname === t.href || (t.href === "/" && pathname === "/home");
          if (t.center) {
            return (
              <Link
                key={t.href}
                href={t.href}
                className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-purple shadow-elevated transition duration-150 hover:brightness-95 active:scale-[0.98]"
                aria-label={t.label}
              >
                <PlusIcon />
              </Link>
            );
          }
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href === "/" ? "/" : t.href}
              className="flex min-w-[64px] flex-col items-center gap-0.5 py-1 text-[10px] font-medium text-neutral-mid transition duration-150"
            >
              <Icon active={active} />
              <span className={active ? "text-purple" : ""}>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
