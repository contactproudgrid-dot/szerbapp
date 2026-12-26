# Szerbül – szerb nyelvtanuló app magyaroknak

Ugyanúgy épül fel, mint az edzésapp: telefonra szánt, ingyenes, fiók és szerver nélküli app, ami a főképernyőről indul és net nélkül is működik. A haladás csak a telefonon tárolódik.

## Mit tud

- **Ma:** esedékes ismétlés, a következő lecke, egy feladat az életben és egy napi tipp.
- **Leckék:** 24 lecke 6 egységben. Mindegyik 5 lépés: szavak, szógyakorlat, nyelvtan, mondatok, párbeszéd.
- **Tudástár:** nyelvtani táblázatok (esetek, igék, névmások…), kifejezések, kereshető szótár, tanulási módszerek forrásokkal.
- **Haladás:** kész leckék, tanult szavak, gyakorlási napok, várható ismétlések, nehéz szavak.
- **Beállítások:** latin vagy cirill írás, ismétlés mennyisége, kiejtés, biztonsági mentés.

Az ismétlés 1, 3, 7, 14, 30, 60, majd 120 nap múlva jön. Hiba után a kártya másnap tér vissza.
A kiejtést a telefon saját hangja adja: szerb, ha nincs, akkor horvát vagy bosnyák.

## Telepítés iPhone-ra

1. Safariban nyisd meg az app címét.
2. Megosztás → **Főképernyőhöz adás** → Hozzáadás.
3. Mindig a főképernyős ikonról indítsd, mert a Safari-lap adatai külön tárolódnak.

## A tananyag módosítása

A tananyag a `tananyag` mappában lévő szövegfájlokban van. Egy sor egy elem, az első jel mondja meg, mi az:

| Jel | Jelentés |
|---|---|
| `U` | egység neve |
| `#` | új lecke: `azonosító\|cím\|cél` (az azonosítót ne írd át, ehhez tartozik a haladás) |
| `w` | szó: `szerb = magyar = megjegyzés` |
| `g` | a nyelvtani rész címe |
| `p` / `!` | bekezdés / kiemelt figyelmeztetés |
| `t` / `r` | táblázat fejléce / sora, a cellák közt `\|` |
| `s` | példamondat: `szerb = magyar` (másik jó sorrend: `szerb ~ másik = magyar`) |
| `d` | párbeszéd: `Név: szerb = magyar` |
| `f` | kiegészítés: `mondat ___\|jó\|rossz, rossz\|magyar\|magyarázat` |
| `m` | feladat az életben |

## Futtatás és közzététel

```
npm install
npm run dev      # helyi előnézet
npm test         # a tananyag és a logika ellenőrzése
npm run build    # éles változat a dist mappába
```

A `main` ágra feltöltve a GitHub Actions kiteszi az oldalt GitHub Pagesre. Egyszer kell beállítani: **Settings → Pages → Source: GitHub Actions**.
