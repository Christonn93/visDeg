# Sikkerhet på server og API

Alt under er implementert og verifisert. Hver del ligger i sin egen fil under
`apps/server/src/http/`, slik at hver middleware har ett ansvar.

## Rekkefølge betyr noe

Hono bruker bare middleware på ruter som registreres **etter** den. Derfor står
alle `app.use` før rutene i `apps/server/src/index.ts`. Dette var årsaken til en
ekte feil: `/api/media` manglet CORS fordi den ble registrert før `cors()`.

## Middleware

| Fil | Ansvar |
|---|---|
| `request-id.ts` | Gir hver forespørsel en id, returnert som `x-request-id` |
| `logger.ts` | Strukturert JSON-logg uten query-strenger, cookies eller tokens |
| `security-headers.ts` | CSP, HSTS, `nosniff`, `frame-options`, `referrer-policy`, `permissions-policy`, `no-store` |
| `csrf.ts` | Avviser endrende forespørsler fra ukjent `Origin` |
| `rate-limit.ts` | Cloudflare rate-limit-binding per IP |
| `body.ts` | Maks body-størrelse og krav om `application/json` på tRPC |
| `errors.ts` | `onError` + `notFound` som aldri lekker stack traces |

### Sikkerhetsheadere

```
content-security-policy: default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
x-content-type-options: nosniff
x-frame-options: DENY
referrer-policy: no-referrer
cross-origin-opener-policy: same-origin
permissions-policy: camera=(), microphone=(), geolocation=(), payment=()
strict-transport-security: max-age=31536000; includeSubDomains   (bare over https)
cache-control: no-store  (på /api/auth og /trpc)
```

API-et returnerer aldri HTML, så `default-src 'none'` er trygt der.

### CSRF

Cookien er `sameSite: none` fordi web og API ligger på ulike domener, og da
holder ikke SameSite som vern. Regelen er derfor:

- `GET`/`HEAD`/`OPTIONS` slipper alltid gjennom
- endrende forespørsel **med** `Origin` må matche `CORS_ORIGIN`
- forespørsel **uten** `Origin` (curl, SSR, server-til-server) slipper gjennom

I tillegg krever `/trpc` `application/json`. En ondsinnet side kan ikke sende
det uten en CORS-forhåndssjekk, som vi avviser.

### Rate limiting

Cloudflares egen binding – tellerne håndheves av plattformen, deles mellom
isolates i samme colo og krever ingen database:

| Binding | Grense | Brukes på |
|---|---|---|
| `RATE_LIMIT_AUTH` | 60/min | `/api/auth/*` |
| `RATE_LIMIT_WRITE` | 20/min | kontakt, kundehistorie, admin-skriving |
| `RATE_LIMIT_UPLOAD` | 20/min | bildeopplasting |
| `RATE_LIMIT_READ` | 300/min | resten av tRPC |

I tillegg har Better Auth egne grenser per rute: innlogging 10/min,
registrering 5/5 min, passordnullstilling 5/5 min.

**Forbehold:** tellingen er per colo, ikke global. For et norsk nettsted er det
tilstrekkelig og anbefalt av Cloudflare. Grovere vern (land, bot-score,
hastighet) bør settes som WAF-regler i Cloudflare-dashbordet.

### Logger

Én JSON-linje per forespørsel:

```json
{"level":"warn","msg":"rate_limited","name":"auth","requestId":"…","path":"/api/auth/get-session","ip":"…"}
{"level":"warn","msg":"request","requestId":"…","method":"POST","path":"/trpc/contact.submit","status":403,"ms":1,"ip":"127.0.0.1"}
```

IP logges bare ved 4xx/5xx. Body, cookies, `Authorization` og query-strenger
logges aldri.

## Opplasting av bilder

| Vern | Hvordan |
|---|---|
| Tilgang | Innlogget bruker i `ADMIN_EMAILS` |
| Størrelse | 5 MB, sjekket både på `content-length` og faktisk fil |
| Filtype | Leser filsignatur (magic bytes), ikke klientens `Content-Type` |
| SVG | Avvist – SVG kan inneholde skript og serveres fra vårt domene |
| Filnavn | UUID vi lager selv, aldri navn fra klienten |
| Nedlasting | Nøkkelen må matche `2026/12/<uuid>.<ext>`, ellers 404 |

## Feilhåndtering

`onError` logger hele feilen med `requestId`, men svarer klienten med en generisk
melding. Stack traces, SQL og leverandørfeil blir på serveren.

## Miljøvariabler

Ingen hemmeligheter i koden. Alt går gjennom `apps/server/.env`, og **må** stå i
`pick`-lista i `packages/infra/.env.schema` for å nå workeren.

## Sjekker

```bash
cd apps/server && bun run check:security   # 22 sjekker
```

Dekker CSRF-beslutninger, filsignaturer, medianøkler og rate-limit-nøkler.

## Gjenstår

- **Sikkerhetsheadere på nettsiden (web-workeren).** API-et har dem, men
  HTML-svarene fra TanStack Start gjør det ikke. Det krever en verifisert
  `requestMiddleware` i `src/start.ts`; jeg lot det være fordi en feil der
  bryter hele SSR-renderingen. CSP for nettsiden må dessuten teste nøye mot
  hydrering, som bruker inline-skript.
- **WAF-regler i Cloudflare** (bot-score, land, hastighet) – utenfor koden.
- **Hemmeligheter i repo:** `SEED_TOKEN` skal fjernes når innholdet er på plass.
- **Polar** står fortsatt på sandbox med `your-product-id`.
