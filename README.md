# Kodefjell

Øv på C-programmering på nynorsk eller bokmål. Kodefjell har 48 oppgåver fordelt på 12 kapittel, ein kodelab og tre prøveeksamenar på engelsk. Oppgåvene og C-kompilatoren følgjer med, så du kan øve utan nett.

**[Last ned Kodefjell for Windows 10 og 11 (64-bit)](https://github.com/DenniHeimDev/Kodefjell/releases/latest/download/Kodefjell-Setup.exe)**

Køyr `Kodefjell-Setup.exe` for å installere. Windows kan vise «Ukjend utgjevar» fordi programmet ikkje er digitalt signert. Last berre ned frå dette repoet.

[Last ned HTML-fila](https://github.com/DenniHeimDev/Kodefjell/releases/latest/download/Kodefjell.html) om du vil bruke Kodefjell utan installasjon. Opne fila i Chrome eller Edge.

## Prøveeksamen

Vel **Practice exams** og deretter **Exam A**, **Exam B** eller **Exam C**. Alle tre er på engelsk uavhengig av målforma du har valt. Kvart sett har fem fleirvalsoppgåver og ni kodeoppgåver. Dei same fire delane gir 25 poeng kvar.

Du kan øve utan tidsgrense eller velje automatisk innlevering etter 90 minutt. Du kan ha eitt forsøk i gang om gongen. Vel eit sett og trykk **Review answers** for å sjå siste innlevering i det settet.

## Oppdater Kodefjell

Windows-programmet ser etter nye versjonar på GitHub når du opnar det. Vel **Last ned** og deretter **Start på nytt no**, eller vent til du lukkar programmet. Du kan òg velje **Min profil → Sjå etter oppdateringar**. Framgang, utkast og prøvesvar blir verande på PC-en. Du treng ingen GitHub-konto.

## Ta med framgangen frå ei eldre HTML-fil

1. Opne den gamle fila i nettlesaren du brukte då du øvde.
2. Vel **Min profil → Flytt eller ta vare på framgangen → Last ned kopi**. Ta vare på JSON-fila.
3. Opne Windows-programmet eller den nye HTML-fila. Vel **Les inn kopi** på same stad og vel JSON-fila.
4. Kontroller talet på løyste oppgåver før du stadfestar. Kopien erstattar framgangen på denne eininga.

HTML-utgåva lagrar i nettlesaren. Ta kopi før du flyttar eller erstattar fila, byter nettlesar eller slettar nettlesardata. Gamle HTML-filer får ingen automatiske oppdateringar.

## Køyr frå kjeldekode

Bruk Node.js 24 og npm. Køyr kommandoane i mappa med `package.json`.

```sh
npm ci
npm test
npm start
```

- `npm run test:desktop` testar import, C-kompilering og lagring etter omstart i ein mellombels profil.
- `npm run build:win` på Windows lagar `release/Kodefjell-Setup.exe` og oppdateringsfilene. Køyr `node tests/release.cjs` for å sjekke dei.
- `node offline.mjs` lagar `../Kodefjell.html`. Med Python 3 kan du òg køyre `python3 serve.py 5173` og opne [den lokale utgåva](http://127.0.0.1:5173/).

## Publiser ei ny utgåve

Når endringane er testa og lagra i Git på `main`, kan du publisere neste feilretting med desse kommandoane.

```sh
npm version patch
git push origin main --follow-tags
```

Bruk `npm version minor` for nye funksjonar. [GitHub Actions](https://github.com/DenniHeimDev/Kodefjell/actions/workflows/windows.yml) byggjer og testar Windows-programmet når du sender ein versjonstagg som `v1.0.1`. Når testane består, blir installasjonsprogrammet, HTML-fila og oppdateringsfilene publiserte samla i [GitHub Releases](https://github.com/DenniHeimDev/Kodefjell/releases). Nedlastingslenkjene øvst viser alltid til den nyaste utgåva.

Behald appnamnet, `appId` og adressa `kodefjell://app/index.html` ved oppdatering. Dei knyter installasjonen til den lokale profilen.

Lisensar og merknader for bibliotek, skrifttypar og C-verktøy ligg i [NOTICE.txt](dist/lib/NOTICE.txt).
