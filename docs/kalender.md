# Kalender og arrangementer

Alt om arrangementer ligger i `event`-tabellen og eksponeres gjennom
`appRouter.event` (offentlig) og `appRouter.adminEvent` (krever admin).

## Slik fungerer det

| Del | Sted |
|---|---|
| Datamodell | `packages/db/src/schema/event.ts` |
| Migrasjon | `packages/db/src/migrations/` |
| Kategorier, formater, statuser | `packages/api/src/calendar/constants.ts` |
| Lesing og kildemiksing | `packages/api/src/calendar/source.ts` |
| Google Calendar-klient | `packages/api/src/calendar/google.ts` |
| ICS-eksport | `packages/api/src/calendar/ics.ts` |
| CRUD for admin | `packages/api/src/routers/event.ts` |
| Admin-UI | `/admin/arrangementer` |
| Offentlig kalender | `/events` |

Én rad = én forekomst. Gjentakende arrangementer opprettes som en serie
(`seriesId`) med konkrete datoer, slik at enkeltdatoer kan endres eller avlyses
uten en RRULE-motor, og hver forekomst kan eksporteres til Google Calendar.

Utgåtte arrangementer forsvinner automatisk fordi den offentlige spørringen
krever `status = published` og `endAt >= nå`.

## Tilgang for redaktøren

1. Opprett en bruker på `/login` med e-postadressen til den som skal redigere.
2. Legg adressen i `ADMIN_EMAILS` (kommaseparert) i serverens `.env`.
3. Redaktøren går til `/admin/arrangementer`.

Sjekken ligger i `adminProcedure` i `packages/api/src/index.ts`, så den kan
byttes til rollebasert tilgang senere uten å endre ruter eller UI.

## Skru på Google Calendar

Ingenting aktiveres før både kalender-ID og API-nøkkel finnes. Kalenderen
fungerer med lokal database alene frem til da.

1. Del Google-kalenderen offentlig: **Innstillinger → Tilgangstillatelser →
   Se alle hendelsesdetaljer**.
2. Lag en API-nøkkel i Google Cloud Console og aktiver **Google Calendar API**.
3. Sett i `apps/server/.env`:

```
EVENTS_SOURCE=merged
GOOGLE_CALENDAR_ID=din-kalender@group.calendar.google.com
GOOGLE_CALENDAR_API_KEY=...
PUBLIC_SITE_URL=https://visdeg.no
```

`EVENTS_SOURCE` kan være:

- `local` – bare databasen (standard)
- `google` – bare Google Calendar
- `merged` – begge, duplikater fjernes på `externalId`

Mangler legitimasjon, faller tjenesten tilbake til `local` og logger en advarsel
i stedet for å ta ned kalenderen.

### Felter Google-kalenderen kan styre

Kategori og format leses fra `extendedProperties` (private eller shared):

| Felt | Eksempel |
|---|---|
| `category` | `markedsforingsmandag` |
| `format` | `digitalt` |
| `price` | `Fra 390,-` |
| `priceNote` | `Per samling` |
| `registrationUrl` | `https://start.visdeg.no/...` |
| `address` | `Hinderveien 5B, Sandefjord` |

Uten `extendedProperties.registrationUrl` letes beskrivelsen etter en linje som
starter med `Påmelding:` eller `Registrering:` og en URL.

Ukjente verdier faller tilbake til `annet` og `fysisk`.

## Kalenderfiler ut

- `GET /events.ics` – abonnementsfeed med alle kommende arrangementer
- `GET /events/:slug/calendar.ics` – ett arrangement
- «Google»-knappen på hvert kort bruker Googles mal-URL og trenger ingen tilgang

## Sjekker

```bash
cd packages/api && bun run check:calendar
```

Dekker gjentakelse, slug, filtrering, ICS-escaping, Google-lenker og
Google-mapping.

## Koble til Google Calendar

Se `docs/google-kalender-oppsett.md` for hva kunden må gjøre, hvordan du lager
API-nøkkelen og hvordan du skrur det på.
