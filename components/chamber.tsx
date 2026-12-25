"use client";

import Form from "next/form";
import Link from "next/link";
import { useId, useState } from "react";
import { PartyMark, Portrait } from "@/components/ui";
import type { MemberAbsence } from "@/lib/api";
import { CHAMBER, chamberSeats, levelOf, matchName, ranked, type Level } from "@/lib/chamber";
import { formatNumber, formatRounded } from "@/lib/format";

const FILL: Record<Level, string> = {
  high: "fill-flag",
  normal: "fill-seat",
  unknown: "fill-transparent stroke-seat-line stroke-[2.5]",
};
const HITS = 6;

/** members ska vara i kammarordning, se bySeat. */
export function Chamber({ members, limit, average }: { members: MemberAbsence[]; limit: number; average: number | null }) {
  const order = ranked(members);
  const high = order.filter((m) => m.share > limit);
  const [slug, setSlug] = useState(order[0]?.slug ?? members[0]?.slug);
  const seats = chamberSeats(members.length);
  const index = Math.max(0, members.findIndex((m) => m.slug === slug));
  const selected = members[index];

  function step(by: number) {
    const list = high.length ? high : order;
    if (!list.length) return;
    const at = list.findIndex((m) => m.slug === slug);
    setSlug(list[at < 0 ? 0 : (at + by + list.length) % list.length].slug);
  }

  /** Närmaste plats, så att det går att träffa rätt med ett finger. */
  function pick(event: React.MouseEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * CHAMBER.width;
    const y = ((event.clientY - box.top) / box.height) * CHAMBER.height;
    const distances = seats.map((s) => Math.hypot(s.x - x, s.y - y));
    const nearest = distances.indexOf(Math.min(...distances));
    if (distances[nearest] < 40) setSlug(members[nearest].slug);
  }

  if (!selected) return <p className="text-center">Ledamöterna är inte hämtade ännu.</p>;
  return (
    <>
      <div className="relative mx-auto mt-10 aspect-[1000/510] w-full max-w-4xl">
        {/* En genväg för mus och pek. Med tangentbord finns samma uppgifter via sökningen, pilarna och listan. */}
        <svg aria-hidden viewBox={`0 0 ${CHAMBER.width} ${CHAMBER.height}`} onClick={pick} className="absolute inset-0 size-full cursor-pointer">
          {members.map((m, i) => {
            const level = levelOf(m.share, limit);
            return (
              <circle key={m.slug} cx={seats[i].x} cy={seats[i].y} r={level === "high" ? 13 : level === "unknown" ? 8.5 : 10} className={FILL[level]}>
                <title>{`${m.first_name} ${m.last_name}`}</title>
              </circle>
            );
          })}
          <circle cx={seats[index].x} cy={seats[index].y} r={18} className="fill-none stroke-white stroke-4" />
        </svg>
        <div className="pointer-events-none absolute bottom-0 left-1/2 w-[32%] -translate-x-1/2 text-center">
          <div className="text-[clamp(1.9rem,7vw,5.25rem)] font-bold leading-none tracking-tighter">{formatRounded(average)}</div>
          <div className="text-[clamp(0.75rem,1.4vw,1.05rem)] leading-tight text-deep-muted">missar en ledamot i snitt</div>
        </div>
      </div>
      <ul className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-2 text-sm">
        <Key className="border-flag bg-flag">Missade mer än {formatRounded(limit)}</Key>
        <Key className="border-seat bg-seat">Missade högst {formatRounded(limit)}</Key>
        <Key className="border-seat-line">För få voteringar</Key>
      </ul>
      <section aria-label="Vald ledamot" aria-live="polite" className="mx-auto mt-7 flex max-w-4xl flex-wrap items-center gap-x-7 gap-y-4 rounded-lg bg-white p-5 text-deep">
        <div className="flex gap-2">
          <Arrow label="Föregående med hög frånvaro" path="M15 4l-8 8 8 8" onClick={() => step(-1)} />
          <Arrow label="Nästa med hög frånvaro" path="M9 4l8 8-8 8" onClick={() => step(1)} />
        </div>
        <div className="flex min-w-0 flex-[1_1_16rem] items-center gap-4">
          <Portrait person={selected} size={56} />
          <div className="min-w-0">
            <div className="text-2xl font-bold leading-tight">{selected.first_name} {selected.last_name}</div>
            <div className="text-[#46605c]"><PartyMark code={selected.party_code} />{selected.party_role && `, ${selected.party_role.toLowerCase()}`}{selected.constituency && `, ${selected.constituency}`}</div>
          </div>
        </div>
        <div className="min-w-0 flex-[1.4_1_16rem]">
          <strong>{selected.share === null ? "För få voteringar för att jämföra" : `Missade ${formatRounded(selected.share)} av voteringarna`}</strong>
          <div>{formatNumber(selected.absent)} av {formatNumber(selected.total)}. Orsaken framgår inte av riksdagens uppgifter.</div>
        </div>
        <Link href={`/ledamoter/${selected.slug}`} prefetch={false} className="action">Öppna profilen</Link>
      </section>
    </>
  );
}

function Key({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className={`size-3.5 rounded-full border-2 ${className}`} />
      {children}
    </li>
  );
}

function Arrow({ label, path, onClick }: { label: string; path: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-11 cursor-pointer place-items-center rounded-full border-2 border-deep hover:bg-deep hover:text-on-deep">
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d={path} /></svg>
    </button>
  );
}

/** Förslag medan man skriver. Enter söker bland alla, även lediga och tidigare ledamöter. */
export function PersonSearch({ members }: { members: MemberAbsence[] }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const hits = matchName(members, query);
  const all = `/ledamoter?status=alla&q=${encodeURIComponent(query.trim())}`;
  return (
    <Form action="/ledamoter" role="search" className="relative mx-auto mt-7 max-w-md text-deep">
      <input type="hidden" name="status" value="alla" />
      <label htmlFor={id} className="sr-only">Sök politiker på namn</label>
      <input
        id={id} type="search" name="q" autoComplete="off" maxLength={100} placeholder="Sök politiker på namn"
        value={query} onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setQuery("")}
        className="h-14 w-full rounded-lg bg-white px-4.5 text-lg placeholder:text-[#46605c]"
      />
      {query.trim() && (
        <div className="absolute inset-x-0 top-16 z-10 overflow-hidden rounded-lg bg-white shadow-xl">
          <p role="status" className="sr-only">{hits.length} träffar bland tjänstgörande ledamöter</p>
          <ul>
            {hits.slice(0, HITS).map((m) => (
              <li key={m.slug}>
                <Link href={`/ledamoter/${m.slug}`} prefetch={false} className="flex min-h-11 items-center justify-between gap-4 px-4.5 py-2 hover:bg-[#e7efed]">
                  <span>{m.first_name} {m.last_name} <span className="text-[#46605c]">({m.party_code ?? "parti saknas"})</span></span>
                  <strong className="whitespace-nowrap">{m.share === null ? "" : formatRounded(m.share)}</strong>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={all} prefetch={false} className="block border-t border-[#cddad7] px-4.5 py-3 underline underline-offset-4 hover:bg-[#e7efed]">
            {hits.length ? "Sök även bland lediga och tidigare" : "Ingen tjänstgörande med det namnet. Sök bland alla"}
          </Link>
        </div>
      )}
    </Form>
  );
}
