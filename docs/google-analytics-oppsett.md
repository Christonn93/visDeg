# Slik aktiverer du Google Analytics på visdeg.no

Denne siden er skrevet slik at den kan sendes direkte til dere som eier
nettstedet. Den beskriver hva som må gjøres i Google, og hva vi trenger tilbake.

**Kort fortalt:** vi trenger én tekststreng som ser slik ut:

```
G-XXXXXXXXXX
```

Det er en *måle-ID* (Measurement ID) for en Google Analytics 4-eiendom. Den
finner dere ved å følge stegene under. Det er alt vi trenger – ingen passord,
ingen tilgang til Google-kontoen deres.

---

## Hva er egentlig Google Analytics?

Google Analytics 4 (GA4) er Googles gratistjeneste for besøksstatistikk. Den
forteller hvor mange som besøker nettstedet, hvilke sider de ser på, hvor de
kommer fra, og hva de gjør – uten å identifisere enkeltpersoner.

For at nettstedet skal kunne sende data til Google, må det kjenne igjen *hvilken*
eiendom dataene hører til. Det er det måle-ID-en brukes til.

---

## Steg 1: Lag eller logg på en Google-konto

1. Gå til <https://analytics.google.com>.
2. Logg på med Google-kontoen bedriften skal eie statistikken med. **Bruk en
   konto dere har kontroll over også om noen slutter** – helst en felles
   driftskonto, ikke en privat Gmail-addresse.
3. Første gang får dere en velkomstskjerm. Trykk **Start measuring**.

> Har dere allerede en Google Analytics-konto (for eksempel fra den gamle
> nettsiden), kan den gjenbrukes. Da hopper dere til steg 2 og lager en ny
> *eiendom* inni den.

---

## Steg 2: Opprett eiendommen (property)

1. Trykk tannhjulet **Admin** nederst til venstre.
2. I kolonnen **Account** velger dere kontoen (eller lager en ny):
   **Create account** → navn, for eksempel `VisDEG` → neste.
3. I kolonnen **Property** trykker dere **Create property**.
4. Fyll ut:
   - **Property name:** `visdeg.no`
   - **Reporting time zone:** `Norway` (velg `(GMT+01:00) Oslo`)
   - **Currency:** `Norwegian krone (NOK)`
5. Trykk **Next**, velg **Business objectives**. Det er lov å hoppe over –
   trykk **Create**.

---

## Steg 3: Legg til nettstedet som datastrøm

1. Etter at eiendommen er opprettet får dere spørsmål om
   **Data collection**. Velg **Web**.
2. Fyll ut:
   - **Website URL:** `https://visdeg.no`
   - **Stream name:** `visdeg.no – web`
3. La **Enhanced measurement** stå **på**. Den måler sidevisninger, utrulling,
   utgående klikk og filnedlasting automatisk, uten cookies.
4. Trykk **Create stream**.

---

## Steg 4: Kopier måle-ID-en

Nå kommer dere til en side som heter **Web stream details**.
Øverst til høyre står det:

```
MEASUREMENT ID
G-XXXXXXXXXX
```

Det er denne strengen vi trenger. Den står også her senere:

> **Admin** (tannhjulet) → **Data streams** → klikk på `visdeg.no – web` →
> **Measurement ID** øverst til høyre.

**Ikke** bruk «Measurement Protocol API secret» eller noe som helst annet fra
denne siden. Bare `G-`-strengen.

---

## Steg 5: Send oss måle-ID-en

Send den som ren tekst, for eksempel i e-post eller melding:

```
Måle-ID for visdeg.no: G-XXXXXXXXXX
```

Når vi har den, setter vi den inn i nettstedets konfigurasjon og publiserer.
Det tar noen minutter – ingen nedetid.

**Valgfritt – hvis dere vil ha tilgang selv:** dere kan legge oss til som
bruker under **Admin → Property access management → + → Add users**, med rollen
**Editor**. Da kan vi se tallene sammen med dere. Dette er ikke nødvendig for at
sporingen skal virke, og dere kan når som helst fjerne tilgangen igjen.

---

## Hva vi gjør når vi har ID-en

1. Måle-ID-en legges inn som `VITE_GA_MEASUREMENT_ID` i nettstedets
   konfigurasjon, og nettstedet publiseres på nytt.
2. Samtykkebanneret slås på automatisk. Google Analytics lastes **først når
   besøkende har trykket «Godta»**. Uten samtykke sendes ingen data til Google,
   og det settes ingen cookies.
3. Vi setter opp **Consent Mode v2** slik Google krever: alt er avslått som
   standard, og slås bare på ved aktivt samtykke.
4. IP-adresser anonymiseres.

### Om samtykke – viktig

Norsk lov (ekomloven § 3-15 og personvernforordningen) krever aktivt samtykke
før Google Analytics får sette cookies. Derfor:

- Besøkende som ikke har samtykket, **telles ikke** i statistikken.
- Det er forventet og riktig. Tallene blir lavere enn «alle besøk», men de er
  lovlige.
- Besøkende kan trekke samtykket når som helst via **Endre samtykke** nederst
  på siden. Da stoppes sporingen og GA-cookies slettes.

---

## Steg 6: Se at det virker

Etter at vi har publisert:

1. Åpne <https://visdeg.no> i et **nytt, privat vindu** (så du ikke blokkeres av
   dine egne valg).
2. Trykk **Godta** i samtykkebanneret.
3. Gå til Google Analytics → **Reports → Realtime**.
4. Du skal se din egen økt innen ca. 30 sekunder, med siden du står på.

De vanlige rapportene (Brukere, Trafikkilder, Sider) fylles etter 24–48 timer.
Det er helt normalt at de er tomme den første dagen.

---

## Anbefalte innstillinger i etterkant

Alt dette gjøres av dere, i Google Analytics. Det er ikke nødvendig for at
sporingen skal virke, men gir bedre data og ryddigere personvern.

**Lagringstid for data**
**Admin → Data settings → Data retention** → velg **14 months** (maks).
Standard er 2 måneder, som er for kort til å se sesongvariasjoner.

**Filtrer bort egen trafikk**
Hvis dere ofte er inne på nettstedet selv, kan dere lage et internt filter:
**Admin → Data streams → Configure tag settings → Define internal traffic**.
Sett det opp først når sporingen har vært i gang en stund, og dere vet hvilke
IP-adresser kontoret bruker.

**Koble til Search Console (valgfritt, men nyttig)**
**Admin → Product links → Search Console Links**. Da ser dere hvilke søkeord
folk faktisk fant dere med på Google, ikke bare hvor mange som kom.

**Ikke slå på Google Ads-kobling** uten å snakke med oss først. Det endrer
samtykkekravene og krever mer i personvernerklæringen.

---

## Vanlige spørsmål

**Koster det noe?**
Nei. Google Analytics 4 er gratis opp til svært høye trafikkvolum. Dere trenger
ikke betale for noe abonnement.

**Må vi ha en egen konto?**
Dere bør eie kontoen selv, slik at statistikken ikke forsvinner hvis dere bytter
leverandør. Det er denne kontoen vi trenger måle-ID-en fra.

**Kan vi bruke samme konto som den gamle nettsiden?**
Ja. Lag en ny *eiendom* (property) inni den eksisterende kontoen. Da holdes tall
for gammel og ny side adskilt, og dere kan se begge.

**Sender dere data til Google uten at vi vet det?**
Nei. Ingenting sendes før måle-ID-en er satt inn, og heller ikke da før den
besøkende har samtykket.

**Hva om vi ombestemmer oss?**
Måle-ID-en fjernes fra konfigurasjonen, og nettstedet slutter å laste Google
Analytics helt. Samtykkebanneret forsvinner samtidig, fordi det bare vises når
det faktisk er noe å samtykke til.

**Ser vi hvem som besøker oss?**
Nei. Google Analytics viser aggregert statistikk – antall, ikke navn. Vi har
ikke koblet på noe som identifiserer enkeltpersoner.

---

## Oppsummert sjekkliste for dere

- [ ] Google-konto som bedriften kontrollerer
- [ ] Eiendom (property) `visdeg.no`, tidssone Oslo, valuta NOK
- [ ] Datastrøm for `https://visdeg.no` med Enhanced measurement på
- [ ] Kopier måle-ID-en (`G-XXXXXXXXXX`)
- [ ] Send den til oss
- [ ] (Valgfritt) Legg oss til som Editor hvis dere vil ha hjelp til å lese tallene
- [ ] (Valgfritt) Sett lagringstid til 14 måneder
- [ ] (Valgfritt) Koble til Search Console
