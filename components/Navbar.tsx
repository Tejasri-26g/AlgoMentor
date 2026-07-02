"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ListTree, LogOut } from "lucide-react";
import { signOut } from "@/app/login/actions";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/concepts", label: "Practice", icon: ListTree },
];

export function Navbar({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-ink">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gold font-display text-sm font-bold text-ink">
            A
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-paper">
            AlgoMentor
          </span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-paper/10 p-1">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-paper text-ink"
                    : "text-paper/65 hover:bg-paper/10 hover:text-paper"
                }`}
              >
                <Icon size={15} strokeWidth={2.25} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs text-paper/45 sm:inline">{email}</span>
          <form action={signOut}>
            <button className="flex items-center gap-1.5 text-xs text-paper/65 transition hover:text-paper">
              <LogOut size={14} />
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
