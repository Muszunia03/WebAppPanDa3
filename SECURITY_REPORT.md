# Raport z kontroli bezpieczeństwa — WebAppPanDa3

- **Data analizy:** 2026-12-03
- **Środowisko:** Python 3.14.5
- **Wykorzystane narzędzia:**
  - Bandit `1.9.4` (analiza statyczna kodu — SAST)
  - pip-audit `2.10.1` (analiza zależności — SCA)
- **Zakres skanowania:**
  - kod źródłowy aplikacji: `WebAppPanDa3/app` (468 linii kodu, 0 pominiętych plików, 0 wyciszeń `#nosec`)
  - zależności projektu: `requirements.txt`

## Zestawienie zgłoszeń

| Narzędzie | Identyfikator | Miejsce występowania | Opis ryzyka | Podjęta decyzja | Sposób weryfikacji |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Bandit (`1.9.4`) | Brak zgłoszeń | `WebAppPanDa3/app` (468 linii kodu) | Nie wykryto podatności (High: 0, Medium: 0, Low: 0). Nie zastosowano wyciszeń `#nosec`. | Brak wymaganych poprawek w kodzie aplikacji. | Ponowne uruchomienie `bandit -r WebAppPanDa3/app` lokalnie oraz w pipeline CI (GitHub Actions — job `security`). |
| pip-audit (`2.10.1`) | Brak zgłoszeń | `requirements.txt` | Nie wykryto znanych luk bezpieczeństwa (CVE/GHSA) w zainstalowanych zależnościach. | Brak wymaganych aktualizacji bibliotek. | Ponowne uruchomienie `pip-audit -r requirements.txt` lokalnie oraz w pipeline CI (GitHub Actions — job `security`). |

## Uwagi dotyczące zakresu i wyciszeń

- Nie wyciszono żadnych reguł ani ostrzeżeń globalnie ani lokalnie (`Total lines skipped (#nosec): 0`).
- Analiza Bandit w pipeline CI obejmuje katalog z kodem produkcyjnym aplikacji (`WebAppPanDa3/app`). Katalog `WebAppPanDa3/tests` zawiera wyłącznie testy automatyczne (korzystające m.in. z instrukcji `assert` oraz przykładowych haseł testowych w fixture'ach), dlatego nie jest objęty skanowaniem produkcyjnym.

## Logi z uruchomienia narzędzi

### Bandit (`bandit -r WebAppPanDa3/app`)

```text
Run started:2026-12-03 13:23:07.142958+00:00

Test results:
        No issues identified.

Code scanned:
        Total lines of code: 468
        Total lines skipped (#nosec): 0

Run metrics:
        Total issues (by severity):
                Undefined: 0
                Low: 0
                Medium: 0
                High: 0
        Total issues (by confidence):
                Undefined: 0
                Low: 0
                Medium: 0
                High: 0
Files skipped (0):
```

### pip-audit (`pip-audit -r requirements.txt`)

```text
No known vulnerabilities found
```