# pentru Melissa — atelier de lucruri mici

```
index.html            landing page-ul (portretul ASCII + toate proiectele)
buchet/               01 · buchetul ASCII pe „Fairytale” (index.html + fairytale.mp3)
gradina/              02 · grădina 3D din puncte și linii (8 flori, cu laleaua)
camera-rosie/         03 · camera roșie, cu parolă (index.html + date.js criptat)
assets/               lucruri comune: teme, meniu, portret, imagini de previzualizare
```

## Cum îl pui online (GitHub Pages)

1. Repository nou, **public**, de exemplu `pentru-melissa`.
2. Urcă **tot conținutul** folderului, cu tot cu subfolderele (Add file → Upload files → trage toate fișierele și folderele → Commit).
3. Settings → Pages → Branch: `main` / `(root)` → Save.
4. După un minut e live la `https://<username>.github.io/pentru-melissa/`.

## Ce e nou

- **Teme**: Noapte ☾, Crăciun ❄ (ninsoare, instalație cu beculețe, buchet de Crăciun) și Roz ♡ (inimioare). În decembrie, tema de Crăciun pornește singură. Tema se schimbă cu `T` sau din meniul `⋯` și rămâne aceeași pe toate paginile.
- **Buchetul**: când revii, poți alege între poveste și „direct la flori”. Butonul „sari peste ›” apare și în timpul intro-ului. Mai poți glisa stânga-dreapta, poți atinge punctele de jos ca să sari direct la un buchet, și controalele dispar singure după câteva secunde. Wallpaperul ia acum buchetul ales (înainte îl lua mereu pe primul).
- **Grădina**: studioul botanic, în română, cu laleaua adăugată. Are plimbare automată, săgeți, glisare pe telefon și wallpaper cu floarea aleasă. Ține minte ultima floare văzută.
- **Camera roșie**: Cinci litere, Legături și Adevăr sau provocare (cu zaruri). Conținutul e **criptat** în `date.js`, deci textele nu se pot citi din repository fără parolă.
- **Peste tot**: `?` arată scurtăturile și `F` pune pagina pe ecran complet. Pe landing, proiectele nedeschise încă au eticheta „nou” și apare un buton „continuă” spre ultimul proiect deschis.

## Parola camerei roșii

Parola implicită e **`camerarosie`**. Nu contează literele mari, diacriticele sau spațiile, așa că și „Camera Roșie” merge.

Ca s-o schimbi: intri în cameră, apoi `⋯` → **schimbă parola**. Se descarcă un `date.js` nou, pe care îl urci în folderul `camera-rosie/` peste cel vechi.

## Fonturi

Tot site-ul folosește un singur font: Helvetica Neue pe iPhone și Mac, iar pe Android și Windows, Inter Tight (o grotescă foarte apropiată). Monospace-ul apare doar în desenele ASCII, unde e nevoie de el.

## Personalizare rapidă

- textele buchetului: blocul `CONFIG` din `buchet/index.html`
- mesajele florilor: `FLORI` în `gradina/index.html`
- descrierile proiectelor: direct în `index.html`
