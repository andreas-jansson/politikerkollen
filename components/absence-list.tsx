"use client";

import Link from "next/link";
import { useState } from "react";
import { PartyMark, Portrait } from "@/components/ui";
import type { MemberAbsence } from "@/lib/api";
import { formatRounded } from "@/lib/format";

export interface AbsenceView {
  label: string;
  title: string;
  members: MemberAbsence[];
}

export function AbsenceList({ views, children }: { views: AbsenceView[]; children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const { title, members } = views[index];
  return (
    <div className="flex flex-wrap gap-x-16 gap-y-8">
      <div className="flex min-w-0 flex-[1_1_18rem] flex-col items-start gap-5">
        <h2 id="listan" className="display">{title}</h2>
        <div role="group" aria-label="Välj lista" className="flex flex-wrap gap-2">
          {views.map((view, i) => (
            <button
              key={view.label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}
              className={`pill ${i === index ? "border-accent bg-accent text-accent-ink" : ""}`}
            >
              {view.label}
            </button>
          ))}
        </div>
        <div className="max-w-sm text-muted">{children}</div>
      </div>
      <ol className="min-w-0 flex-[2_1_30rem]">
        {members.map((m, i) => (
          <li key={m.slug} className={`flex items-center gap-3 border-t border-line sm:gap-4 ${i < 3 ? "py-3.5" : "py-2.5"}`}>
            <span className={`w-9 flex-none font-bold leading-none sm:w-12 ${i < 3 ? "text-4xl sm:text-5xl" : "text-2xl"}`}>{i + 1}</span>
            <Portrait person={m} size={i < 3 ? 48 : 36} />
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
              <div className="min-w-0 flex-[1_1_12rem]">
                <Link href={`/ledamoter/${m.slug}`} prefetch={false} className={`font-bold leading-tight hover:underline ${i < 3 ? "text-2xl" : "text-lg"}`}>
                  {m.first_name} {m.last_name}
                </Link>
                <div className="text-sm text-muted"><PartyMark code={m.party_code} />{m.party_role && `, ${m.party_role.toLowerCase()}`}{m.constituency && `, ${m.constituency}`}</div>
              </div>
              <span aria-hidden className="h-3.5 max-w-50 flex-[1_1_9rem] bg-track">
                <span className="block h-full bg-flag" style={{ width: `${(m.share ?? 0) * 100}%` }} />
              </span>
            </div>
            <strong className="w-14 flex-none text-right text-2xl tabular-nums">{formatRounded(m.share)}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}
