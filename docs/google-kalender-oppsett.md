# Google Calendar: hva du må skaffe, og hvordan du kobler det på

Kalenderen på nettsiden fungerer uten Google. Denne guiden er bare for når du
vil at Google Calendar skal være kilden til arrangementene.

Det er **to separate ting** du trenger, og de kommer fra to forskjellige steder:

| Hva | Hvem skaffer det | Hvorfor |
|---|---|---|
| Tilgang til selve kalenderen | Kunden | Du må kunne lese arrangementene |
| API-nøkkel | Du | Nøkkelen er knyttet til ditt eget Google Cloud-prosjekt, ikke kundens |

Kunden trenger altså **ikke** gi deg noe Google Cloud-tilgang. Du trenger bare at
de gjør kalenderen lesbar.

---

## Del 1 — Be kunden om dette

Send dem denne listen (den er skrevet så den kan videresendes):

1. **Kalenderens ID.** Google Calendar → tannhjulet ved kalenderen →
   **Innstillinger og deling** → **Integrer kalender** → kopier **Kalender-ID**.
   Den ser ut som `abc123@group.calendar.google.com`.
   (Er det en vanlig personlig kalender, står det e-postadressen deres i stedet.)
2. **Gjør kalenderen lesbar for alle.** Samme side →
   **Tilgangstillatelser for hendelser** → huk av
   **Gjør tilgjengelig for alle** → velg **Se alle hendelsesdetaljer**.
3. **Fortell hvilken tidssone** kalenderen er satt opp med (skal være
   `Europe/Oslo`).

> **Viktig:** velger de «Se bare ledig/opptatt», får vi ikke titler, steder eller
> beskrivelser — bare blokker. Det må være «Se alle hendelsesdetaljer».

Dette er alt kunden må gjøre. De beholder eierskapet og kan når som helst
trekke tilbake delingen.

---

## Del 2 — Lag API-nøkkelen (10 minutter, gjøres én gang)

1. Gå til <https://console.cloud.google.com/> og logg inn med din egen konto.
2. **Velg eller lag et prosjekt** øverst. Navn er valgfritt, f.eks. `visdeg`.
3. **Aktiver API-et:** meny → **API-er og tjenester** → **Bibliotek** → søk
   `Google Calendar API` → **Aktiver**.
4. **Lag nøkkelen:** **API-er og tjenester** → **Påloggingsdata** →
   **Opprett påloggingsdata** → **API-nøkkel**.
5. **Begrens nøkkelen** (dette er ikke valgfritt — en åpen nøkkel er en
   sikkerhetsrisiko):
   - Klikk på den nye nøkkelen → **API-begrensninger** → **Begrens nøkkel** →
     huk av **Google Calendar API** → **Lagre**.
   - **Programbegrensninger**: la stå på **Ingen**. Vi kaller Google fra
     serveren, ikke fra nettleseren, så nettstedsbegrensning ville sperret oss,
     og Cloudflare Workers har ingen fast utadgående IP-adresse å begrense på.
6. Kopier nøkkelen (ser ut som `AIza...`). Den vises bare i dialogen — mister du
   den, lager du bare en ny.

> Nøkkelen havner **bare** i serverens miljøvariabler. Den sendes aldri til
> nettleseren, og den ligger ikke i git.

---

## Del 3 — Test nøkkelen før du rører koden

Bytt ut de to plassholderne og kjør:

```bash
curl -s "https://www.googleapis.com/calendar/v3/calendars/CALENDAR_ID/events?key=API_KEY&maxResults=3&singleEvents=true&orderBy=startTime&timeMin=2027-01-01T00:00:00Z"
```

- **Du får JSON med `items`** → alt er riktig.
- **`403 ... API key not valid`** → feil nøkkel, eller Calendar API er ikke
  aktivert i det prosjektet nøkkelen tilhører.
- **`404 Not Found`** → feil kalender-ID (husk `@group.calendar.google.com`).
- **`items` er tom** → kalenderen er ikke gjort offentlig, eller den er tom.
- **Hendelser mangler titler** → delingen står på «ledig/opptatt».

---

## Del 4 — Skru det på

Legg dette i `apps/server/.env` (og i produksjon hos den som drifter):

```bash
# local = bare databasen, google = bare Google, merged = begge
EVENTS_SOURCE=merged

GOOGLE_CALENDAR_ID=abc123@group.calendar.google.com
GOOGLE_CALENDAR_API_KEY=AIza...

# Brukes i lenker i kalenderfilene
PUBLIC_SITE_URL=https://visdeg.no
```

Deretter deploy på nytt (`bun run deploy` i `packages/infra`). Variablene leses
ved oppstart, så det holder ikke å endre `.env` uten ny deploy.

Sjekk at det virker:

```bash
curl -s "https://<server-worker-url>/events.ics" | head -20
curl -s "https://<server-worker-url>/trpc/event.list?input=%7B%7D" | head -c 500
```

Du skal se Google-hendelsene. Feiler Google-kallet, logger serveren
`Kunne ikke hente Google Calendar` og faller tilbake til databasen — nettsiden
går ikke ned.

### `EVENTS_SOURCE` — hva du bør velge

| Verdi | Betyr | Passer når |
|---|---|---|
| `local` | Bare databasen | Kunden redigerer i `/admin/arrangementer` |
| `merged` | Begge, duplikater fjernet | **Anbefalt i overgangen.** Kunden kan begynne i Google, og dere beholder admin-siden |
| `google` | Bare Google | Kunden vil at Google er eneste kilde |

`merged` fjerner duplikater på `externalId`, så en hendelse som finnes i begge
steder vises én gang.

---

## Del 5 — Få med kategori, pris og påmelding fra Google

Google-hendelser blir «Annet / fysisk / ingen pris» hvis vi ikke får mer
informasjon. To måter å styre det på:

**A. Egendefinerte felt (anbefalt).** I Google Calendar kan du legge til
private utvidede egenskaper via API-et, men ikke i web-UI-et. Enkleste vei er å
bruke beskrivelsen.

**B. Skriv det i beskrivelsen.** Vi leser en linje som starter med
`Påmelding:` for å finne påmeldingslenken:

```
Velkommen til markedsføringsmandag.

Påmelding: https://start.visdeg.no/mandag
```

Kategori, format og pris settes via `extendedProperties` hvis dere senere lager
det via API. Se `docs/kalender.md` for feltnavnene.

---

## Hvis dere senere vil skrive tilbake til Google

Dagens oppsett er **lesing**. Vil dere opprette eller endre hendelser i Google
fra admin-siden, trenger dere i tillegg:

1. Kunden deler kalenderen med en tjenestekonto du lager, med rollen
   **Gjør endringer i hendelser**.
2. Du lager en nøkkelfil (JSON) for tjenestekonten og legger den i serverens
   hemmeligheter.
3. `GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_PRIVATE_KEY` tas i bruk i
   `packages/api/src/calendar/google.ts`.

Feltet `externalId` på hver hendelse er allerede der, så koblingen mot riktig
Google-hendelse er forberedt.
