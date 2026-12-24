# Projekt: Plattform för politisk transparens och granskning av makthavare

## 1. Produktvision

Utveckla en modern, oberoende och datadriven webbplattform som ger Sveriges befolkning en tydlig, objektiv och verifierbar bild av de politiker och makthavare som representerar dem.

Plattformen ska samla in, strukturera, analysera och samköra information från offentliga register, myndigheter, ekonomiska redovisningar och andra tillförlitliga källor.

Det övergripande syftet är att:

- Öka den demokratiska transparensen.
- Synliggöra ekonomiska och politiska intressen.
- Identifiera möjliga intressekonflikter och jäv.
- Kartlägga relationer mellan politiker, företag, organisationer och offentliga institutioner.
- Synliggöra konstaterade regelöverträdelser och korruptionsrelaterade missförhållanden.
- Ge väljare möjlighet att fatta mer informerade beslut.
- Erbjuda ett kraftfullt granskningsverktyg för medborgare, journalister och forskare.

Plattformen ska vara partipolitiskt neutral. Samtliga politiker och partier ska bedömas enligt samma metodik.

---

## 2. Omfattning

Plattformen ska på sikt täcka:

- Riksdagsledamöter.
- Statsråd och ministrar.
- Statssekreterare.
- Europaparlamentariker.
- Kommunpolitiker.
- Regionpolitiker.
- Tidigare politiker.
- Valkandidater.
- Politiskt tillsatta befattningar i offentliga bolag.

Den första versionen ska prioritera riksdagens 349 ledamöter, men arkitekturen ska från början stödja nationell expansion utan större omstrukturering.

Information ska lagras historiskt så att förändringar under och mellan mandatperioder kan analyseras.

---

## 3. Datakällor

Prioritera officiella primärkällor framför kommersiella databaser och medieuppgifter.

Verifiera att respektive datakälla fortfarande är tillgänglig, vilka API-versioner som gäller, dess användarvillkor, kostnader och begränsningar innan integrationen implementeras.

### 3.1 Sveriges riksdag

Datakälla: https://data.riksdagen.se/

Använd Riksdagens officiella API och nedladdningsbara dataset.

Samla in:

- Namn och officiellt person-ID.
- Officiell profilbild, där användarvillkoren tillåter det.
- Partitillhörighet.
- Valkrets.
- Nuvarande och tidigare politiska uppdrag.
- Utskottsmedlemskap.
- Mandatperioder.
- Voteringar.
- Frånvaro vid voteringar.
- Motioner.
- Interpellationer.
- Skriftliga frågor.
- Anföranden.
- Betänkanden.
- Beslut.
- Relevant information från diarier.

Möjliggör analys av politisk aktivitet och hur en individ faktiskt har röstat.

Skilj mellan frånvaro vid votering, beviljad ledighet, kvittning och andra situationer så långt källdatan tillåter. Frånvaro ska inte automatiskt bedömas som misskötsel.

### 3.2 Valmyndigheten

Datakälla: https://www.val.se/

Samla in:

- Valkandidater.
- Valda ledamöter.
- Historiska ledamöter.
- Partitillhörighet.
- Personröster.
- Valkretsar.
- Kommuner och regioner.
- Tillträdesdatum.
- Avgångsdatum.
- Valresultat.

Använd informationen för att skapa ett nationellt politikerregister och möjliggöra historiska jämförelser.

### 3.3 Riksdagens ekonomiska register

Begär ut offentliga uppgifter från Riksdagsförvaltningen.

Kontakt: registrator.riksdagsforvaltningen@riksdagen.se

Samla in de uppgifter som faktiskt finns tillgängliga:

- Deklarerade aktieinnehav.
- Företagsägande.
- Styrelsebefattningar.
- Bisysslor.
- Externa anställningar.
- Ekonomiska avtal.
- Redovisade fastighetsintressen.
- Övriga ekonomiska intressen.
- Relevanta uppgifter om gåvor och förmåner.

Spara deklarationsdatum, giltighetsperiod och originaldokument.

Jämför redovisade ekonomiska intressen med andra verifierade register för att identifiera möjliga avvikelser. Kontrollera alltid om uppgiften faktiskt omfattades av redovisningsskyldigheten vid den aktuella tidpunkten.

### 3.4 Bolagsverket

Datakälla: https://bolagsverket.se/apierochoppnadata/

Integrera officiella API:er där åtkomst beviljas.

Samla in:

- Företagsnamn.
- Organisationsnummer.
- Företagsform.
- Verksamhetsbeskrivning.
- Bransch.
- Styrelseuppdrag.
- VD-befattningar.
- Firmatecknare.
- Verkliga huvudmän.
- Historiska förändringar.
- Registreringsbevis.
- Årsredovisningar.
- Omsättning.
- Resultat.
- Tillgångar.
- Skulder.
- Utdelningar på bolagsnivå.
- Företagskonkurser och likvidationer.

Skilj mellan registrerat styrelseuppdrag, faktiskt aktieägande och verkligt huvudmannaskap. Dessa är olika typer av relationer.

Anta inte att Bolagsverket har ett komplett aktieägarregister. Komplettera vid behov med offentligt tillgängliga aktieböcker och ekonomiska intressedeklarationer.

Bygg stöd för avgiftsbelagda API:er, autentisering, cache, begränsning av anropsfrekvens och kostnadskontroll.

### 3.5 Skatteverket

Datakälla: https://www.skatteverket.se/

Undersök möjligheten att begära ut offentliga beslutade skatte- och inkomstuppgifter.

Samla, där tillåtet och relevant, in:

- Beslutad förvärvsinkomst.
- Offentliga skatteuppgifter.
- Historisk inkomstutveckling.

Separera politiska arvoden från övriga inkomster när tillförlitligt underlag finns.

Anta inte att fullständiga deklarationer, arbetsgivarspecifika löneuppgifter eller privata banktransaktioner är offentliga.

Observera att uppdelningen mellan tjänsteinkomst och näringsinkomst inte längre är offentlig från inkomstår 2023.

### 3.6 Politiska arvoden och ersättningar

Samla in information från Riksdagen, Regeringskansliet, kommuner, regioner och relevanta offentliga organisationer.

Inkludera:

- Grundarvode.
- Tilläggsarvode.
- Sammanträdesersättning.
- Styrelsearvode från offentliga bolag.
- Traktamente.
- Resekostnader.
- Representation.
- Boendeersättningar.
- Övergångsersättningar.
- Dokumenterade återkrav.
- Övriga offentligt finansierade förmåner.

Möjliggör jämförelser mellan personer med likvärdiga uppdrag.

Skilj mellan bruttoersättning, kostnadsersättning, utlägg och faktisk personlig inkomst. Undvik dubbelräkning.

### 3.7 Kammarkollegiet – politisk finansiering

Datakälla: https://www.kammarkollegiet.se/

Samla in tillgängliga intäktsredovisningar från:

- Politiska partier.
- Enskilda politiker.
- Sidoorganisationer.
- Regionala partiorganisationer.
- Lokala partiorganisationer.

Kartlägg:

- Företagsbidrag.
- Organisationsbidrag.
- Donationer.
- Offentligt partistöd.
- Finansiering av politiska kampanjer.
- Bidragsbelopp.
- Bidragsår.
- Bidragsgivare där offentliggörande är tillåtet.
- Fastställda överträdelser av finansieringsregler.

Hantera skillnader i lagstiftning, redovisningskrav och beloppsgränser över tid.

### 3.8 Lobbyverksamhet och extern påverkan

Integrera framtida och befintliga officiella register över lobbyverksamhet.

Sverige har beslutat om nya regler för registrering av påverkansaktörer med ikraftträdande den 1 juli 2027. Implementera integrationen när faktiska datakällor och åtkomstvillkor finns tillgängliga.

För Europaparlamentet, undersök:

- EU:s transparensregister.
- Ledamöters deklarerade ekonomiska intressen.
- Publicerade möten med intresseorganisationer.
- Redovisade gåvor.
- Externa uppdrag.
- Publicerade intressekonflikter.

Kartlägg relationer mellan politiska beslutsfattare, lobbyorganisationer, företag och specifika politiska frågor.

### 3.9 Offentliga upphandlingar

Datakällor:

- https://www.upphandlingsmyndigheten.se/
- https://ted.europa.eu/
- https://docs.ted.europa.eu/api/latest/search.html

Samla in:

- Upphandlings-ID.
- Beställande organisation.
- Tilldelad leverantör.
- Organisationsnummer.
- Kontraktsvärde.
- Upphandlingstyp.
- Tilldelningsdatum.
- Avtalsperiod.
- Antal anbud.
- Tillgängliga tilldelningsbeslut.
- Direktupphandlingar där underlag finns.
- Fastställda upphandlingsöverträdelser.

Normalisera och deduplicera upphandlingar som rapporteras i flera olika system.

Skilj mellan uppskattat kontraktsvärde, maximalt ramavtalsvärde, tilldelat kontraktsvärde och faktiska betalningar.

### 3.10 Offentlig bokföring och leverantörsfakturor

Använd kommuners, regioners och myndigheters öppna leverantörsreskontror.

Samla in:

- Leverantör.
- Organisationsnummer.
- Fakturadatum.
- Fakturabelopp.
- Fakturanummer.
- Kostnadskategori.
- Beställande förvaltning.
- Tillgänglig konteringsinformation.

Vid behov ska systemet stödja manuella importer av offentliga handlingar.

Kartlägg offentliga pengaflöden till företag som har betydelsefulla kopplingar till politiska beslutsfattare.

Anta inte att samtliga kommuner publicerar fullständiga fakturaregister.

### 3.11 Offentliga bidrag och stöd

Undersök datakällor från bland annat:

- Vinnova.
- Tillväxtverket.
- MUCF.
- Sida.
- Kulturrådet.
- Kommuner.
- Regioner.
- EU:s olika stödprogram.

Samla in:

- Mottagande organisation.
- Organisationsnummer.
- Bidragsbelopp.
- Bidragsändamål.
- Beslutsdatum.
- Utbetalningsdatum.
- Beslutande organisation.
- Offentliga återkrav.
- Relevanta granskningsresultat.

Koppla mottagande organisationer till verifierade ekonomiska och organisatoriska relationer med politiker.

### 3.12 Domar, tillsyn och myndighetskritik

Undersök relevanta offentliga avgöranden och rapporter från:

- Sveriges Domstolar.
- Riksrevisionen.
- Kommunrevisioner.
- JO.
- Konstitutionsutskottet.
- Konkurrensverket.
- Kammarkollegiet.
- Nämnden för prövning av statsråds och statssekreterares övergångsrestriktioner.

Prioritera händelser med tydlig relevans för personens offentliga uppdrag, exempelvis:

- Mutbrott.
- Förskingring.
- Trolöshet mot huvudman.
- Tjänstefel.
- Fastställda upphandlingsöverträdelser.
- Dokumenterade jävsöverträdelser.
- Felaktig användning av offentliga medel.
- Revisionsanmärkningar.
- Fastställda bidragsöverträdelser.

Skilj strikt mellan anmälan, misstanke, åtal, dom, överklagande, friande dom och lagakraftvunnet avgörande.

En anmälan eller ett åtal får aldrig presenteras som fastställd skuld.

Behandling och publicering av brottsuppgifter ska inte aktiveras innan den rättsliga grunden och publiceringsförutsättningarna har utretts.

### 3.13 Kommunala och regionala handlingar

Bygg dokumentimport för:

- Kommunfullmäktiges protokoll.
- Kommunstyrelsens protokoll.
- Nämndprotokoll.
- Beslutsunderlag.
- Delegationsbeslut.
- Närvarolistor.
- Jävsanmälningar.
- Reservationer.
- Revisionsrapporter.
- Arvodesbestämmelser.
- Diarieförda dokument.

Stöd PDF, skannade dokument, OCR, HTML, CSV och Excel.

Implementera standardiserade integrationer med möjlighet till kommunspecifika anpassningar.

---

## 4. Datamodell

Utforma en relationsbaserad datamodell med stöd för nätverksanalys.

Minst följande entiteter ska finnas:

- Person
- PoliticalParty
- PoliticalOffice
- Mandate
- Organization
- Company
- CompanyRole
- OwnershipInterest
- DeclaredInterest
- PoliticalDonation
- GovernmentGrant
- PublicProcurement
- PublicPayment
- Compensation
- PoliticalDecision
- Vote
- LobbyingContact
- LegalCase
- AuditFinding
- ConflictOfInterest
- SourceDocument
- Evidence
- Review

Relationer ska kunna representera:

- Person har politiskt uppdrag.
- Person är styrelseledamot i företag.
- Person har ekonomiskt intresse i företag.
- Företag har mottagit offentligt kontrakt.
- Organisation har mottagit offentligt bidrag.
- Organisation har finansierat politisk verksamhet.
- Person har deltagit i politiskt beslut.
- Person har anmält jäv.
- Person har fått en dokumenterad revisionsanmärkning.

Alla tidsberoende relationer ska ha stöd för startdatum och slutdatum.

Varje datapunkt ska där det är möjligt innehålla:

- Käll-ID.
- Käll-URL.
- Originaldokument.
- Dokumentets datum.
- Datum för den aktuella händelsen.
- Insamlingsdatum.
- Giltighetsperiod.
- Verifieringsstatus.
- Datakvalitet.
- Extraktionsmetod.
- Dokument- eller sidhänvisning.

Använd interna stabila ID:n. Matcha aldrig olika personer automatiskt enbart baserat på deras namn.

Lagra inte eller publicera personnummer, privata adresser eller andra känsliga identifierare i större omfattning än vad som är nödvändigt och rättsligt tillåtet.

---

## 5. Regelbaserad analysmotor

Utveckla en transparent analysmotor som identifierar relevanta samband mellan olika datakällor.

Motorn ska bland annat kunna identifiera:

### Ekonomiska intressekonflikter

En politiker har ett ekonomiskt intresse i ett företag som påverkas av ett beslut inom politikerns ansvarsområde.

### Offentliga kontrakt

Ett företag där en politiker har ett verifierat ekonomiskt intresse mottar kontrakt från en offentlig organisation där politikern har ett relevant mandat.

### Bidragskopplingar

En organisation med koppling till en politiker mottar ett offentligt bidrag inom politikerns ansvarsområde.

### Finansieringskopplingar

En organisation finansierar ett parti eller en politisk kampanj och berörs senare av ett relevant politiskt beslut.

### Avvikande intressedeklarationer

Ett externt bolagsengagemang saknas i en ekonomisk intressedeklaration trots att det omfattades av redovisningsskyldigheten.

### Jäv

Ett offentligt protokoll eller ett rättsligt avgörande dokumenterar en jävsrelaterad händelse.

Skilj mellan korrekt anmält jäv, möjlig intressekonflikt och konstaterad jävsöverträdelse.

### Svängdörrsproblematik

En politiker övergår till en befattning inom ett företag eller en bransch som politikern tidigare haft ett betydande regleringsansvar för.

### Avvikande ersättningar

Offentligt finansierade ersättningar eller kostnader avviker från motsvarande uppdrag efter att sakliga skillnader beaktats.

Varje identifierat samband ska innehålla:

- Beskrivning av vad som har identifierats.
- Vilka entiteter som berörs.
- Relevant tidsperiod.
- Underliggande källdokument.
- Vilken regel som genererat resultatet.
- Eventuella alternativa förklaringar.
- Verifieringsstatus.
- Information om vad som fortfarande behöver utredas.

Statistiska avvikelser, tidsmässiga samband och ekonomiska relationer ska aldrig i sig betraktas som bevis för korruption.

---

## 6. AI-baserad dokumentanalys

Använd språkmodeller för att effektivisera analysen av stora mängder offentliga dokument.

AI ska kunna:

- Extrahera personer, organisationer och belopp.
- Identifiera organisationsnummer.
- Tolka beslutsprotokoll.
- Extrahera beslut och beslutsdatum.
- Identifiera jävsanmälningar.
- Extrahera ekonomiska relationer.
- Klassificera dokument.
- Sammanfatta politiska beslut.
- Identifiera relevanta granskningssignaler.
- Föreslå potentiella relationer mellan entiteter.

AI-genererade observationer ska returneras i ett strikt strukturerat JSON-format.

Varje extraktion ska inkludera exakt hänvisning till det textstycke eller den sida i originaldokumentet som stöder observationen.

AI får inte:

- Fabricera information.
- Fylla i saknade fakta.
- Automatiskt fastställa skuld.
- Dra slutsatser om personers avsikter.
- Publicera obestyrkta anklagelser.
- Klassificera politiska åsikter som korruption.

Känsliga granskningsresultat ska verifieras redaktionellt innan publicering.

---

## 7. Transparensindex och jämförelsesystem

Skapa ett transparent och reproducerbart jämförelsesystem.

Målet är att ge användarna möjlighet att förstå och jämföra politikers dokumenterade transparens, ekonomiska intressen, regelefterlevnad och granskningshistorik.

Skapa separata dimensioner för:

1. Ekonomisk transparens.
2. Transparens i extern finansiering.
3. Transparens kring politiska och externa uppdrag.
4. Redovisning av ersättningar.
5. Dokumenterad regelefterlevnad.
6. Verifierade missförhållanden.
7. Datatäckning.

Transparensdimensionerna kan visas på en skala mellan 0 och 100.

Visa konstaterade överträdelser separat med typ, allvarlighetsgrad, datum och källunderlag.

Möjliggör sortering och jämförelse utifrån enskilda mätbara parametrar.

Följ dessa principer:

- Saknad information ska visas som okänd, inte som noll.
- Bristfällig datatäckning ska vara tydligt synlig.
- Jämför endast likvärdiga uppdrag och tidsperioder.
- Hög lön eller stor förmögenhet ska inte i sig påverka bedömningen negativt.
- Legala företagsengagemang ska inte automatiskt sänka en politikers betyg.
- Korrekt hanterat jäv ska inte klassificeras som en överträdelse.
- Samma händelse ska inte räknas flera gånger i olika kategorier.
- Samtliga beräkningar ska vara offentligt dokumenterade.
- Metodiken ska versionshanteras.

Skapa inte ett automatiskt korruptionsbetyg som påstår sig mäta en persons faktiska korruptionsnivå baserat på osäkra indikatorer.

---

## 8. Användargränssnitt

Designen ska vara modern, professionell, förtroendeingivande och politiskt neutral.

Inspireras av högkvalitativa finansiella analysplattformar, moderna datajournalistiska tjänster och interaktiva datavisualiseringar utan att kopiera deras visuella gränssnitt.

Undvik ett sensationellt uttryck eller en design som påminner om en skvallersajt.

Använd tydlig typografi, återhållsamma färger, genomtänkta informationshierarkier och hög informationsdensitet där det är motiverat.

### 8.1 Startsida

Startsidan ska innehålla:

- Kraftfull sökfunktion.
- Översikt över tillgängliga politiker och organisationer.
- Senaste verifierade förändringar.
- Interaktiva sammanställningar av offentliga pengaflöden.
- Ingångar till riksdag, regioner och kommuner.
- Tillgång till metodik och datakällor.

### 8.2 Politikerregister

Skapa ett sökbart register med filtrering efter:

- Parti.
- Kommun.
- Region.
- Valkrets.
- Befattning.
- Mandatperiod.
- Politiskt arvode.
- Ekonomiska engagemang.
- Transparensindex.
- Dokumenterade granskningsresultat.
- Datatäckning.

Stöd både tabellvy och profilkort.

### 8.3 Detaljerad politikerprofil

Varje politiker ska ha en unik profilsida med följande sektioner:

**Översikt**

- Namn.
- Officiell bild.
- Parti.
- Befattning.
- Valkrets.
- Mandatperiod.
- Politisk karriär.

**Ekonomi**

- Politiska arvoden.
- Inkomsthistorik.
- Offentligt finansierade ersättningar.
- Deklarerade ekonomiska intressen.
- Företagsengagemang.

**Politisk aktivitet**

- Voteringar.
- Motioner.
- Interpellationer.
- Anföranden.
- Utskottsarbete.
- Närvarostatistik.
- Historiska politiska uppdrag.

**Relationer**

- Företagskopplingar.
- Organisationskopplingar.
- Styrelseuppdrag.
- Offentliga kontrakt.
- Bidragskopplingar.
- Officiellt redovisade lobbykontakter.

**Granskningshistorik**

- Verifierade missförhållanden.
- Fastställda regelöverträdelser.
- Revisionsanmärkningar.
- Relevant myndighetskritik.
- Dokumenterade jävsärenden.
- Redaktionellt granskade intressekonflikter.

**Källor**

Samtliga relevanta uppgifter ska kunna härledas till källdokument.

### 8.4 Interaktiv nätverksgraf

Skapa en avancerad interaktiv nätverksgraf som visualiserar relationer mellan:

- Politiker.
- Partier.
- Företag.
- Organisationer.
- Offentliga institutioner.
- Upphandlingar.
- Bidrag.
- Politiska beslut.
- Ekonomiska intressen.

Noder ska vara klickbara.

Användaren ska kunna:

- Expandera relationer.
- Filtrera relationstyper.
- Filtrera tidsperioder.
- Följa offentliga pengaflöden.
- Undersöka bakomliggande källor.
- Växla mellan olika grafvyer.

Skilj visuellt mellan verifierade relationer och preliminära observationer.

### 8.5 Interaktiv karta

Skapa en Sverigekarta som visar:

- Kommuner.
- Regioner.
- Valkretsar.
- Lokala politiska representanter.
- Offentliga upphandlingar.
- Bidragsutbetalningar.
- Datatäckning.
- Aggregerade transparensindikatorer.

Använd officiella geografiska gränser.

### 8.6 Jämförelseverktyg

Användaren ska kunna jämföra flera politiker sida vid sida baserat på:

- Arvoden.
- Inkomstutveckling.
- Politiska uppdrag.
- Voteringar.
- Ekonomiska intressen.
- Politiska aktivitetsmått.
- Transparens.
- Verifierade granskningsresultat.

### 8.7 Tidslinje

Skapa historiska tidslinjer över:

- Politiska uppdrag.
- Företagsengagemang.
- Offentliga kontrakt.
- Donationer.
- Bidrag.
- Politiska beslut.
- Granskningar.

Gör det enkelt att förstå vilka uppdrag och relationer som överlappade tidsmässigt.

### 8.8 Organisationer och företag

Skapa egna profilsidor för företag och organisationer.

Visa:

- Företagsinformation.
- Ekonomisk historik.
- Offentliga kontrakt.
- Offentliga bidrag.
- Politiska kopplingar.
- Styrelsebefattningar.
- Dokumenterade finansieringsrelationer.

---

## 9. Teknisk arkitektur

Använd en modulär, skalbar och produktionsanpassad arkitektur.

Rekommenderad teknikstack:

**Frontend**

- Next.js eller React.
- TypeScript.
- Tailwind CSS.
- ECharts eller motsvarande för datavisualisering.
- Cytoscape.js eller motsvarande för nätverksgrafer.
- Leaflet eller MapLibre för kartor.

**Backend**

- Python.
- FastAPI.
- SQLAlchemy.
- Alembic.
- Pydantic.

**Databas**

- PostgreSQL som primär databas.
- PostGIS för geografiska analyser.
- PostgreSQL fulltextsökning initialt.
- Redis vid behov för cache och jobbköer.
- Neo4j endast om avancerad grafanalys motiverar det.

**Datainsamling**

- Modulära API-connectors.
- ETL-pipelines.
- Schemalagda bakgrundsjobb.
- Import av CSV, JSON, XML och Excel.
- PDF-extraktion.
- OCR.
- Kontrollerad AI-extraktion.

**Infrastruktur**

- Docker.
- Docker Compose för lokal utveckling.
- Separata konfigurationer för utveckling, test och produktion.
- Automatiserade tester.
- CI/CD.
- Strukturerad loggning.
- Databasbackup.

Hemligheter, autentiseringsuppgifter och API-nycklar ska hanteras genom miljövariabler eller en säker secrets-tjänst.

---

## 10. Datainsamling och uppdateringar

Implementera återanvändbara importmoduler för varje datakälla.

Varje modul ska stödja:

- Initial fullständig import.
- Inkrementella uppdateringar.
- Schemalagda uppdateringar.
- Cache.
- Felhantering.
- Återförsök med backoff.
- Rate limiting.
- Deduplicering.
- Datavalidering.
- Versionshantering.
- Återupptagning efter avbruten import.
- Loggning av importresultat.

Importer ska vara idempotenta.

Spara oförändrad rådata där användarvillkoren och lagstiftningen tillåter det, och separera den från normaliserad data och härledda analysresultat.

Skapa statusöversikter som visar:

- Senaste lyckade import.
- Antal importerade poster.
- Felaktiga poster.
- Saknade fält.
- Datakällans tillgänglighet.
- Uppdateringsfrekvens.
- Datatäckning.

---

## 11. Administrationsgränssnitt

Bygg ett skyddat administrationsgränssnitt för:

- Hantering av datakällor.
- Import av dokument.
- Verifiering av AI-extraktioner.
- Granskning av identitetsmatchningar.
- Granskning av möjliga intressekonflikter.
- Hantering av dubbletter.
- Rättelser.
- Redaktionell publicering.
- Versionshistorik.
- Granskningsloggar.

Använd ett arbetsflöde med separata tillstånd:

- Importerad.
- Automatiskt extraherad.
- Obekräftad.
- Under granskning.
- Verifierad.
- Publicerad.
- Rättad eller tillbakadragen.

Använd rollbaserad åtkomstkontroll.

---

## 12. Juridik och redaktionell trovärdighet

Plattformen ska utformas med hänsyn till:

- GDPR.
- Svensk offentlighetsprincip.
- Offentlighets- och sekretesslagen.
- Förtalslagstiftning.
- Regler för behandling av personuppgifter om lagöverträdelser.
- Upphovsrätt.
- Datakällornas användarvillkor.
- Eventuella regler för journalistiska ändamål och utgivningsbevis.

Offentlig tillgång till en uppgift innebär inte automatiskt rätt att masspublicera, samköra eller profilera den.

Implementera dataminimering och undvik att exponera privata uppgifter som saknar relevans för en persons offentliga uppdrag.

Särskilt känsliga funktioner ska kunna inaktiveras tills rättsliga förutsättningar har verifierats.

Skapa offentliga sidor för:

- Metodik.
- Datakällor.
- Integritetspolicy.
- Redaktionella principer.
- Rättelser och synpunkter.
- Finansiering av själva plattformen.
- Ändringshistorik.

Möjliggör bemötanden från berörda politiker.

---

## 13. Icke-funktionella krav

Plattformen ska vara:

- Responsiv.
- Mobilanpassad.
- Snabb.
- SEO-optimerad.
- Tillgänglig enligt WCAG 2.2 AA.
- Säker.
- Skalbar.
- Testbar.
- Modulär.
- Enkel att vidareutveckla.

Prioritera server-side rendering av profilsidor där det förbättrar prestanda och sökmotorindexering.

Använd pagination, cache och lazy loading för stora datamängder.

Säkerställ att webbplatsen även fungerar när externa datakällor tillfälligt är otillgängliga.

---

## 14. Implementationsordning

### Fas 1 – Grundplattform

- Skapa projektstruktur.
- Implementera databas.
- Integrera Riksdagens API.
- Integrera Valmyndighetens öppna data.
- Skapa politikerregister.
- Skapa individuella profilsidor.
- Implementera voteringar och politisk historik.
- Implementera sökning och filtrering.

### Fas 2 – Ekonomiska relationer

- Integrera ekonomiska intressedeklarationer.
- Implementera företagsregister.
- Bygg importstöd för Bolagsverket.
- Implementera historiska bolagsengagemang.
- Implementera nätverksgraf.
- Implementera arvoden och ekonomiska sammanställningar.

### Fas 3 – Följ offentliga pengar

- Integrera partifinansiering.
- Integrera upphandlingar.
- Integrera offentliga bidrag.
- Importera leverantörsreskontror.
- Implementera analys av pengaflöden.
- Implementera regelbaserade granskningssignaler.

### Fas 4 – Dokumentanalys

- Implementera PDF- och OCR-pipeline.
- Implementera AI-baserad strukturerad extraktion.
- Implementera kommunala protokoll.
- Implementera granskningssystem.
- Implementera redaktionell verifiering.

### Fas 5 – Nationell expansion

- Lägg till kommunpolitiker.
- Lägg till regionpolitiker.
- Lägg till Europaparlamentariker.
- Integrera tillgängliga lobbyregister.
- Lägg till geografiska analyser.
- Utveckla jämförelseverktyg och historiska tidslinjer.

---

## 15. Acceptanskriterier

Den första fungerande versionen ska som minimum:

- Hämta riktiga politikeruppgifter från Riksdagens officiella datakällor.
- Innehålla sökbara profiler för aktuella riksdagsledamöter.
- Visa verifierbara uppdrag och individuell röstningshistorik.
- Länka relevanta datapunkter till primärkällor.
- Kunna uppdatera databasen utan dubbletter.
- Hantera personer med identiska namn utan felaktig sammanslagning.
- Skilja mellan nuvarande och historiska relationer.
- Visa saknade data som okända.
- Hantera tillfälligt otillgängliga API:er.
- Fungera på både dator och mobil.
- Ha automatiserade tester för centrala funktioner.
- Innehålla tydliga installations- och driftinstruktioner.

Samtliga diagram, filter, sökfunktioner, länkar och navigeringselement ska ha verklig funktionalitet.

---

## 16. Instruktioner till utvecklingsmodellen

Arbeta som en senior fullstackutvecklare, systemarkitekt, data engineer, UX-designer och specialist på datakvalitet.

Innan implementationen påbörjas:

1. Inventera och verifiera datakällorna.
2. Upprätta en detaljerad teknisk plan.
3. Identifiera kostnader, åtkomstbegränsningar och juridiska beroenden.
4. Definiera databasschemat.
5. Definiera API-kontrakt.
6. Definiera informationsarkitekturen.
7. Prioritera en fungerande MVP med verklig data.

Bygg sedan projektet stegvis.

Använd inte påhittad information om verkliga politiker för att fylla ut gränssnittet. Eventuell demonstrationsdata ska vara tydligt markerad och endast avse fiktiva personer och organisationer.

Implementera inte integrationer genom att gissa API-endpoints, svarsscheman eller autentiseringsmetoder.

Om en datakälla inte kan nås, skapa ett väldefinierat integrationsgränssnitt och dokumentera vad som krävs för att färdigställa integrationen.

Verifiera funktionaliteten med verkliga API-svar, automatiserade tester och visuell granskning.

Leverera välstrukturerad källkod, databasdefinitioner, migrationer, tester, dokumentation och instruktioner för lokal körning och produktionsdrift.

Prioritera korrekthet, tillförlitlighet, källspårbarhet och långsiktig kvalitet framför antalet implementerade funktioner.

Slutprodukten ska upplevas som en innovativ, seriös och professionell nationell plattform för politisk och ekonomisk transparens.
