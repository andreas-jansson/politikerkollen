import Image from "next/image";
import Link from "next/link";
import type { BallotSummary, Choice, PersonSummary, Source, Tally } from "@/lib/api";
import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { CHOICES, choiceOf, partyColor } from "@/lib/labels";
import { pageWindow, withQuery, type Query } from "@/lib/url";

export function PartyMark({ code, name }: { code: string | null | undefined; name?: string }) {
  if (!code) return <span className="text-muted">Parti saknas</span>;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden className="size-2.5 rounded-full" style={{ background: partyColor(code) }} />
      {name ?? (code === "-" ? "Partilös" : code)}
    </span>
  );
}

export function Portrait({ person, size }: { person: Pick<PersonSummary, "first_name" | "last_name" | "photo_url">; size: number }) {
  const box = "shrink-0 rounded-md bg-line text-ink object-cover object-top";
  if (!person.photo_url) {
    return (
      <span aria-hidden className={`${box} grid place-items-center font-bold text-muted`} style={{ width: size, height: size * 1.25 }}>
        {person.first_name[0]}
        {person.last_name[0]}
      </span>
    );
  }
  return (
    <Image src={person.photo_url} alt="" width={size} height={size * 1.25} className={box} style={{ width: size, height: size * 1.25 }} />
  );
}

export function ChoiceMark({ choice }: { choice: Choice }) {
  const { label, color } = choiceOf(choice);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">
      <span aria-hidden className="size-3 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}

export function VoteLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {CHOICES.map((c) => (
        <li key={c.key} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-sm" style={{ background: c.color }} />
          {c.label}
        </li>
      ))}
    </ul>
  );
}

/** Staplad stapel. Siffrorna finns alltid i text intill eller i tooltip och skärmläsartext. */
export function VoteBar({ tally, className = "h-3" }: { tally: Tally; className?: string }) {
  const summary = CHOICES.map((c) => `${c.label} ${tally[c.key]}`).join(", ");
  return (
    <div role="img" aria-label={summary} title={summary} className={`flex w-full gap-0.5 ${className}`}>
      {CHOICES.filter((c) => tally[c.key] > 0).map((c) => (
        <span key={c.key} className="min-w-px rounded-[2px]" style={{ flexGrow: tally[c.key], flexBasis: 0, background: c.color }} />
      ))}
    </div>
  );
}

export function TallyNumbers({ tally }: { tally: Tally }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CHOICES.map((c) => (
        <div key={c.key}>
          <dt className="flex items-center gap-1.5 text-sm text-muted">
            <span aria-hidden className="size-3 rounded-sm" style={{ background: c.color }} />
            {c.label}
          </dt>
          <dd className="text-2xl font-bold">{formatNumber(tally[c.key])}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ballotName(b: BallotSummary): string {
  return b.point_title ?? b.title ?? `Votering ${b.session}:${b.designation}`;
}

export function BallotLine({ ballot }: { ballot: BallotSummary }) {
  return (
    <div className="min-w-0">
      <Link href={`/voteringar/${ballot.id}`} className="font-semibold hover:underline">
        {ballotName(ballot)}
      </Link>
      <p className="text-sm text-muted">
        {ballot.point_title && ballot.title ? `${ballot.title} · ` : ""}
        {ballot.session}:{ballot.designation}
        {ballot.point > 0 ? ` punkt ${ballot.point}` : ""} · {formatDate(ballot.date)}
      </p>
    </div>
  );
}

export function BallotRow({ ballot }: { ballot: BallotSummary }) {
  return (
    <li className="grid gap-x-6 gap-y-3 p-4 md:grid-cols-[1fr_16rem] md:items-center">
      <BallotLine ballot={ballot} />
      <div className="space-y-1">
        <VoteBar tally={ballot} />
        <p className="text-sm text-muted">{ballot.yes} ja, {ballot.no} nej, {ballot.abstain} avstår</p>
      </div>
    </li>
  );
}

/** Tabellen kan rullas i sidled på små skärmar och måste därför gå att nå med tangentbord. */
export function TableScroll({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="panel overflow-x-auto">
      {children}
    </div>
  );
}

export function SourceNote({ source, label = "Källa" }: { source: Source; label?: string }) {
  return (
    <p className="text-sm text-muted">
      {label}:{" "}
      <a className="link" href={source.url} rel="noopener">
        {source.publisher}
      </a>
      , hämtad {formatTime(source.fetched_at)}
    </p>
  );
}

export function Pagination({ path, query, page, pageSize, total }: { path: string; query: Query; page: number; pageSize: number; total: number }) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  if (last === 1 && page === 1) return null;
  const href = (p: number) => withQuery(path, { ...query, sida: p > 1 ? p : undefined });
  const item = "grid h-11 min-w-11 place-items-center rounded-md px-2 text-sm font-semibold";
  return (
    <nav aria-label="Sidor" className="flex flex-wrap items-center gap-1">
      {page > 1 && <Link href={href(Math.min(page - 1, last))} rel="prev" className={`${item} hover:bg-line`}>Föregående</Link>}
      {pageWindow(Math.min(page, last), last).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-muted">…</span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-label={`Sida ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`${item} ${p === page ? "bg-accent text-accent-ink" : "hover:bg-line"}`}
          >
            {p}
          </Link>
        ),
      )}
      {page < last && <Link href={href(page + 1)} rel="next" className={`${item} hover:bg-line`}>Nästa</Link>}
    </nav>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="panel p-6 text-muted">{children}</p>;
}
