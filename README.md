# Politikerkollen – frontend

Webbplatsen för Politikerkollen: riksdagens ledamöter, deras uppdrag och hur de har röstat. Hela
projektbeskrivningen finns i [PROJECT_SPEC.md](PROJECT_SPEC.md). Data kommer från backend-repot
`politikerkollen` (Python/FastAPI).

## Kom igång

Kräver Node 22 eller senare och att backend körs på port 8000.

```sh
npm install
cp .env.example .env.local   # behövs bara om API:et har en annan adress
npm run dev                  # http://localhost:3001
```

| Kommando | Gör |
|---|---|
| `npm test` | Enhetstester |
| `npm run typecheck` | Typkontroll |
| `npm run lint` | ESLint |
| `npm run build && npm start` | Produktionsbygge på port 3001 |

## Miljövariabler

- `API_URL` – backendens adress, läses bara på servern. Förval `http://127.0.0.1:8000`.
- `SITE_URL` – publik adress för canonical-länkar och sitemap. **Måste sättas vid bygget i produktion.**

## Uppbyggnad

- `lib/api.ts` – alla anrop till backend och deras typer. Svar cachas i fem minuter.
- `lib/format.ts` – datum och tal. Saknade värden blir "Uppgift saknas", aldrig noll.
- `lib/chamber.ts` – kammarens platser och urvalet till topplistorna.
- `app/globals.css` – färger och layout. Ett `.band` går från kant till kant, övrigt ligger i en kolumn.
- `components/ui.tsx` – delade visningskomponenter. `app/` – sidorna.

Sidorna renderas på servern vid anrop. Filter är vanliga GET-formulär, så adresser kan delas och
sidorna fungerar utan JavaScript.
