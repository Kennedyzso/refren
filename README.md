# Refrén

Pörgős magyar zenei partijáték telefonra és tabletre. Egy készüléken fut, internet nélkül is, és telepíthető a kezdőképernyőre.

A játék önálló: nem a Metronóm hivatalos alkalmazása, és nem annak kártyáit tartalmazza. Két játékmódja van, egyéni kihívás rablással és gyorsasági verseny.

## Pakli

487 egyedi feladat. Az alap a bővített 300 kártyás gyűjtemény, ehhez jönnek azok a feladatok a 200 kártyás leírásból, amelyek nem ismételnek meg egy már meglévő kérdést, plusz a kezdőbetűs, előadó-kezdőbetűs és a később hozzáírt lapok.

A játék a `src/data/cards.json` fájlt olvassa. A `scripts/build-deck.py` ebből a forrásból írja újra a paklit, az `npm run check` jelzi, ha két kérdés egyezik.

```bash
npm run deck
```

## Fejlesztés

```bash
npm install
npm run dev
```

## GitHub Pages

A tároló `main` ágára pusholva a `.github/workflows/pages.yml` felteszi az oldalt. Egyszer, a repóban: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

A build a repó nevéből állítja az útvonalat, ezért a projektoldal és a `felhasználó.github.io` oldal is működik. Helyben a fejlesztői szerver a gyökérről fut.

Első publikálás:

```bash
git add .
git commit -m "Add the Refrén party game."
git remote add origin git@github.com:FELHASZNALO/refren.git
git push -u origin main
```

A kész cím ilyen alakú: `https://FELHASZNALO.github.io/refren/`
