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

Wdrożone funkcje obejmują wyszukiwanie po numerze FIG, nazwie angielskiej, polskim objaśnieniu, przyrządzie, kategorii, grupie i wartości trudności, filtrowanie katalogu oraz szczegółowe karty elementów z informacjami i źródłami. Działają również lokalne ulubione i notatki trenerskie.

## Dalszy rozwój

1. Systematyczne rozszerzanie katalogu o kolejne zweryfikowane elementy i warianty ze wszystkich przyrządów.
2. Pełna implementacja CV/SB i reguł powtórzeń root skill, z testami przykładów FIG.
3. Testy eksperckie zgodności danych i punktacji z aktualnymi dokumentami FIG.
4. Multimedia, materiały szkoleniowe i aktualności FIG.

## Bezpieczeństwo merytoryczne

Nie wyliczać D-score z samej sumy wartości elementów. Na UB, BB i FX liczy się maksymalnie osiem najwyższych DV, z obowiązkowym zeskokiem; na BB i FX w ośmiu elementach muszą znaleźć się co najmniej 3 elementy taneczne, 3 akrobatyczne i 2 opcjonalne. Dochodzą CR, CV oraz zależne od przyrządu bonusy. Konfigurator w obecnym etapie pokazuje częściową sumę DV + ręcznie potwierdzone CR. Nie nalicza CV/SB i nie kontroluje jeszcze wszystkich ograniczeń powtórzeń. Na UB pozostaje do wdrożenia limit trzech elementów z tego samego root skill; na FX ręcznie oznaczany jest najwyższy DV z ostatniej liczonej linii akrobatycznej.
