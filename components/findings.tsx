import Link from "next/link";
import type { Finding, Findings, PersonSummary } from "@/lib/api";
import { formatDate, formatNumber, formatTime } from "@/lib/format";

const DECIDED_BY = { register: "Meddelat av talmannen i kammaren", ku: "Granskat av konstitutionsutskottet" };

export function FindingRow({ finding, person }: { finding: Finding; person?: PersonSummary }) {
  const day = new Date(`${finding.date}T00:00:00Z`);
  const name = person && `${person.first_name} ${person.last_name}`;
  return (
    <li className="flex flex-wrap gap-x-8 gap-y-3 border-t border-current/25 py-6">
      <time dateTime={finding.date} className="flex-[0_0_8rem]">
        <strong className="block text-3xl leading-tight">{day.getUTCFullYear()}</strong>
        <span className="text-sm">{formatDate(finding.date)}</span>
      </time>
      <div className="min-w-0 flex-[3_1_20rem] space-y-2">
        {person && (
          <div>
            <h3 className="text-2xl font-bold leading-tight">
              <Link href={`/ledamoter/${person.slug}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">{name}</Link>
              {person.party && ` (${person.party.code})`}
            </h3>
            <p>{finding.role}</p>
          </div>
        )}
        <p className="max-w-prose text-lg">{finding.title}.</p>
        <details>
          <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4">Så står det i dokumentet</summary>
          <blockquote className="max-w-prose space-y-2 border-l-4 border-flag pl-4">
            {finding.quotes.map((q) => <p key={q}>”{q}”</p>)}
          </blockquote>
        </details>
      </div>
      <div className="flex-[1_1_13rem] space-y-1">
        {finding.corrected && <strong className="block">Rättat i efterhand</strong>}
        <p>{DECIDED_BY[finding.kind]}</p>
        <p className="text-sm">
          <a href={finding.source.url} rel="noopener" className="underline underline-offset-4">{finding.reference}</a>
          <br />Hämtat {formatTime(finding.source.fetched_at)}
        </p>
      </div>
    </li>
  );
}

/** Vad som är genomsökt. Visas alltid ihop med felen, så att tomt inte läses som godkänt. */
export function Coverage({ coverage }: { coverage: Findings["coverage"] }) {
  const { minutes, ku_sessions: ku } = coverage;
  return (
    <div className="grid gap-x-16 gap-y-8 md:grid-cols-2">
      <div className="space-y-2">
        <h2 className="heading">Genomsökt</h2>
        <p>
          {minutes ? `Kammarens protokoll: ${formatNumber(minutes)} möten från ${formatDate(coverage.minutes_first)} till ${formatDate(coverage.minutes_last)}.` : "Kammarens protokoll är inte genomsökta ännu."}
        </p>
        <p>
          {ku.length ? `Konstitutionsutskottets granskning av ministrar, riksmötena ${ku[0]} till ${ku.at(-1)}. Bara det som gäller egna ekonomiska intressen är med.` : "Konstitutionsutskottets granskning är inte genomsökt ännu."}
        </p>
      </div>
      <div className="space-y-2">
        <h2 className="heading">Inte genomsökt ännu</h2>
        <p>Kommunernas revision, förvaltningsdomstolar och Justitieombudsmannen.</p>
        <p>Att ett namn saknas betyder därför inte att allt är kontrollerat.</p>
      </div>
    </div>
  );
}
