# Kontaktskjema og e-post

Skjemaet på `/kontakt` sender en ekte e-post. Ingenting later som det virker.

## Flyten

```
Skjema (web)
  → trpc.contact.submit
    → spamfeller (honeypot, fylltid, rate limit)
    → lyttere (parallelt)
       1. team-notification   (kritisk)  → e-post til CONTACT_TO_EMAIL
       2. sender-confirmation (ukritisk) → kvittering til avsender
    → svar til nettleseren
```

Alt ligger i `packages/api/src/contact/`:

| Fil | Ansvar |
|---|---|
| `listeners.ts` | Lytterne som kjører ved innsending |
| `dispatch.ts` | Kjører lytterne og avgjør hva brukeren får se |
| `rate-limit.ts` | Enkel begrensning per IP |
| `types.ts` | Typer for innsending og lyttere |

Maler og selve utsendingen ligger i `packages/resend/`.

## Hva brukeren får se

| Situasjon | Resultat |
|---|---|
| Alt gikk bra | «Takk – vi har fått meldingen» + «Du får en bekreftelse på e-post.» |
| Meldingen kom fram, men kvitteringen feilet | «Takk – vi har fått meldingen», men «Bekreftelsen på e-post fikk vi ikke sendt, men meldingen er mottatt.» |
| Teamvarselet feilet | Feilboks: «Meldingen ble ikke sendt» + direkte e-postadresse som fallback. Feltene blir stående, så brukeren kan prøve igjen. |
| `RESEND_API_KEY` mangler | Feilboks med samme fallback – aldri falsk suksess. |
| For mange forsøk | «Du har sendt flere meldinger på kort tid …» |

## Sette opp Resend

1. Lag konto på <https://resend.com> og legg til domenet `visdeg.no`.
2. Legg inn DNS-postene Resend gir deg (SPF/DKIM), og vent til domenet er
   **Verified**.
3. Lag en API-nøkkel med tilgang til å sende e-post.
4. Sett i `apps/server/.env` (og hos den som drifter produksjon):

```bash
RESEND_API_KEY=re_...
CONTACT_TO_EMAIL=post@visdeg.no
CONTACT_FROM_EMAIL="VisDEG <post@visdeg.no>"
```

`CONTACT_FROM_EMAIL` **må** bruke domenet som er verifisert. Bruker dere
`onboarding@resend.dev`, virker det bare til egen konto og er ment for testing.

`CONTACT_TO_EMAIL` kan være kommaseparert for flere mottakere. Første adresse
brukes også som svar-adresse i kvitteringen til avsenderen.

Deploy på nytt etterpå – variablene leses ved oppstart.

## Maler

`packages/resend/src/emails/`:

- `contact-notification.tsx` – intern varsling med svar-knapp
- `contact-confirmation.tsx` – kvittering til avsender

Begge har en ren tekstversjon (`contactNotificationText`,
`contactConfirmationText`) fordi det gir bedre levering og lesbarhet.

Forhåndsvis i nettleseren:

```bash
cd packages/resend && bun run dev:email
```

Farger og typografi kommer fra `packages/resend/src/components/layout.tsx`
(plomme overskrifter, turkis aksent). E-postklienter laster ikke webfonter, så
Manrope/Nunito Sans brukes med systemfont-fallback.

## Legge til en lytter

Åpne `packages/api/src/contact/listeners.ts` og legg til et element:

```ts
{
  name: "lagre-i-d1",
  critical: false,
  async run(submission) {
    await db.insert(contactMessage).values({ ... });
  },
}
```

- `critical: true` → feiler dette, får brukeren «meldingen ble ikke sendt».
- `critical: false` → feiler dette, får brukeren en kvittering med et lite
  forbehold, men meldingen regnes som mottatt.

Bruk `critical: false` for alt som er «kjekt å ha» (CRM, Slack, lagring,
nyhetsbrev). Bare det som faktisk er mottaket bør være kritisk.

## Spam

Tre lag, ingen eksterne tjenester:

1. **Honeypot** – skjult felt (`company-website`) som mennesker ikke fyller ut.
2. **Fylltid** – innsending under 2 sekunder etter at skjemaet ble vist avvises.
3. **Rate limit** – 3 meldinger per IP per 10 minutter.

Honeypot og fylltid svarer med en stille «ok», så bots ikke lærer. Rate limit
svarer med en tydelig feil.

**Begrensning:** rate limit-telleren ligger i Worker-instansens minne. Ved flere
samtidige instanser kan noen slipped gjennom. Skal det håndheves strengt, flytt
telleren til D1 eller KV. Cloudflare Turnstile er alternativet hvis spam blir et
reelt problem.

## Sjekker

```bash
cd packages/api && bun run check:contact
cd packages/resend && bun run check:emails
```

`check:contact` dekker kritisk/ukritisk feil og rate limit.
`check:emails` rendrer begge malene og sjekker innhold, farger og tekstversjon.
