# FIG WAG — Gymnastics Knowledge

Polskojęzyczna aplikacja PWA wspierająca trenerów gimnastyki sportowej kobiet (WAG). by Oskar Karaś. Katalog opiera się na Code of Points WAG 2025–2028, wydanie 1.1.

## Funkcje

- Katalog czterech przyrządów: Vault (VT), Uneven Bars (UB), Balance Beam (BB) i Floor (FX).
- Wyszukiwanie po numerze FIG, nazwie angielskiej, polskim objaśnieniu, grupie i wartości trudności.
- Filtrowanie według przyrządu, kategorii i grupy trudności.
- Szczegółowe karty z oryginalną nazwą FIG, polskim objaśnieniem, wartością trudności i odnośnikiem do źródła.
- Warstwa własnych animacji GIF/WebP/MP4/WebM przypisywanych po kodzie FIG; materiały są wyświetlane tylko po dodaniu do rejestru `data/visuals.json` i muszą mieć zweryfikowaną zgodność techniczną. Dla wideo fazy mogą dodatkowo zawierać `startSeconds`, aby nawigacja etapów przewijała nagranie do odpowiedniego momentu; znaczniki czasu muszą być nieujemne.
- Podgląd strony oficjalnego Code of Points FIG przypisanej do elementu (tam, gdzie rekord ma zweryfikowany numer strony), z bezpośrednim otwarciem PDF oraz wyszukiwaniem nagrań w YouTube. Nagrania są wynikami wyszukiwania, nie zweryfikowanymi materiałami szkoleniowymi.
- Opcjonalna sekcja zewnętrznych nagrań referencyjnych może być użyta dopiero po sprawdzeniu pochodzenia i opisaniu ograniczeń materiału. Niezweryfikowane linki nie są osadzane w kartach elementów. Nagranie referencyjne nie jest automatycznie oznaczane jako animacja ani jako wzorzec wykonania całego elementu. Odtwarzacz, jeśli zostanie dodany, jest ładowany dopiero po kliknięciu użytkownika.
- Ulubione elementy oraz prywatne notatki trenerskie zapisywane lokalnie w przeglądarce.
- Eksport i przywracanie lokalnej kopii JSON obejmującej ulubione, notatki i aktualny układ; import zastępuje lokalne dane po potwierdzeniu użytkownika.
- Wyświetlanie uwag FIG i kryteriów technicznych, gdy zostały dodane do rekordu.
- Konfigurator układów D-score: wymagane dane zawodniczki i startu (nazwa zawodów, data, klasa/kategoria), wybór przyrządu, budowanie kolejności elementów, oznaczanie sąsiednich połączeń do późniejszej oceny, kontrola podstawowych wymagań kompozycyjnych i lokalny zapis.
- Podgląd częściowej sumy DV + ręcznie potwierdzone CR; wybór do 8 liczonych trudności na UB/BB/FX i obsługa jednego lub dwóch różnych skoków na VT zależnie od fazy.
- Powtórzenia tego samego elementu pozostają w sekwencji jako wykonane ruchy, ale tylko pierwsze wystąpienie otrzymuje DV zgodnie z pkt 7.2.1 b; kolejne są oznaczane jako 0 DV. To nie oznacza automatycznej oceny CV. Konfigurator nie ocenia E-score, wykonania ani błędów wykonania; służy wyłącznie do planowania D-score.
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

## Konfigurator układów — zakres i ograniczenia

Konfigurator wykorzystuje katalog FIG zaimportowany do aplikacji. Kolejność elementów, ich usuwanie i przesuwanie oraz oznaczenia połączeń między sąsiednimi elementami można przygotować dla zawodniczki i zapisać lokalnie na urządzeniu. Na UB, BB i FX wyświetlana jest lista czterech wymagań kompozycyjnych z potwierdzeniem trenera; pola te nie są automatycznym rozpoznaniem elementów spełniających CR. Na BB i FX wybór do ośmiu trudności uwzględnia trzy najwyższe rozpoznane elementy taneczne, trzy akrobatyczne oraz dwa najwyższe pozostałe elementy; zeskok jest włączany do puli akrobatycznej. Kontrolowane są minima 3 + 3 + 2. Na UB trener oznacza wejście, kierunek obrotu i chwyt dla root skill; aplikacja ogranicza do trzech elementów z danego korzenia w kolejności chronologicznej, z wyjątkami FIG dla kipów, giantów i castów do stania na rękach. Brak oznaczenia blokuje uznanie konfiguracji za kompletną, a czwarty element z tego samego root skill nie otrzymuje DV, CR ani CV.

Wynik pokazywany w konfiguratorze to częściowa suma DV + ręcznie potwierdzone CR; nie jest to oficjalny D-score. Wpisy ze starych zapisów, których nie ma już w aktualnym katalogu, są teraz jawnie zgłaszane zamiast cicho pomijane. Audyt CV na UB wskazuje kandydatów dla formuł D+D, E+E, F+D oraz D (lot na tym samym drążku lub LB→HB) + C lub trudniejszy na HB. Wymaga ręcznego oznaczenia cech elementów i drążka, na którym wykonywany jest drugi element; nie rozpoznaje tych cech z nagrania i nie dolicza CV do wyniku. Na BB i FX działa audyt kandydatów do wybranych formuł CV/SB; nie dolicza ich do D-score. Konfigurator nie rozstrzyga wszystkich ograniczeń powtórzeń i korzeni elementów, nie ocenia techniki ani wykonania i nie zastępuje D-jury/E-jury. Na FX trener ręcznie oznacza element o najwyższej wartości DV z ostatniej liczonej linii akrobatycznej; aplikacja nie rozpoznaje jeszcze samodzielnie przebiegu ani liczby linii. Na UB ręczna pozostaje kontrola limitu trzech elementów z jednego root skill. Audyt katalogu wykazał, że rekordy nie zawierają jeszcze pola root skill, więc nie ma podstaw do automatycznej kontroli tego limitu. Wybór fazy skoku rozróżnia jeden skok w kwalifikacjach/wieloboju i dwa różne skoki w kwalifikacjach do finału skoku lub w finale skoku.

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


### D-score planning

The routine builder is limited to D-score planning (not E-score or execution deductions). For BB and FX, the preview selects up to three Dance, three Acro and two optional counting elements, with the dismount included among the counting elements. On FX, the coach marks the specific dismount salto in the final acrobatic line. CR confirmations remain manual. Connection markers are planning annotations only; CV and SB are not yet calculated, so the displayed total is a partial D-score preview, not an official D-jury score.


## Własne wizualizacje ruchu

`data/visuals.json` (schemaVersion 3) jest rejestrem animacji przypisywanych do dokładnego identyfikatora elementu (np. `FX-5.101`). Każdy wpis wymaga metadanych `verification`: statusu `verified`, numeru strony źródła FIG, daty kontroli i krótkiej notatki opisującej sprawdzone cechy ruchu. Aplikacja nie wyświetli materiału jako zweryfikowanego, jeśli te pola są nieobecne. Dozwolone pliki są lokalne w `media/visuals/` i mają format GIF, WebP, MP4 lub WebM. Każdy wpis musi zawierać `type` (`image` albo `video`), `src` i opis `alt`; opcjonalnie może mieć `label`. Nie dodajemy animacji z innych aplikacji ani materiałów o nieznanym pochodzeniu. Wpis trafia do rejestru dopiero po sprawdzeniu, że przedstawia dokładnie ten wariant elementu FIG. Do tego czasu karta pokazuje źródłową stronę Code of Points zamiast udawać, że istnieje zweryfikowana animacja.


## Standard przygotowania animacji

Każda animacja musi przedstawiać dokładnie jeden identyfikator elementu FIG, a nie tylko podobny ruch. Przed publikacją należy porównać: pozycję wejściową, kierunek obrotu i lotu, liczbę obrotów, układ ciała (grupowanie/łamanie/prostowanie), moment chwytu lub podporu, sposób lądowania oraz wariant opisany w tabeli FIG. Materiał powinien pokazywać cały ruch w czytelnym kadrze, bez zasłaniania kluczowych faz. Preferowany jest neutralny widok boczny lub ukośny, stała kamera i jednolite tło. Nie wolno dopisywać identyfikatora na podstawie samego podobieństwa wizualnego.

Status ANIMACJA ZWERYFIKOWANA jest wyświetlany wyłącznie wtedy, gdy istnieje wpis w data/visuals.json z lokalnym plikiem. Brak pliku jest jawnie oznaczany jako BRAK ANIMACJI; podgląd strony FIG i wyszukiwarka nagrań są materiałami pomocniczymi, a wyniki YouTube nie są zatwierdzane ani weryfikowane przez aplikację.


Walidator odrzuca wpisy bez potwierdzenia źródła FIG, daty sprawdzenia i notatki weryfikacyjnej. Sam plik GIF/MP4 nie wystarcza do uznania animacji za poprawną.
\n\n## Etapy animacji — schemat v3\n\nKażdy wpis w `data/visuals.json` wymaga tablicy `phases` zawierającej od 3 do 8 etapów. Każdy etap ma `label` i `description`. W karcie elementu etapy są pokazywane pojedynczo pod animacją; trener może przechodzić przyciskami Poprzedni etap / Następny etap, a aplikacja pokazuje numer bieżącej fazy. Zalecana sekwencja: pozycja początkowa, wejście/inicjacja, faza lotu lub podporu, pozycja/kształt w ruchu, zakończenie i lądowanie. Nie każdy element musi mieć wszystkie te fazy; należy opisać wyłącznie fazy rzeczywiście występujące w danym elemencie.\n\nPrzykład struktury wpisu (wartości są wyłącznie przykładowym opisem pól, nie instrukcją techniczną ani zweryfikowanym elementem):\n\n```json\n{\n  "type": "video",\n  "src": "./media/visuals/example.mp4",\n  "alt": "Widok całego ruchu z boku",\n  "label": "DEMONSTRACJA RUCHU",\n  "phases": [\n    { "label": "Pozycja początkowa", "description": "Opis pozycji przed rozpoczęciem elementu." },\n    { "label": "Inicjacja", "description": "Opis rozpoczęcia ruchu." },\n    { "label": "Faza główna", "description": "Opis właściwej fazy elementu." },\n    { "label": "Zakończenie", "description": "Opis zakończenia i pozycji końcowej." }\n  ],\n  "verification": {\n    "status": "verified",\n    "sourcePage": 123,\n    "checkedAt": "2026-12-20",\n    "notes": "Wpis przykładowy — przed użyciem należy zweryfikować właściwy element i źródło."\n  }\n}\n```\n

### Materiały wizualne i przypisanie do elementów

Plik `data/visuals.json` przechowuje własne animacje oraz zewnętrzne materiały referencyjne przypisane do identyfikatora FIG. Każde nagranie musi mieć jawny typ dopasowania: `exact-match` (demonstracja tego elementu), `related-drill` (ćwiczenie zawierające lub przygotowujące element, nie demonstracja 1:1) albo `general-reference` (materiał kontekstowy). Opis musi wyjaśniać zakres i ograniczenia nagrania. Nie przypisujemy filmu do elementu tylko na podstawie podobnej nazwy lub ogólnego wyszukiwania. Brak zweryfikowanego materiału oznacza brak filmu, a nie automatyczne podpięcie przypadkowego wyniku.


## Konfigurator układów — analiza CV/SB

Konfigurator zachowuje kolejność i powtórzenia wykonań. Identyczny identyfikator FIG otrzymuje DV tylko przy pierwszym chronologicznym wystąpieniu. Dla UB, BB i FX dostępny jest audyt kandydatów do wybranych formuł CV/SB. Oznaczenia rodzaju elementu, lotu, kierunku, odbicia, połączenia i linii są ręcznymi deklaracjami trenera, a nie automatycznym rozpoznaniem z nagrania. Audyt nie dodaje CV/SB do D-score i nie zastępuje decyzji D-Jury.

Na FX audyt obejmuje wybrane formuły połączeń akrobatycznych bezpośrednich i pośrednich, mieszanych, obrotów oraz wstępną kontrolę DMT Bonus. Połączenia pośrednie są analizowane wyłącznie w seriach akrobatycznych. DMT Bonus jest jedynie wskazywany jako kandydat po oznaczeniu ponad dwóch linii i zeskoku. Nie jest to pełny automat punktacji: nadal wymagają weryfikacji m.in. dokładne role elementów, ciągłość serii, warunki techniczne, rozpoznanie linii i wykonanie bez upadku.

Na BB audyt obejmuje wybrane formuły akrobatycznego, tanecznego, mieszanego i obrotowego CV oraz SB za serie trzech lub więcej elementów; wymaga ręcznego potwierdzenia braku chwytu belki i warunków technicznych. Na UB wybrane formuły CV są sprawdzane na podstawie ręcznie oznaczonych cech i położenia na drążkach, a limit root skill jest kontrolowany z ręcznie opisanych danych wejścia, kierunku i chwytu. Żaden z tych audytów nie jest automatycznym przyznaniem punktów.


### Aktualizacja audytu równoważni

Audyt BB obejmuje teraz wybrane formuły CV akrobatycznego, tanecznego, mieszanego i obrotów oraz SB za serię trzech elementów. Trener oznacza rodzaj elementów, kierunek, odbicie, brak chwytu belki i warunki techniczne obrotu. Formuły są sprawdzane według sekcji 12.4 WAG Code of Points 2025–2028. Wyniki pozostają kandydatami: aplikacja nie dolicza CV/SB do D-score, a bezpośredniość, technikę i brak upadku musi potwierdzić D-Jury.
