# Model danych katalogu FIG WAG

## Założenia

- Cztery kody przyrządów: `VT`, `UB`, `BB`, `FX`.
- Numer katalogowy FIG jest tekstem, aby zachować zapis z zerami i kropkami.
- Oficjalny tekst angielski pozostaje polem podstawowym; polski opis jest warstwą pomocniczą.
- Wartość trudności jest oddzielona od grupy trudności.
- VT nie jest modelowany jak element z grupą A–I: jego wartość pochodzi z tabeli skoków.
- Każdy rekord przechowuje dokument, edycję, stronę, URL i datę weryfikacji.
- Tylko rekordy ze statusem `verified` mogą zasilać kalkulator.

## Plik schematu

`data/schema.json` definiuje kontrakt rekordu możliwy do walidacji.

## Etapy implementacji

1. Import pełnych tabel katalogowych z PDF FIG, z kontrolą numerów, wartości i stron.
2. Wyszukiwarka po numerze, nazwie, przyrządzie, kategorii i wartości.
3. Karta elementu: oficjalny opis, polskie objaśnienie, kryteria techniczne i źródło.
4. Silnik D-score osobny dla VT oraz UB/BB/FX, oparty na regułach odpowiedniego wydania Code of Points.
5. Testy regresyjne na przykładach punktacji z dokumentu FIG.

## Bezpieczeństwo merytoryczne

Nie wyliczać D-score z samej sumy wartości elementów. Dla UB, BB i FX Code of Points uwzględnia m.in. najwyższe wartości trudności, wymagania kompozycyjne, wartość połączeń i bonusy; szczegóły zależą od przyrządu i aktualnych reguł. Kalkulator w prototypie pozostaje demonstracyjny.
