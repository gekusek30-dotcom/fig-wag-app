# FIG WAG — Gymnastics Knowledge

Polskojęzyczna aplikacja PWA wspierająca trenerów gimnastyki sportowej kobiet (WAG). Katalog opiera się na Code of Points WAG 2025–2028, wydanie 1.1.

## Funkcje

- Katalog czterech przyrządów: Vault (VT), Uneven Bars (UB), Balance Beam (BB) i Floor (FX).
- Wyszukiwanie po numerze FIG, nazwie angielskiej, polskim objaśnieniu, grupie i wartości trudności.
- Filtrowanie według przyrządu, kategorii i grupy trudności.
- Szczegółowe karty z oryginalną nazwą FIG, polskim objaśnieniem, wartością trudności i odnośnikiem do źródła.
- Ulubione elementy oraz prywatne notatki trenerskie zapisywane lokalnie w przeglądarce.
- Wyświetlanie uwag FIG i kryteriów technicznych, gdy zostały dodane do rekordu.
- Poglądowy kalkulator D + E − potrącenia neutralne. Nie jest to pełny kalkulator wyniku WAG ani oficjalny silnik punktacji.
- Manifest PWA, service worker z pamięcią podręczną i automatyczna publikacja przez GitHub Pages.

## Zakres danych

Baza zawiera obecnie **444 zweryfikowane rekordy**: 64 VT, 109 UB, 166 BB i 105 FX. To częściowy, etapowo rozszerzany wybór — nie pełny katalog FIG. Puste komórki tabel, które nie opisują elementu, nie są prezentowane jako rekordy. Każdy zaimportowany rekord ma status `verified` i wskazuje dokument oraz stronę źródłową.

### Vault — 64 rekordy

- `data/vault.json` — wybrane skoki z grup 1–5. Puste komórki bez opisu i wartości pominięto.

### Uneven Bars — 109 rekordów

- `data/uneven-bars.json` — 8 elementów kategorii 1.000 (Mounts), strony 72–73.
- `data/uneven-bars-casts.json` — 18 elementów kategorii 2.000 (Casts and Clear Hip Circles), strony 78–82.
- `data/uneven-bars-giant-stalder.json` — 13 elementów kategorii 3.000 i 4.000, strony 83 i 90.
- `data/uneven-bars-pike-circles.json` — 31 elementów kategorii 5.000 (Pike Circles), strony 94–99.
- `data/uneven-bars-dismounts.json` — 39 elementów kategorii 6.000 (Dismounts), strony 100–106.

### Balance Beam — 166 rekordów

- `data/balance-beam-mounts.json` — 24 elementy kategorii 1.000, strony 107–110.
- `data/balance-beam-leaps-jumps-hops.json` — 36 elementów kategorii 2.000, strony 120–126.
- `data/balance-beam-turns.json` — 21 elementów kategorii 3.000, strony 127–130.
- `data/balance-beam-holds-nonflight.json` — 22 elementy kategorii 4.000, strony 131–135.
- `data/balance-beam-acrobatic-flight.json` — 36 elementów kategorii 5.000, strony 136–142.
- `data/balance-beam-dismounts.json` — 27 elementów kategorii 6.000, strony 144–147.

### Floor — 105 rekordów

- `data/floor-leaps-jumps-hops.json` — 41 elementów kategorii 1.000, strony 149–157.
- `data/floor-turns.json` — 18 elementów kategorii 2.000.
- `data/floor-hand-support.json` — 12 elementów kategorii 3.000, strony 162–165.
- `data/floor-saltos-forward-sideward.json` — 16 elementów kategorii 4.000, strony 166–167.
- `data/floor-saltos-backward.json` — 18 elementów kategorii 5.000, strony 168–169.

## Model danych i kontrola jakości

- `data/catalog-index.json` — indeks grup i kategorii dla czterech przyrządów.
- `data/schema.json` — schemat struktury pliku katalogowego i jego elementów.
- `docs/source-register.md` — rejestr oficjalnych źródeł FIG i zakresów tabel.
- `docs/data-model.md` — opis struktury danych, zasad modelowania i ograniczeń kalkulatora.
- `scripts/validate-data.mjs` — kontrola poprawności JSON, zgodności list plików aplikacji i service workera, unikalności identyfikatorów i numerów katalogowych, statusu weryfikacji, źródeł oraz spójności grup i wartości trudności.

Workflow przed publikacją uruchamia walidator danych i sprawdzenie składni JavaScript.

## Źródła

Podstawą katalogu jest oficjalny [WAG Code of Points 2025–2028, wydanie 1.1](https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20WAG%20COP%202025-2028.pdf). Aktualne dokumenty są dostępne również w [oficjalnym indeksie przepisów World Gymnastics](https://www.gymnastics.sport/site/rules/index.php).

Polskie nazwy są pomocniczymi objaśnieniami terminologii gimnastycznej. Oryginalne nazwy i numery katalogowe FIG pozostają zachowane.

## Publikacja

Repozytorium korzysta z GitHub Actions i GitHub Pages. W ustawieniach repozytorium źródło publikacji Pages powinno być ustawione na **GitHub Actions**.

Aplikacja: https://gekusek30-dotcom.github.io/fig-wag-app/

## Dalszy rozwój

1. Systematyczne rozszerzanie katalogu o kolejne zweryfikowane elementy i warianty ze wszystkich przyrządów.
2. Pełne reguły D-score, wymagań kompozycyjnych, połączeń, bonusów i potrąceń.
3. Testy eksperckie zgodności danych i punktacji z aktualnymi dokumentami FIG.
4. Multimedia, materiały szkoleniowe i aktualności FIG.
