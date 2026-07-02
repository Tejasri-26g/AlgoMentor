"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Hash,
  LayoutGrid,
  Type,
  Search,
  RefreshCw,
  MoveHorizontal,
  GitBranch,
  Share2,
  Layers,
  Circle,
  type LucideIcon,
} from "lucide-react";

interface SidebarConcept {
  id: string;
  slug: string;
  name: string;
  score: number;
  attempts: number;
}

const ICON_BY_SLUG: Record<string, LucideIcon> = {
  patterns: Hash,
  arrays: LayoutGrid,
  strings: Type,
  "binary-search": Search,
  recursion: RefreshCw,
  "sliding-window": MoveHorizontal,
  trees: GitBranch,
  graphs: Share2,
  "dynamic-programming": Layers,
};

export function ConceptSidebar({ concepts }: { concepts: SidebarConcept[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1.5">
      {concepts.map((c) => {
        const href = `/concepts/${c.slug}`;
        const isActive = pathname === href;
        const Icon = ICON_BY_SLUG[c.slug] ?? Circle;
        const started = c.attempts > 0;
        return (
          <Link
            key={c.id}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 transition ${
              isActive
                ? "bg-ink text-paper shadow-sm"
                : "text-ink/75 hover:bg-white hover:shadow-sm"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                isActive ? "bg-paper/15 text-gold" : "bg-line/60 text-ink/60 group-hover:text-moss"
              }`}
            >
              <Icon size={16} strokeWidth={2.25} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`truncate text-sm ${
                    isActive ? "font-semibold text-paper" : "font-medium text-ink"
                  }`}
                >
                  {c.name}
                </span>
                {started && (
                  <span
                    className={`shrink-0 font-mono text-[10px] ${
                      isActive ? "text-paper/70" : "text-fog"
                    }`}
                  >
                    {c.score}%
                  </span>
                )}
              </div>
              <div
                className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${
                  isActive ? "bg-paper/15" : "bg-line"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all ${
                    isActive ? "bg-gold" : "bg-moss"
                  }`}
                  style={{ width: `${started ? c.score : 0}%` }}
                />
              </div>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
