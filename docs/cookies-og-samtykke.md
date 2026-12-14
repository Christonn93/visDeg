# Cookies, lagring og samtykke

## Hva som faktisk lagres i dag

Kartlagt i koden 11. desember 2026. Ingenting utenom dette settes.

| Navn | Type | Leverandør | Formål | Varighet | Kategori |
|---|---|---|---|---|---|
| `__cf_bm` | Cookie | Cloudflare | Bot-håndtering | 30 min | Nødvendig |
| `__Secure-better-auth.session_token` | Cookie | VisDEG | Innloggingsøkt for redaktører | 7 døgn | Nødvendig |
| `Betaling (polar.sh)` | Cookie | Polar | Gjennomfører kjøp og kundeportal. Sett på polar.sh, ikke på visdeg.no | Styres av Polar | Nødvendig |
| `visdeg-consent` | localStorage | VisDEG | Dine samtykkevalg | Til sletting | Nødvendig |

**Ikke i bruk:** Google Analytics, Meta-piksel, TikTok/LinkedIn-piksler, YouTube-,
Vimeo-, Google Maps- eller sosiale medier-innbygginger, `sessionStorage`,
tema-lagring, A/B-verktøy, chat-widgets.

`__Secure-`-prefikset settes automatisk av Better Auth når `baseURL` er https.
På http (lokal utvikling) heter kapselen `better-auth.session_token`.

`session_data` og `account_data` settes **bare** hvis `session.cookieCache`
aktiveres. Det er ikke gjort, så de finnes ikke.

## Vurdering etter ekomloven § 3-15

Regelen gjelder lagring i eller lesing fra brukerens utstyr. Unntaket er det som
er strengt nødvendig for å levere tjenesten brukeren selv har bedt om.

| Behandling | Krever samtykke? | Hvorfor |
|---|---|---|
| `__cf_bm` | Nei | Sikkerhet. Strengt nødvendig for å beskytte tjenesten |
| Innloggingskapsel | Nei | Strengt nødvendig for den som logger inn |
| `visdeg-consent` | Nei | Lagrer selve samtykket – kan ikke fungere uten |
| Polar-betaling | Nei | Strengt nødvendig for å gjennomføre kjøpet brukeren har bedt om |
| Cookieless statistikk | Nei | Lagrer ingenting på enheten |
| Markedsføringspiksler | **Ja** | Ikke nødvendig for tjenesten |
| YouTube/Maps/Instagram-innbygginger | **Ja** | Tredjeparten setter egne kapsler |

Konsekvens: **med dagens oppsett trengs ikke banner.** Å vise et banner uten
noe å samtykke til er dårlig praksis, og det gjør det uklart hva et nei betyr.

Banneret finnes likevel ferdig (`components/consent/consent-banner.tsx`), men
vises bare når `TRACKING_REQUIRES_CONSENT` i `lib/tracking.ts` er `true`, altså
når det faktisk er lagt inn noe samtykkepliktig.

## Statistikk

`apps/web/src/lib/tracking.ts` støtter tre cookieless leverandører:

- `cloudflare` (Cloudflare Web Analytics – naturlig siden dere alt ligger der)
- `plausible`
- `umami`

Settes med miljøvariabler, ingen kodeendring:

```bash
VITE_ANALYTICS_PROVIDER=cloudflare
VITE_ANALYTICS_TOKEN=<token fra Cloudflare>
VITE_ANALYTICS_DOMAIN=visdeg.no
```

`none` er standard og betyr at ingenting lastes.

**Forbehold:** cookieless analyse er unntatt fordi det ikke lagrer noe på
enheten. Bruker dere en leverandør som setter cookies eller bruker
fingeravtrykk, må den flyttes bak samtykke.

## Samtykkeløsningen

`apps/web/src/lib/consent.ts`:

- `CONSENT_VERSION` – økes når kategoriene eller leverandørene endres vesentlig.
  Gammel versjon ignoreres, og brukeren må samtykke på nytt.
- `saveConsent()` lagrer `{ version, updatedAt, choices }` i `localStorage`.
- Alt er `false` som standard (`DENY_ALL`).
- `withdrawConsent()` sletter valget like enkelt som det ble gitt.
- `useConsent()` gir reaktiv tilgang i komponenter.

UI:

| Flate | Fil |
|---|---|
| Innstillinger med avkrysning | `components/consent/consent-settings.tsx` |
| Banner (vises bare ved behov) | `components/consent/consent-banner.tsx` |
| Plassholder for innbygging | `components/consent/consent-embed.tsx` |
| Cookie-tabell | `components/cookie-table.tsx` |
| Siden `/cookies` | `components/pages/cookies.page.tsx` |

«Endre samtykke» ligger i footeren og går til `/cookies#innstillinger`.

## Tredjepartsinnhold

Alt innbygd innhold skal pakkes i `<ConsentEmbed>`:

```tsx
<ConsentEmbed
  provider="YouTube"
  title="Slik jobber vi med innhold"
  href="https://www.youtube.com/watch?v=..."
  src="https://www.youtube-nocookie.com/embed/..."
  allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
/>
```

Før samtykke vises et statisk kort med tittel, forklaring og lenke ut. Ingen
forespørsel sendes til tredjeparten. Etter samtykke lastes iframen, og valget
lagres for alle framtidige innbygginger.

Bruk helst `youtube-nocookie.com`.

## Legge til en ny tjeneste

1. Er den strengt nødvendig? Hvis nei → den må bak samtykke.
2. Legg raden i `data/cookies.ts` (navn, leverandør, formål, varighet, kategori).
3. Øk `CONSENT_VERSION` i `lib/consent.ts` hvis noe nytt samtykkes.
4. Last ingenting før samtykke: bruk `hasConsent("marketing")` e.l. i
   `useEffect`, aldri i `<head>` eller på modulnivå.
5. Sett `TRACKING_REQUIRES_CONSENT = true` i `lib/tracking.ts` – da vises
   banneret automatisk.
6. Oppdater `docs/cookies-og-samtykke.md` og personvernerklæringen.

## Google Consent Mode v2

Ikke tatt i bruk, og skal ikke tas i bruk før Google Analytics 4 eller Google
Ads faktisk brukes. Consent Mode er et signal til Googles verktøy – det er ikke
en samtykkeløsning i seg selv og erstatter ikke banneret.

## Kjente forhold

- **Innloggingskapselen er tredjeparts.** Web-workeren og server-workeren ligger
  på ulike domener, og kapselen settes med `sameSite: "none"`. Safari og Firefox
  blokkerer tredjepartskapsler i stadig større grad, så redaktørinnlogging kan
  slutte å virke der. Løsningen er å proxy `/api/*` gjennom web-domenet, slik at
  kapselen blir førsteparts. Det er ikke gjort ennå.
- **Personvernerklæringen må kvalitetssikres juridisk.** Jeg har lagt inn
  Resend som databehandler og en seksjon om cookies, men teksten er ikke
  godkjent av noen med ansvar for personvern.
- **Betaling er isolert på /betaling.** `/admin` sjekker bare innlogging.
  Polar-oppsettet bruker for tiden `environment: "sandbox"` i
  `packages/auth/src/lib/payments.ts` – det må byttes til produksjon før ekte
  betalinger, ellers går kundene til sandbox-kassen med
  `productId: "your-product-id"`.
- **Samtykke lagres bare lokalt.** Det finnes ingen serverlogg over hvem som
  samtykket. Det er greit for et nettsted uten innlogging for besøkende, men
  skal dere dokumentere samtykke sentralt, må det føres i D1.
