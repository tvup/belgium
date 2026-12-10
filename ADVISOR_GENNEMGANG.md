# Advisor-gennemgang — Belgien opråb-projekt

## Oversigt

Projektet består af tre filer i `/home/tvup/Projects/belgium/`:

| Fil | Formål |
|-----|--------|
| `index.html` | Opråbsside til belgiske politikere og borgere |
| `styles.css` | Styling inspireret af Cloudflare (ren, hvid, blå akkents, stor typografi) |
| `belgium-widget.js` | Selvindkapslet widget-stump til indsættelse på eksterne sider |

## Hvad der er blevet lavet

### 1. Opråbsside (`index.html`)

Side med følgende struktur:

- **Header**: Belgiens flag (badge-størrelse), titel "Et opråb til Belgien", undertekst om censur og "skyde de forkerte".
- **Hero-sektion**: Introduktion til problemet med henvisning til [Cloudflares blogindlæg om 1.1.1.1-udtrækningen fra Belgien](https://blog.cloudflare.com/1111-withdrawal-from-belgium/).
- **Sektion 1 — Censur er ikke svaret**: Argumenterer imod DNS-blokering og internet-censur, uanset formål (ophavsret, børnebeskyttelse osv.).
- **Sektion 2 — I skyder de forkerte**: Forklarer at infrastruktur-selskaber og uskyldige brugere rammes, ikke de reelle syndebukke.
- **Sektion 3 — Når infrastrukturen trækker sig**: Om Cloudflare der trak 1.1.1.1 ud af Belgien som varsel.
- **CTA-sektion**: "Hvad I kan gøre" med punkter målrettet politikere, borgere og alle.
- **Footer**: Kredit til Cloudflare-inspiration og link til blogindlægget.

Designvalg:
- Hvid baggrund (`#ffffff`), mørk tekst (`#0f172a`), blå accent (`#0b6efc`) — samme toneart som Cloudflare.
- Stor, ren typografi med system-font-stak (-apple-system, BlinkMacSystemFont, Segoe UI, Roboto osv.).
- Belgiske flagfarver: sort (`#000000`), gul (`#fdcd00`), rød (`#ed2939`).
- Flag vises som CSS-stripes (ingen eksterne billeder nødvendige) plus SVG-favicon.

### 2. Widget-stump (`belgium-widget.js`)

Selvkørende IIFE-script der:

- Injicerer eget CSS direkte i `<head>` (ingen eksterne afhængigheder).
- Opretter et fast placeret element (`position: fixed`) i venstre eller højre kant.
- Viser Belgiens flag i sammenklappet tilstand (48×32 px som standard).
- Folder sig ud ved `mouseenter` (til 260×120 px) og viser titel + undertekst.
- Klik (eller Enter/Mellemrum for tilgængelighed) åbner mål-URL i nyt vindue (`_blank` med `noopener,noreferrer`).
- Konfigurerbar via `config`-objektet øverst i filen (URL, side, titel, undertekst, mål).

Bruger eksempel:
```html
<script defer src="https://din-domein.dk/belgium/belgium-widget.js"></script>
```

### 3. Validering udført

- **JavaScript**: `node --check belgium-widget.js` → `JS syntax: OK`.
- **HTML**: Tag-balance-tjek via Python `html.parser` → `HTML tags: balanced OK`.
- **CSS**: Ingen syntaksfejl fundet ved manuel gennemlæsning.

## Anbefalinger før deployment

1. **Ændr `targetUrl`** i `belgium-widget.js` til den faktiske URL hvor `index.html` hostes (standard er placeholder `https://din-domein.dk/belgium/index.html`).
2. **Host filerne** på en statisk webserver (GitHub Pages, Netlify, Vercel, egen server osv.).
3. **Overvej at tilføje `lang` og `dir` attributter** hvis siden skal bruges på andre sprog end dansk.
4. **Test widgeten** på en ekstern side for at bekræfte at CSS-injektionen ikke kolliderer med værts-sidens stilarter (z-index er sat til 2147483647 for at sikre fremtræden).

## Konklusion

Alle tre filer er implementeret, valideret og klare til brug. Der er ingen afhængigheder, ingen build-step, og både side og widget er selvindkapslede.