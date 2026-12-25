import Link from "next/link";
import { AbsenceList } from "@/components/absence-list";
import { Chamber, PersonSearch } from "@/components/chamber";
import { getAbsence, getFindings } from "@/lib/api";
import { bySeat, highestPerParty, ranked } from "@/lib/chamber";
import { formatDate, formatMonth, formatNumber, formatRounded } from "@/lib/format";

export default async function Home() {
  const [absence, findings] = await Promise.all([getAbsence(), getFindings()]);
  const members = bySeat(absence.members);
  const waiting = members.length - absence.compared;
  return (
    <>
      <div className="band on-deep bg-deep text-on-deep">
        <h1 className="mx-auto max-w-[24ch] text-center text-[clamp(2rem,4.4vw,3.5rem)] font-bold leading-[1.08] tracking-tight">
          {absence.high === 1 ? "1 ledamot" : `${formatNumber(absence.high)} ledamöter`} missade mer än {absence.high_share === 0.2 ? "var femte votering" : `${formatRounded(absence.high_share)} av voteringarna`}
        </h1>
        <PersonSearch members={members} />
        <Chamber members={members} limit={absence.high_share} average={absence.average} />
      </div>

      <section aria-labelledby="listan" className="band">
        <AbsenceList
          views={[
            { label: "Hela riksdagen", title: "Högst frånvaro", members: ranked(members).slice(0, 10) },
            { label: "Per parti", title: "Högst i varje parti", members: highestPerParty(members) },
          ]}
        >
          <p>
            Andel missade voteringar sedan {formatMonth(absence.first_date)}, bland de {formatNumber(absence.compared)} som har haft minst {absence.min_votes}. Frånvaro kan ha goda skäl. Partiledare och språkrör är utmärkta.
          </p>
        </AbsenceList>
      </section>

      <section aria-labelledby="fel" className="band flex flex-wrap items-center gap-x-14 gap-y-5 bg-flag-soft text-deep">
        <div className="min-w-0 flex-[3_1_26rem] space-y-2">
          <h2 id="fel" className="text-3xl font-bold leading-tight tracking-tight">Konstaterade fel har en egen sida</h2>
          <p className="max-w-prose">
            Där står bara det som finns i ett offentligt dokument från riksdagen, även om ministrar.{" "}
            {findings.items.length > 0 && `Just nu är det ${formatNumber(findings.items.length)}, för få för en topplista.`}
          </p>
        </div>
        <Link href="/konstaterade-fel" className="action">Se konstaterade fel</Link>
      </section>

      <section aria-label="Om siffrorna" className="band grid gap-x-14 gap-y-7 md:grid-cols-3">
        <Note title="Frånvaro är inte ett fel">
          Den kan bero på sjukdom, ledighet eller kvittning, då partier kommer överens om att lika många stannar borta. Vi ser inte orsaken.
        </Note>
        <Note title="Nya jämförs inte ännu">
          Den som har haft färre än {absence.min_votes} voteringar jämförs inte. Just nu gäller det {formatNumber(waiting)} ledamöter.
        </Note>
        <Note title="Var kommer siffrorna ifrån?">
          Från riksdagens öppna data, till och med {formatDate(absence.last_date)}. <Link href="/metod#franvaro" className="link">Så räknar vi</Link>
        </Note>
      </section>
    </>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="text-xl font-bold">{title}</h2>
      <p>{children}</p>
    </div>
  );
}
