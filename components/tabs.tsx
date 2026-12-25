"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Tabs({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-11 items-center whitespace-nowrap border-b-2 px-3 text-sm font-semibold ${
              active ? "border-flag text-on-deep" : "border-transparent text-deep-muted hover:text-on-deep"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
