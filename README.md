# FIG WAG — prototyp PWA

Pierwszy demonstracyjny prototyp polskiej aplikacji dla trenerów gimnastyki sportowej kobiet (WAG).

## Funkcje
- cztery przyrządy WAG: Vault, Uneven Bars, Balance Beam i Floor;
- wyszukiwanie i filtrowanie przykładowych rekordów;
- karty demonstracyjne elementów;
- poglądowy kalkulator D + E − potrącenia neutralne;
- odnośniki do oficjalnych źródeł World Gymnastics;
- manifest PWA, service worker i workflow GitHub Pages.

## Ważne
Wpisy w `app.js` są wyłącznie przykładowymi rekordami interfejsu. Nie są oficjalną, kompletną ani zweryfikowaną bazą FIG. Nie używać ich do planowania układów ani sędziowania.

## Publikacja
Otwórz **Settings → Pages**, a następnie ustaw **Build and deployment → Source → GitHub Actions**. Workflow uruchomi się po wypchnięciu zmian na gałąź main.

Docelowy adres: https://gekusek30-dotcom.github.io/fig-wag-app/

## Zaimportowane dane FIG

- `data/catalog-index.json` — oficjalny indeks grup/kategorii dla VT, UB, BB i FX.
- `data/vault.json` — 51 zweryfikowanych wpisów skoków z grup 1–3, z numerem katalogowym, opisem, wartością i stroną źródłową.
- Zakres importu VT jest częściowy: grupy 4–5 oraz pozostałe wpisy wymagają dalszego importu.
- Wpisy w plikach danych nie oznaczają jeszcze, że katalog jest w pełni podłączony do interfejsu.

## Fundament zweryfikowanej bazy

- `data/schema.json` — schemat rekordu elementu FIG z pochodzeniem i statusem weryfikacji.
- `docs/source-register.md` — oficjalne źródła FIG i zakres tabel w edycji 2025–2028.
- `docs/data-model.md` — zasady modelowania katalogu i silnika punktacji.

Pełny katalog nie został jeszcze zaimportowany. Do czasu weryfikacji rekordy demonstracyjne pozostają nieoficjalne.

## Kolejne etapy
1. Weryfikacja pełnego katalogu z aktualnym Code of Points WAG i Tables of Elements FIG.
2. Model danych z numerem katalogowym, grupą, wartością, opisem i źródłem.
3. Pełne reguły D-score, wymagań kompozycyjnych, połączeń, bonusów i potrąceń.
4. Ulubione, notatki trenerskie, multimedia, aktualności i testy eksperckie.


<!-- deployment retry: 2026-12-19T19:53:32.812Z -->
