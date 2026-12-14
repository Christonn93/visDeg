# CMS: aktuelt, kundehistorier og sosiale medier

Egen CMS i den eksisterende serveren – ingen ekstra abonnement. Auth, D1, R2 og
React var allerede på plass.

## Innholdstyper

| Type | Tabell | Hvor det vises | Admin |
|---|---|---|---|
| Innlegg | `post` | `/aktuelt`, `/aktuelt/<slug>`, forsiden | `/admin/aktuelt` |
| Kundehistorier | `story` | Forsiden, «Bedre med en makker» | `/admin/fortellinger` |
| Sosiale medier | `social_post` | `/aktuelt`, seksjonen «Fra Instagram og Facebook» | `/admin/sosialt` |
| Arrangementer | `event` | `/events` og forsiden | `/admin/arrangementer` |

## Rikteksteditor

Redaktørene skriver i en **rikteksteditor** (Tiptap), ikke i markdown. De ser
overskrifter, fet, kursiv, lister, sitat og lenker slik det blir på nettsiden,
og bruker verktøylinjen eller vanlige hurtigtaster (Ctrl+B, Ctrl+I, Ctrl+Z).

Verktøylinjen har: fet, kursiv, gjennomstreket, kode, overskrift, underoverskrift,
punktliste, nummerert liste, sitat, lenke, bilde, angre og gjør om. Bilder
lastes opp til R2 direkte fra editoren.

**Lagringsformatet er fortsatt markdown.** Det er et bevisst valg:

- Nettsiden rendrer markdown trygt, uten `dangerouslySetInnerHTML`. Ingenting
  redaktøren limer inn kan bli kjørende skript.
- Databasen er lesbar for mennesker, og innholdet kan flyttes til et annet
  system senere.
- Konverteringen ligger i `apps/web/src/lib/tiptap-markdown.ts` og er testet
  uten nettleser: `bun run check:editor`.

Prisen for det valget: formateringen markdown ikke har – understreking,
tekstfarge, tekstjustering og tabeller – er ikke tilgjengelig. Understreking er
derfor slått av i editoren, så ingen kan lage formatering som forsvinner ved
lagring. For en blogg er det en rimelig avveining. Trenger dere tabeller eller farger senere, må
lagringsformatet endres til HTML, og da må HTML-en saniteres på serveren før
den lagres.

## Skrive innlegg

1. `/admin/aktuelt` → **Nytt innlegg**.
2. Tittel, ingress og innhold i rikteksteditoren. Det du ser er det som
   publiseres.
3. Forsidebilde lastes opp eller limes inn som URL. Alt-tekst er eget felt og
   brukes i kortet, artikkelen og i deling.
4. Velg **Publisert** når teksten er klar. Tom publiseringsdato betyr «nå».
5. Slug lages automatisk fra tittelen og er unik. Du kan overstyre den, men
   endring av en publisert slug bryter gamle lenker – legg i så fall inn en
   omdirigering i `data/redirects.ts`.

SEO-tittel og SEO-beskrivelse er valgfrie. Er de tomme, brukes tittel og
ingress.

### Hvorfor ikke HTML fra editoren

Tiptap kan lagre HTML. Vi gjør det ikke, fordi HTML fra en editor må saniteres
på serveren før den kan vises – og en hjemmesnekret saniterer er en
sikkerhetsrisiko. Markdown gir samme redaktøropplevelse uten den risikoen.

## Bilder

Opplasting går til **R2** (`media`-bøtta, EU-jurisdiksjon) gjennom
server-workeren:

- `POST /api/media` – krever innlogget bruker i `ADMIN_EMAILS`, maks 5 MB,
  bare bildetyper
- `GET /api/media/<nøkkel>` – serverer bildet med `immutable`-cache

Filene er ikke offentlig listbare, og ingenting slettes automatisk. Rydd gamle
bilder i Cloudflare-dashbordet ved behov.

Bilder lagres med absolutt URL til server-domenet (`https://visdeg-server-…`).
Det betyr at de fungerer uavhengig av nettstedets domene, men de ligger ikke på
`visdeg.no`. Når `api.visdeg.no` er satt opp, bruker nye opplastinger det
domenet – gamle URL-er fortsetter å virke.

## Sosiale medier

**Fase 1 (nå): manuelt.** Lim inn lenken til innlegget, legg ved bildetekst og
et bilde. Da vises det som et kort som lenker ut. Det gir null tredjepartsforespørsler, null cookies og ingen avhengighet til Metas API.

**Fase 2 (når dere får tilgang):** fyll samme tabell fra en cron-jobb:

1. Instagram Business-konto kobles til Facebook-siden.
2. Meta-app med `instagram_basic`, `pages_read_engagement` og
   `pages_show_list`. Krever app-review og business-verifisering.
3. Langtids token (ca. 60 dager) som fornyes av jobben og lagres som
   hemmelighet.
4. `Cloudflare.Cron` i `packages/infra/alchemy.run.ts` kaller
   `GET /api/social/sync` daglig.
5. Nye rader skrives med `source = "instagram" | "facebook"` og `externalId`,
   og `status = "draft"` slik at en redaktør godkjenner dem før publisering.

Feltet `source` og `externalId` er allerede på plass, så fase 2 krever ingen
migrering.

Vi unngår bevisst betalte embed-tjenester, og vi laster ikke Metas
embed-skript: det setter cookies og krever samtykke (se
`docs/cookies-og-samtykke.md`). Kortet med lenke gir samme nytte uten det.

## Arrangementer

Kalenderen har én kilde om gangen, styrt av `EVENTS_SOURCE`
(`local` | `google` | `merged`). Artikler og historier ligger alltid i egen
database. Se `docs/kalender.md`.

## Startinnhold

Forsiden har et sett med fallback-kort og -sitater som vises **bare** til det
første innlegget eller den første historien er publisert:

- `components/sections/aktuelt.section.tsx` → `FALLBACK_HIGHLIGHTS`
- `components/sections/testimonials.section.tsx` → `FALLBACK_STORIES`

Sitatene er hentet fra den eksisterende visdeg.no-siden. Så snart noe er
publisert i CMS-et, brukes databasen i stedet. Når redaktøren har lagt inn
historiene, kan fallback-listene slettes.

## Sjekker

```bash
cd apps/web && bun run check:consent
cd packages/api && bun run check:calendar
cd apps/server && bun run check:origins
```

Etter deploy:

```bash
curl -s https://visdeg.no/sitemap | grep aktuelt
curl -s "https://<server>/trpc/content.posts?input=%7B%7D"
```

## Kundehistorier fra kunder

Kunder kan sende inn sin egen historie på **`/del-din-historie`**.

1. Kunden fyller ut navn, bedrift, historie, e-post (valgfritt) og krysser av
   for at sitatet kan publiseres med navn og bedrift.
2. Innsendingen lagres som `draft` med `source = "customer"` og
   `submittedEmail`. **Ingenting publiseres automatisk.**
3. Redaktørene får e-postvarsel (krever `RESEND_API_KEY`). Historien ligger
   uansett i admin selv om varselet skulle feile.
4. `/admin/fortellinger` viser en blokk **«Til godkjenning»** med
   *Godkjenn og publiser* eller *Avvis*.

Samme vern som kontaktskjemaet: honeypot, minst 3 sekunder utfyllingstid og
3 innsendinger per IP per 10 minutter.

## Fylle en tom database

Etter første deploy er databasen tom, og da ser siden tom ut. `/admin` viser
en boks **«Siden mangler innhold»** når `post`, `story` eller `event` er tomme.
Knappen legger inn eksempelinnhold (3 innlegg, 3 historier, 4 arrangementer).

- Kjører bare mot tomme tabeller – eksisterende rader røres aldri.
- Trygg å klikke flere ganger.
- Alt kan redigeres eller slettes etterpå i admin.

### Fylle produksjonsdatabasen uten innlogging

Admin-siden krever innlogging, og i produksjon er innloggingskapselen
tredjeparts (web og API ligger på ulike domener). Derfor finnes det også et
token-beskyttet endepunkt:

```bash
curl -X POST https://<server-worker>/api/admin/seed \
  -H "x-seed-token: $SEED_TOKEN"
```

Svarer med hvor mange rader som ble lagt inn. Kjører bare mot tomme tabeller,
så det er trygt å kalle den flere ganger. Fjern `SEED_TOKEN` fra miljøet når
innholdet er på plass – da svarer endepunktet 503.

Det er også en egen sjekk som tester seeding mot den lokale databasen:

```bash
cd packages/api
bun run check:content <sti-til-.alchemy-sqlite-fil>
```

**Den sletter `post` og `story` først**, og nekter å kjøre mot noe utenfor
`.alchemy`, så den kan ikke treffe produksjon ved et uhell.

## Miljøvariabler: pick-lista

Dette er den vanligste feilkilden i prosjektet. `packages/infra/.env.schema`
bestemmer **hvilke** variabler som sendes videre til workerne:

```
# @import(../../apps/server/, pick=[NODE_ENV, CORS_ORIGIN, ..., ADMIN_EMAILS, RESEND_API_KEY, ...])
```

Står ikke variabelen i `pick`, blir den **tom i workeren** – uansett hva som
står i `apps/server/.env`. Det var årsaken til at `/admin` svarte 403 selv om
`ADMIN_EMAILS` var satt: serveren sammenlignet med en tom liste.

Sjekk alltid etter deploy:

```bash
curl -s https://<server-worker>/api/health
```

Den svarer med `admin.configured`, `mail.configured`, `media.configured` og
kalenderkilde – uten å avsløre hemmeligheter.

## Kjente forhold

- **E-post er ikke satt opp i produksjon** (`RESEND_API_KEY` mangler). Da
  lagres innsendinger, men ingen varsler går ut.
- **`ADMIN_EMAILS` inneholder en plassholder** (`admin@email.com`). Bytt til
  ekte adresse før lansering.
- Bilder ligger på server-domenet, ikke `visdeg.no`.
