import { Tabs } from "@/components/tabs";
import { PartyMark, Portrait } from "@/components/ui";
import { getAbsence, getPerson, type MemberAbsence } from "@/lib/api";
import { bySeat, CHAMBER, chamberSeats, levelOf } from "@/lib/chamber";
import { formatNumber } from "@/lib/format";

export default async function ProfileLayout({ children, params }: LayoutProps<"/ledamoter/[slug]">) {
  const { slug } = await params;
  const [person, absence] = await Promise.all([getPerson(slug), getAbsence()]);
  const documents = Object.values(person.documents).reduce((a, b) => a + b, 0);
  const facts = [person.constituency, person.birth_year && `född ${person.birth_year}`].filter(Boolean).join(", ");
  const faults = person.findings.length;
  const corrected = faults > 0 && person.findings.every((f) => f.corrected);
  const members = bySeat(absence.members);
  return (
    <>
      <div className="band on-deep bg-deep pb-0! text-on-deep">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-7">
          <Portrait person={person} size={160} />
          <div className="min-w-0 flex-[2_1_20rem] space-y-2">
            <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-bold leading-[1.03] tracking-tight">{person.first_name} {person.last_name}</h1>
            <p className="text-xl"><PartyMark code={person.party?.code} name={person.party?.name} /></p>
            <p className="text-deep-muted">{facts || "Valkrets och födelseår saknas"}</p>
            <p className="text-deep-muted">{person.status_text ?? (person.is_current ? "Riksdagsledamot" : "Inte tjänstgörande")}</p>
            {faults > 0 && (
              <a href={`/ledamoter/${slug}#fel`} className="mt-2 inline-flex min-h-11 items-center gap-2.5 rounded-full bg-white px-4.5 font-semibold text-deep">
                <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 21V4h12l-3 4.5 3 4.5H6" /></svg>
                {faults} {faults === 1 ? "konstaterat" : "konstaterade"} fel{corrected && ", rättat"}
              </a>
            )}
          </div>
          <Seat members={members} slug={slug} limit={absence.high_share} />
        </div>
        <div className="mt-8">
          <Tabs
            label={`${person.first_name} ${person.last_name}`}
            items={[
              { href: `/ledamoter/${slug}`, label: "Översikt" },
              { href: `/ledamoter/${slug}/voteringar`, label: `Voteringar (${formatNumber(person.votes.total)})` },
              { href: `/ledamoter/${slug}/dokument`, label: `Motioner och frågor (${formatNumber(documents)})` },
            ]}
          />
        </div>
      </div>
      {children}
    </>
  );
}

/** Samma plats som i kammaren på startsidan. Lediga och tidigare ledamöter har ingen. */
function Seat({ members, slug, limit }: { members: MemberAbsence[]; slug: string; limit: number }) {
  const index = members.findIndex((m) => m.slug === slug);
  if (index < 0) return null;
  const seats = chamberSeats(members.length);
  const high = levelOf(members[index].share, limit) === "high";
  return (
    <svg aria-hidden viewBox={`0 0 ${CHAMBER.width} ${CHAMBER.height}`} className="hidden max-w-80 flex-[1_1_16rem] lg:block">
      {seats.map((s, i) => i !== index && <circle key={i} cx={s.x} cy={s.y} r={10} className="fill-seat" />)}
      <circle cx={seats[index].x} cy={seats[index].y} r={26} className={high ? "fill-flag" : "fill-white"} />
    </svg>
  );
}
