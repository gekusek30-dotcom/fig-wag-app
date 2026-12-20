# Model danych katalogu FIG WAG

## Założenia

- Cztery kody przyrządów: `VT`, `UB`, `BB`, `FX`.
- Dane są przechowywane w plikach JSON podzielonych według przyrządu i kategorii katalogowych.
- Każdy plik opisuje wydanie Code of Points, przyrząd, źródło oraz tablicę elementów.
- Numer katalogowy FIG jest tekstem, aby zachować zapis z zerami i kropkami.
- Oficjalny tekst angielski pozostaje polem podstawowym; polski opis jest warstwą pomocniczą.
- Wartość trudności jest oddzielona od grupy trudności.
- VT nie jest modelowany jak element z grupą A–I: jego wartość pochodzi z tabeli skoków.
- Każdy element przechowuje własne źródło, numer strony i status weryfikacji.
- Tylko rekordy ze statusem `verified` są ładowane do aplikacji.

## Struktura pliku i schemat

`data/schema.json` opisuje strukturę całego pliku katalogowego, a nie pojedynczy element. Na poziomie głównym znajdują się:

- `edition` — wydanie przepisów,
- `apparatus` — kod przyrządu,
- `source` — źródło przypisane do pliku,
- `elements` — tablica rekordów elementów.

Każdy element zawiera identyfikator `id`, numer `catalogNumber`, oficjalną nazwę `name`, polskie objaśnienie `namePl`, źródło `source` i status `status`. Zależnie od przyrządu i tabeli mogą występować m.in. `difficultyValue`, `difficultyGroup`, `group`, `categoryNumber`, `categoryName`, `elementType`, `technicalCriteria` i `notes`. Pole `apparatus` może być także zapisane przy elemencie, ale nie jest wymagane, gdy przyrząd wynika z poziomu pliku.

## Walidacja

Skrypt `scripts/validate-data.mjs` uruchamiany przed publikacją sprawdza poprawność składni JSON, zgodność list plików aplikacji i service workera, unikalność identyfikatorów i numerów katalogowych, status weryfikacji, wymagane dane źródłowe oraz spójność grup i wartości trudności. Workflow sprawdza również składnię JavaScript.

Walidacja nie zastępuje eksperckiego porównania każdej pozycji z aktualnym dokumentem FIG. Nie oznacza też, że zaimportowany wybór jest pełnym katalogiem.

## Stan aplikacji

Konfigurator zapisuje kolejność elementów i oznaczenia połączeń między sąsiednimi pozycjami. Oznaczenie połączenia jest obecnie wyłącznie notatką planistyczną — nie oznacza automatycznego uznania CV ani SB i nie wpływa na częściowy wynik D.

Wdrożone funkcje obejmują wyszukiwanie po numerze FIG, nazwie angielskiej, polskim objaśnieniu, przyrządzie, kategorii, grupie i wartości trudności, filtrowanie katalogu oraz szczegółowe karty elementów z informacjami i źródłami. Działają również lokalne ulubione i notatki trenerskie.

## Braki modelu potrzebne do pełnych reguł

- Katalog nie zawiera zweryfikowanego pola `root skill`. Aplikacja nie zgaduje go z numeru kategorii. W konfiguratorze UB trener ręcznie opisuje wejście, kierunek obrotu i chwyt; na tej podstawie aplikacja grupuje korzenie, liczy chronologicznie maksymalnie trzy elementy z danego korzenia i uwzględnia wyjątki FIG dla kipów, giantów oraz castów do stania na rękach. To kontrola oparta na deklaracji trenera, nie automatyczna klasyfikacja elementów.
- Model nie opisuje jeszcze pełnych właściwości połączeń: rodzaju połączenia, relacji między elementami, warunków technicznych i reguł zależnych od przyrządu. Samo zaznaczenie połączenia nie wystarcza do naliczenia CV/SB.
- Na FX trener ręcznie wskazuje element DMT. Aplikacja nie modeluje jeszcze przebiegu ani liczby linii akrobatycznych.

## Dalszy rozwój

1. Systematyczne rozszerzanie katalogu o kolejne zweryfikowane elementy i warianty ze wszystkich przyrządów.
2. Uzupełnienie katalogu o zweryfikowane metadane root skill i jawny model połączeń, aby ograniczyć ręczne oznaczenia trenera.
3. Pełna implementacja CV/SB i reguł powtórzeń, z testami przykładów FIG.
4. Testy eksperckie zgodności danych i punktacji z aktualnymi dokumentami FIG.
5. Multimedia, materiały szkoleniowe i aktualności FIG.

## Bezpieczeństwo merytoryczne

Nie wyliczać D-score z samej sumy wartości elementów. Na UB, BB i FX liczy się maksymalnie osiem najwyższych DV, z obowiązkowym zeskokiem; na BB i FX w ośmiu elementach muszą znaleźć się co najmniej 3 elementy taneczne, 3 akrobatyczne i 2 opcjonalne. Dochodzą CR, CV oraz zależne od przyrządu bonusy. Konfigurator pokazuje częściową sumę DV + ręcznie potwierdzone CR. Audyt CV/SB wskazuje wybrane kandydatury na UB, BB i FX na podstawie ręcznych deklaracji trenera; nie dodaje tych wartości do D-score. Nie kontroluje jeszcze wszystkich ograniczeń powtórzeń. Na UB limit trzech elementów z tego samego root skill jest kontrolowany na podstawie ręcznych oznaczeń wejścia, kierunku i chwytu; na FX ręcznie oznaczany jest najwyższy DV z ostatniej liczonej linii akrobatycznej.


## Ochrona przed powtórzeniem tego samego elementu

Konfigurator zachowuje kolejne wykonania tego samego identyfikatora FIG w sekwencji, ale tylko pierwsze chronologiczne wystąpienie otrzymuje DV. Każde następne jest oznaczone jako „POWTÓRZENIE — 0 DV”. Jest to zgodne z zasadą WAG Code of Points 2025–2028, pkt 7.2.1 b. Ta kontrola dotyczy identycznego ID; nie zastępuje pełnego modelu różnych elementów z tej samej komórki tabeli ani pozostałych reguł powtórzeń.


## Powtórzenia elementów w sekwencji

Konfigurator zachowuje powtórzenia tego samego ID jako kolejne wykonania w układzie, ale tylko pierwsze chronologiczne wystąpienie otrzymuje DV. Każde następne jest widocznie oznaczone jako „POWTÓRZENIE — 0 DV”. Jest to zgodne z WAG Code of Points 2025–2028, pkt 7.2.1 b. Reguły CV są odrębne: powtórzenia elementów akrobatycznych na BB/FX i elementów na UB mogą być dopuszczalne w określonych ramach połączenia, a taneczne mają osobne ograniczenia. Obecny konfigurator nie wylicza CV, więc samo oznaczenie połączenia nie nadaje punktów.


## Audyt CV/SB w konfiguratorze

Audyt wskazuje kandydatów do wybranych formuł, ale nie przyznaje punktów i nie dodaje CV/SB do podglądu D. Metadane połączeń są deklarowane przez trenera i wymagają potwierdzenia przez D-Jury.

- UB: wybrane formuły D+D, E+E, F+D oraz D w locie + C lub trudniejsze na HB; wymagane są właściwe cechy lotu/obrotu, kierunek transferu, położenie na HB, bezpośredniość i brak pustego lub pośredniego wymachu.
- BB: wybrane akrobatyczne, taneczne, mieszane i obrotowe CV oraz SB za serie trzech elementów. Audyt wymaga ręcznego potwierdzenia braku chwytu belki, odbicia w akrobatycznym CV i techniki obrotów.
- FX: wybrane bezpośrednie i pośrednie formuły akrobatyczne, mieszane i obrotów oraz kandydat DMT Bonus. Połączenia pośrednie są dozwolone tylko w seriach akrobatycznych. DMT Bonus wymaga ponad dwóch linii akrobatycznych; kontrola wymaga oznaczenia ról, numerów linii i zeskoku.
