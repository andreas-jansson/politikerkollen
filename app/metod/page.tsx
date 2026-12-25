import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Metod",
  description: "Hur Politikerkollen samlar in, kopplar ihop och räknar på uppgifter om riksdagens ledamöter.",
  alternates: { canonical: "/metod" },
};

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "omfattning",
    title: "Omfattning",
    body: "Alla ledamöter i riksdagen behandlas lika, oavsett parti. Vi sätter inga betyg. Registret omfattar alla som har haft plats i kammaren eller regeringen sedan mandatperioden som började 2022, även ersättare. Ledamöter som är lediga, till exempel för att vara statsråd eller talman, visas för sig.",
  },
  {
    id: "narvaro",
    title: "Deltagande i voteringar",
    body: "Andelen är antalet voteringar där personen röstade ja, nej eller avstod, delat med alla voteringar där riksdagen har registrerat personen. Den som är ledig och har en ersättare finns inte i underlaget under ledigheten. Riksdagen anger inte skäl till frånvaro. Partierna kommer ofta överens om att kvitta ut ledamöter, så frånvaro är inte ett mått på arbetsinsats.",
  },
  {
    id: "franvaro",
    title: "Topplistan över frånvaro",
    body: "Vi jämför tjänstgörande ledamöter som har haft minst 100 voteringar i de riksmöten vi har hämtat. Med färre säger andelen för lite, så de nya ledamöterna kommer in i listan efter hand. Snittet är medelvärdet av de jämförda ledamöternas andelar. Orange betyder att mer än 20 procent av voteringarna missades. Gränsen är vår egen. Platserna i kammarbilden är ordnade efter valkrets och visar inte exakt var någon sitter.",
  },
  {
    id: "fel",
    title: "Konstaterade fel",
    body: (
      <>
        Här tar vi bara med det som riksdagen själv har slagit fast i ett offentligt dokument, och vi citerar dokumentet ordagrant. Det gäller två saker: talmannens meddelanden om ledamöter som inte har lämnat uppgifter till det ekonomiska registret i tid, och konstitutionsutskottets anmärkningar om ministrars egna aktier och andra ekonomiska intressen. Utskottets kritik i andra frågor, till exempel hur ett ärende har handlagts, är inte med. Protokollen anger namn och parti men inget person-ID. Vi kopplar bara ett meddelande till en profil när exakt en person med det namnet och partiet hade plats i kammaren den dagen. Misstankar och brottmål tar vi inte med. <Link href="/konstaterade-fel" className="link">Alla konstaterade fel</Link>
      </>
    ),
  },
  {
    id: "partilinje",
    title: "Jämförelse med partiets majoritet",
    body: "Partiets majoritet är det alternativ (ja, nej eller avstår) som flest närvarande i partiet valde. Om två alternativ fick lika många röster görs ingen jämförelse. Frånvarande och partilösa jämförs inte. Vi använder partiet personen tillhörde vid voteringen. Måttet beskriver bara hur rösterna föll. Det säger inget om varför.",
  },
  {
    id: "arvode",
    title: "Arvode",
    body: (
      <>
        Beloppet är vad personens roller i dag ger rätt till per månad före skatt. Det är vår beräkning, inte en uppgift om vad som har betalats ut. Vi utgår från det beslutade ledamotsarvodet och lägger till de tillägg som lagen anger i procent. Statsråd får statsrådsarvode i stället för ledamotsarvode, och talmannen får lika mycket som statsministern. Rätten till arvode vid längre ledighet beror på skälet. Riksdagen anger inte skälet, så för lediga räknar vi inte ut något belopp. Sammanträdesarvoden, årsarvoden i nämnder, traktamenten, reseersättning, avdrag för frånvaro och inkomster från annat håll ingår inte. <Link href="/arvoden" className="link">Alla belopp och tillägg</Link>
      </>
    ),
  },
  {
    id: "identitet",
    title: "Koppling mellan källor",
    body: "Inom riksdagens data används riksdagens eget person-ID, så personer med samma namn blandas inte ihop. Valmyndigheten har inget gemensamt ID. Där kräver vi att namn, parti, valkrets, kön och födelseår stämmer och att exakt en person passar. Födelseåret räknas fram ur åldern på valdagen. Osäkra träffar visas inte.",
  },
  {
    id: "saknas",
    title: "Saknade uppgifter",
    body: "När en källa saknar en uppgift skriver vi att den saknas. Den räknas aldrig som noll.",
  },
  {
    id: "integritet",
    title: "Uppgifter vi avstår från",
    body: "Riksdagens biografier innehåller ibland föräldrars namn och bostadsort, och Valmyndighetens filer folkbokföringskommun. De sparas inte i databasen och visas inte.",
  },
];

export default function Method() {
  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="title">Metod</h1>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-6 space-y-2">
          <h2 className="heading">{s.title}</h2>
          <p className="text-lg leading-relaxed">{s.body}</p>
        </section>
      ))}
      <Link href="/datakallor" className="link">Se källorna och när de senast hämtades</Link>
    </div>
  );
}
