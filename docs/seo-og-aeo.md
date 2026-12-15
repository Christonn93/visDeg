# SEO, AEO og lansering

Dette er det som er gjort i koden, og det du må gjøre utenfor koden.

## Det som er på plass

| Krav | Hvor |
|---|---|
| `lang="nb"` | `routes/__root.tsx` |
| Unik tittel + metabeskrivelse | `seoHead()` i hver rutes `head()` |
| Canonical | `seoHead()` → `<link rel="canonical">` |
| Open Graph + Twitter card | `seoHead()` |
| Delingsbilde 1200×630 | `public/og/visdeg-og.png` |
| Sitemap fra DB | server `GET /sitemap.xml`, speilet på `visdeg.no/sitemap` |
| robots.txt | `public/robots.txt` |
| 301 fra gamle URL-er | `src/data/redirects.ts` |
| Organization + LocalBusiness | `pageStructuredData()` på alle sider |
| Event | `routes/events_.$slug.tsx` |
| Article | Ikke i bruk – kommer når nyhetssiden bygges |
| BreadcrumbList | `breadcrumbList()` + `<Breadcrumbs>` |
| FAQPage | `SERVICE_FAQ` + `<FaqSection>` på `/tjenester` |
| SSR-innhold | TanStack Start rendrer HTML på serveren (se «Verifisering») |

### Legge til en ny side riktig

```ts
head: () => ({
  ...seoHead({
    title: "Sidetittel – VisDEG",
    description: "Unik beskrivelse på 120–160 tegn.",
    path: "/ny-side",
  }),
  scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.nySide)),
}),
```

`pageStructuredData()` tar alltid med organisasjonsdata, fordi en barnerute som
setter `scripts` erstatter rotens liste.

## Sitemap

Sitemapen genereres i server-workeren (den har databasetilgang) og inneholder
faste sider pluss alle publiserte, kommende arrangementer. Utgåtte
arrangementer faller automatisk ut.

- Rå: `https://<server-worker>/sitemap.xml`
- På eget domene: `https://visdeg.no/sitemap`

Google krever ikke `.xml`-endelse. Bruker dere et annet verktøy som insisterer,
kan `/sitemap` alias-es i Cloudflare.

## Omdirigeringer

Alle gamle WordPress-URL-er fra `wp-sitemap-posts-page-1.xml` er mappet i
`apps/web/src/data/redirects.ts` og svarer 301:

```
/lokalene/                        → /#lokaler
/aktiviteter/                     → /events
/tjenester-og-priser-november-2026/ → /tjenester
/ny-om-oss-2026/                  → /om-oss
/visdeg-metoden/                  → /om-oss#metoden
/metoden                         → /om-oss#metoden
/contact-2/, /melding/, /melding-2/ → /kontakt
/foto/, /grunderfoto/, /prisliste-foto/ → /tjenester#priser
```

URL-er med trailing slash får først en intern normalisering, deretter 301.
Det er én ekstra hopp, men sluttmålet er riktig.

**Etter lansering:** gå gjennom Search Console → Sider → «Ikke funnet (404)»
og legg til nye rader i samme fil. Det er den eneste kilden som er komplett.

## Gjøremål utenfor koden

### 1. Domene og canonical vert

Siden bruker `https://visdeg.no` (uten www) som canonical. Den gamle siden
bruker `www.visdeg.no`, og alle gamle lenker peker dit.

- Koble `visdeg.no` til web-workeren i Cloudflare.
- Lag en regel som sender `www.visdeg.no` → `visdeg.no` med 301.
- Server-workeren bør få `api.visdeg.no` (valgfritt, men ryddig).

### 2. Google Search Console

1. Legg til eiendommen `visdeg.no` som **domene-eiendom** (krever DNS-verifisering).
2. Send inn `https://visdeg.no/sitemap`.
3. Be om indeksering av `/`, `/tjenester`, `/om-oss`, `/aktuelt`, `/events`, `/kontakt`.
4. Sjekk «Sider» etter noen dager: 404-er inn i redirect-tabellen, og
   «Oppdaget – ikke indeksert» tyder på tynn tekst.

### 3. Google Business Profile

Dette er den største enkeltfaktoren for lokal SEO i Sandefjord.

1. Opprett/hent GBP for **VisDEG**, kategori «Markedsføringskonsulent» eller
   «Reklamebyrå».
2. Adresse: **Hinderveien 5B, 3223 Sandefjord**. Telefon: **971 24 59 1**.
   Nettsted: `https://visdeg.no`.
3. Bruk **samme** navn, adresse og telefon som i footer og JSON-LD. NAP-avvik
   svekker lokal rangering.
4. Legg inn åpningstider, tjenester, bilder og legg lenke til
   `/tjenester` som «book»-URL.

### 4. NAP-konsistens

Følgende må stå likt overalt (footer, kontaktside, JSON-LD, GBP, Facebook,
Instagram, Brønnøysund):

```
VisDEG
Hinderveien 5B, 3223 Sandefjord
971 24 59 1
post@visdeg.no
```

Den gamle kontaktsiden oppgir fortsatt Dronningens gate 5-7 og
`post@visdeg.no`; den nye bruker Hinderveien 5B. Oppdater de gamle profilene
når den nye siden er live.

### 5. AEO – å bli sitert av AI-svar

Det finnes ingen egen «AI-markup». Det som virker er det samme som for
vanlig søk, pluss tydelige svar:

- Korte, direkte svar på pris, sted og neste steg (ligger i `data/faq.ts`).
- Tall skrevet ut: «2 900,–», ikke «konkurransedyktig pris».
- `Organization` + `LocalBusiness` med adresse og telefon, slik at modellene
  kan koble navn til sted.
- Innhold som er rendret i HTML, ikke bak JavaScript.

`llms.txt` er **valgfritt**. Google har uttalt at Search ikke bruker det, og det
finnes ingen spesiell AI-markup. Vi hopper over det til noen faktisk ber om det.

### 6. Måling

- Search Console: dekning, søkeord, CTR. Sjekk månedlig.
- Søk på `VisDEG`, `markedsføringsmakker Sandefjord` og `kontorplass Sandefjord`
  i ChatGPT/Perplexity/Gemini hvert kvartal og noter om dere blir nevnt.
- Google Business Profile: se etter «ring» og «veibeskrivelse»-klikk.

## Verifisering i koden

```bash
# Redirects
curl -I https://visdeg.no/lokalene/          # 301 → /#lokaler

# Sitemap
curl -s https://visdeg.no/sitemap | head -20

# Metadata og struktur
curl -s https://visdeg.no/tjenester | grep -o 'rel="canonical"[^>]*'
curl -s https://visdeg.no/tjenester | grep -c 'application/ld+json'

# SSR: innhold skal finnes uten JavaScript
curl -s https://visdeg.no/events | grep -o 'Markedsføringsmandag' | head -1
```
