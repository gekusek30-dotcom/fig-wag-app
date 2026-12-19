# FIG WAG — prototyp PWA

Pierwszy demonstracyjny prototyp polskiej aplikacji dla trenerów gimnastyki sportowej kobiet (WAG).

## Funkcje
- cztery przyrządy WAG: Vault, Uneven Bars, Balance Beam i Floor;
- wyszukiwanie zweryfikowanych rekordów po nazwie i numerze FIG;
- dynamiczne filtry przyrządu, kategorii i grupy trudności;
- szczegółowe karty elementów z oryginalną nazwą FIG, polskim objaśnieniem, wartością trudności i źródłem;
- ulubione elementy oraz prywatne notatki trenerskie zapisywane lokalnie;
- uwagi FIG i kryteria techniczne wyświetlane w szczegółach, gdy są dostępne;
- wyszukiwanie również po polskich nazwach i wartościach trudności.
- poglądowy kalkulator D + E − potrącenia neutralne;
- odnośniki do oficjalnych źródeł World Gymnastics;
- manifest PWA, service worker i workflow GitHub Pages.

## Ważne
Interfejs pobiera teraz rekordy z plików JSON. Wyświetla wyłącznie wpisy oznaczone jako zweryfikowane i pokazuje źródło oraz stronę dokumentu. Baza obejmuje obecnie 444 zweryfikowane rekordy: 64 VT, 109 UB, 166 BB i 105 FX. To rozbudowany, ale nadal częściowy wybór elementów — nie pełny katalog FIG.

## Publikacja
Otwórz **Settings → Pages**, a następnie ustaw **Build and deployment → Source → GitHub Actions**. Workflow uruchomi się po wypchnięciu zmian na gałąź main.

Docelowy adres: https://gekusek30-dotcom.github.io/fig-wag-app/

## Zaimportowane dane FIG

- `data/catalog-index.json` — oficjalny indeks grup/kategorii dla VT, UB, BB i FX.
- `data/uneven-bars.json` — 8 zweryfikowanych elementów z kategorii 1.000 (Mounts), strony 72–73.
- `data/uneven-bars-casts.json` — 18 zweryfikowanych elementów z kategorii 2.000 (Casts and Clear Hip Circles), strony 78–82.
- `data/uneven-bars-giant-stalder.json` — 13 zweryfikowanych elementów z kategorii 3.000 i 4.000, strony 83 i 90.
- `data/vault.json` — 64 zweryfikowane wpisy skoków z grup 1–5, z numerem katalogowym, opisem, wartością i stroną źródłową. Puste komórki katalogu bez opisu i wartości zostały pominięte.
- `data/balance-beam-mounts.json` — 24 wpisy BB 1.000 (Mounts), strony 107–110.
- `data/balance-beam-leaps-jumps-hops.json` — 36 wpisów BB 2.000, strony 120–126.
- `data/balance-beam-turns.json` — 21 wpisów BB 3.000, strony 127–130.
- `data/balance-beam-holds-nonflight.json` — 22 wpisy BB 4.000, strony 131–135.
- `data/balance-beam-acrobatic-flight.json` — 36 wpisów BB 5.000, strony 136–142.
- `data/balance-beam-dismounts.json` — 27 wpisów BB 6.000, strony 144–147.
- Katalog BB obejmuje obecnie kategorie 1.000–6.000: mounts, leaps/jumps/hops, turns, holds/non-flight, acrobatic flight i dismounts. Jest to wybór 166 rekordów, a nie pełny katalog wszystkich wariantów.
- Interfejs odczytuje powyższe pliki JSON, umożliwia wyszukiwanie po numerze i nazwie oraz filtrowanie po przyrządzie, kategorii i grupie trudności.
- Service worker buforuje pliki katalogu, aby umożliwić ich ponowne otwarcie offline.

## Fundament zweryfikowanej bazy

- `data/schema.json` — schemat rekordu elementu FIG z pochodzeniem i statusem weryfikacji.
- `docs/source-register.md` — oficjalne źródła FIG i zakres tabel w edycji 2025–2028.
- `docs/data-model.md` — zasady modelowania katalogu i silnika punktacji.

Katalog nie jest pełny. Wszystkie aktualnie zaimportowane rekordy mają status `verified` i wskazują stronę oraz dokument źródłowy. Kolejne pozycje są dodawane dopiero po sprawdzeniu w oficjalnych materiałach FIG.

## Kolejne etapy
1. Systematyczne rozszerzanie katalogu o kolejne zweryfikowane elementy i warianty ze wszystkich przyrządów.
2. Pełne reguły D-score, wymagań kompozycyjnych, połączeń, bonusów i potrąceń.
3. Testy eksperckie zgodności danych i punktacji z aktualnymi dokumentami FIG.
4. Multimedia, materiały szkoleniowe i aktualności FIG.


<!-- deployment retry: 2026-12-19T19:53:32.812Z -->


### Funkcje trenerskie
- Ulubione elementy z filtrem listy.
- Prywatne notatki trenerskie przypisane do elementów.
- Ulubione i notatki zapisywane lokalnie w przeglądarce danego urządzenia.


### Zakres UB — aktualizacja
- Dodano częściowy, zweryfikowany katalog 5.000 Pike Circles (strony 94–99 Code of Points, wyd. 1.1; 31 opisanych rekordów).
- Opisy są krótkimi parafrazami; puste komórki nie są prezentowane jako elementy.
- Dodano 39 opisanych elementów kategorii 6.000 Dismounts (strony 100–106); puste komórki tabel FIG pominięto.
- Łącznie baza obejmuje obecnie 109 zaimportowanych elementów UB. Nie jest to jeszcze pełny katalog wszystkich kategorii i wariantów.


### Nazewnictwo polskie
- Karta wyników pokazuje oryginalną nazwę katalogową FIG oraz mniejszą polską nazwę/objaśnienie pod spodem.
- Polskie nazwy są objaśniającymi parafrazami terminologii gimnastycznej; oryginalne nazwy FIG pozostają zachowane.


### Nazewnictwo polskie — rozszerzenie
- Polskie objaśnienia dodano do 64 zaimportowanych rekordów Vault oraz do wszystkich 109 dotychczas zaimportowanych elementów Uneven Bars.
- Nazwy polskie mają charakter pomocniczy; zachowano oryginalne nazewnictwo i numery FIG.


### Zakres FX — aktualizacja
- `data/floor-leaps-jumps-hops.json` — 41 zweryfikowanych wpisów FX 1.000 (Gymnastic leaps, jumps and hops), strony 149–157; wielowariantowe komórki katalogu zachowano jako pojedyncze rekordy.
- Wartości trudności i numery elementów przypisano według kolumn A–E; puste komórki F/G bez opisu pominięto.


### FX — Hand support elements
- `data/floor-hand-support.json` — 12 zweryfikowanych wpisów FX 3.000 (Hand support elements), strony 162–165. Puste pola trudności bez opisu pominięto; warianty w jednej komórce zachowano razem.


### FX — Saltos forward & sideward
- `data/floor-saltos-forward-sideward.json` — 16 opisanych wpisów kategorii FX 4.000, strony 166–167. Warianty z kolumn F/G zachowano jako grupę łączoną, bez przypisywania niepotwierdzonej wartości liczbowej.


### FX — Saltos backward
- `data/floor-saltos-backward.json` — 18 opisanych wpisów kategorii FX 5.000, strony 168–169. Łączone kolumny F/G/H/I/J zachowano bez przypisywania niepotwierdzonych wartości liczbowych; puste komórki pominięto.


### Kontrola jakości danych
- Przed publikacją workflow uruchamia `scripts/validate-data.mjs`.
- Walidator sprawdza poprawność JSON, spójność list plików aplikacji i service workera, unikalność identyfikatorów i numerów katalogowych, status weryfikacji oraz kompletność źródeł.
