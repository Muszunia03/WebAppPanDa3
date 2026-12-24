# PanDa3

## Członkowie zespołu

- Dawid Widawski
- Mikołaj Mach

## Wybrany język

Python (framework Flask, baza danych SQLite)

## Krótki opis

- **Jaki problem rozwiązuje aplikacja?** Rozwiązuje problem rozproszonej, łatwej do zgubienia papierowej dokumentacji medycznej zwierząt domowych (książeczki, wyniki badań) oraz braku bezpiecznego, w pełni kontrolowanego sposobu jej udostępniania lekarzom weterynarii.
- **Kto będzie z niej korzystał?** Właściciele zwierząt domowych oraz lekarze weterynarii.
- **Dlaczego aplikacja jest potrzebna?** Pozwala zgromadzić całą historię zdrowotną zwierzęcia w jednym, centralnym miejscu. Zapewnia właścicielowi wyłączną decyzyjność w kwestii tego, który lekarz i przez jaki czas ma wgląd w dane jego pupila.
- **Jaką podstawową czynność umożliwia?** Umożliwia dodanie profilu zwierzęcia, bezpieczne wgranie dokumentacji medycznej i wygenerowanie kodu dostępu, który pozwala wybranemu weterynarzowi na odczyt teczki oraz dodanie nowego wpisu z diagnozą.

## Funkcje aplikacji

**Konto**

- Rejestracja i logowanie z wyborem roli: właściciel lub weterynarz (weterynarz podaje numer PWZ).
- Wylogowanie.

**Właściciel zwierzęcia**

- Dodawanie zwierząt (imię, gatunek, opcjonalne zdjęcie), edycja danych i usuwanie wraz z powiązanymi plikami.
- Wgrywanie dokumentów medycznych (PDF, JPG, PNG, do 5 MB), pobieranie i usuwanie.
- Generowanie kodów dostępu dla weterynarza (ważność 1 godzina, 24 godziny lub 7 dni) oraz ich ręczne odwoływanie.
- Podgląd historii medycznej zwierzęcia.

**Weterynarz**

- Wpisanie kodu otrzymanego od właściciela i wgląd w kartotekę zwierzęcia.
- Pobieranie dokumentów zwierzęcia.
- Dodawanie wpisów medycznych (diagnoza, waga, temperatura).

## Zabezpieczenia

- Hasła są przechowywane wyłącznie jako hash (scrypt), nigdy jawnym tekstem.
- Wymagania hasła: 8–128 znaków, co najmniej jedna litera i jedna cyfra.
- Kontrola dostępu: użytkownik widzi i modyfikuje tylko swoje zasoby, a weterynarz ma dostęp wyłącznie do zwierzęcia, dla którego ma ważny kod.
- Ochrona CSRF we wszystkich formularzach, wylogowanie tylko metodą POST.
- Limit prób: 5 logowań na minutę, 10 użyć kodu dostępu na minutę.
- Walidacja danych po stronie serwera (puste pola, długości, format e-mail i numeru PWZ, zakresy wagi i temperatury).
- Walidacja plików: dozwolone rozszerzenia, zgodność zawartości z rozszerzeniem (sygnatura), limit 5 MB, losowe nazwy plików na dysku.
- Ciasteczka sesji z flagami `HttpOnly` i `SameSite`, sesja wygasa po 30 minutach.
- Nagłówki bezpieczeństwa HTTP: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Dane poufne w pliku `.env`, nie w kodzie.

## Wymagania środowiskowe

- Python 3.10 lub nowszy
- pip (menedżer pakietów Pythona)
- git (do pobrania repozytorium)

Wszystkie wymagane biblioteki wraz z wersjami znajdują się w pliku `requirements.txt`.

## Instalacja

1. Pobierz repozytorium i wejdź do jego katalogu:

   ```bash
   git clone [https://github.com/Muszunia03/WebAppPanDa3.git](https://github.com/Muszunia03/WebAppPanDa3.git)
   cd WebAppPanDa3
   ```

2. Utwórz i aktywuj wirtualne środowisko:

   ```bash
   python -m venv .venv

   # Windows (PowerShell)
   .venv\Scripts\Activate.ps1

   # Linux / macOS
   source .venv/bin/activate
   ```

3. Zainstaluj zależności:

   ```bash
   pip install -r requirements.txt
   ```

4. (Opcjonalnie) Skopiuj plik z przykładową konfiguracją i ustaw własne wartości:

   ```bash
   # Windows (PowerShell)
   copy .env.example .env

   # Linux / macOS
   cp .env.example .env
   ```

   Aplikacja uruchomi się także bez pliku `.env`. Wtedy używa wartości domyślnych, a klucz sesji jest generowany losowo przy każdym starcie (po restarcie trzeba zalogować się ponownie).

## Konfiguracja (plik `.env`)

Plik `.env` nie jest przechowywany w repozytorium. Szablon znajduje się w `.env.example`.

| Zmienna | Opis | Domyślnie |
| --- | --- | --- |
| `SECRET_KEY` | klucz do podpisywania sesji | losowy przy starcie |
| `DATABASE_URI` | adres bazy danych | `sqlite:///panda3.db` |
| `SESSION_COOKIE_SECURE` | `True` przy działaniu przez HTTPS | `False` |
| `HOST` | adres, na którym działa serwer | `127.0.0.1` |
| `PORT` | port serwera | `5000` |
| `DEBUG` | tryb debugowania (nie włączać na produkcji) | `False` |

## Uruchomienie

Aplikację uruchamia jedno polecenie (z katalogu głównego projektu):

```bash
python WebAppPanDa3/app/main.py
```

Baza danych i wszystkie tabele tworzą się automatycznie przy starcie, nie trzeba nic tworzyć ręcznie. Plik bazy powstaje w katalogu `WebAppPanDa3/app/instance/`.

## Adres aplikacji

http://127.0.0.1:5000

## Baza danych

Baza SQLite, tabele powiązane relacją po identyfikatorze użytkownika:

| Tabela | Opis | Relacje |
| --- | --- | --- |
| `user` | konta (imię, nazwisko, e-mail, hash hasła, rola, numer PWZ) | — |
| `pet` | zwierzęta | `owner_id` → `user.id` |
| `document` | wgrane dokumenty | `pet_id` → `pet.id` |
| `medical_record` | wpisy medyczne | `pet_id` → `pet.id`, `vet_id` → `user.id` |
| `access_code` | kody dostępu z datą wygaśnięcia | `pet_id` → `pet.id` |

## Endpointy

### `GET /health`

Sprawdza, czy aplikacja jest uruchomiona. Endpoint jest dostępny bez logowania.

- **Kod odpowiedzi:** `200 OK`
- **Odpowiedź (JSON):**

  ```json
  {
    "status": "ok"
  }
  ```

### Pozostałe trasy

| Metoda | Adres | Dostęp |
| --- | --- | --- |
| GET | `/` | publiczny |
| GET, POST | `/register`, `/login` | publiczny |
| POST | `/logout` | zalogowany |
| GET | `/dashboard` | zalogowany |
| POST | `/add_pet`, `/edit_pet/<id>`, `/delete_pet/<id>` | właściciel zwierzęcia |
| GET, POST | `/pet/<id>` (podgląd, wgranie dokumentu) | właściciel zwierzęcia |
| GET | `/download/<id>` | właściciel dokumentu |
| POST | `/delete_document/<id>` | właściciel dokumentu |
| POST | `/generate_code/<id>`, `/revoke_code/<id>` | właściciel zwierzęcia |
| POST | `/vet/access` | weterynarz |
| GET | `/vet/pet/<kod>`, `/vet/download/<kod>/<id>` | weterynarz z ważnym kodem |
| POST | `/vet/add_record/<kod>` | weterynarz z ważnym kodem |

Formularze (POST) wymagają tokenu CSRF, więc najwygodniej korzystać z aplikacji w przeglądarce.

## Kody odpowiedzi

| Kod | Znaczenie |
| --- | --- |
| 200 | sukces |
| 302 | przekierowanie (np. po zapisie formularza, niezalogowany użytkownik trafia na `/login`) |
| 400 | błędne dane (walidacja, brak tokenu CSRF) |
| 401 | błędny e-mail lub hasło |
| 403 | brak uprawnień (cudzy zasób, zła rola, nieważny kod) |
| 404 | nie znaleziono zasobu |
| 409 | e-mail jest już zarejestrowany |
| 413 | plik większy niż 5 MB |
| 429 | zbyt wiele prób |
| 500 | błąd serwera |

## Przykładowe żądania

Sprawdzenie statusu aplikacji.

Linux / macOS:

```bash
curl -i [http://127.0.0.1:5000/health](http://127.0.0.1:5000/health)
```

Windows (PowerShell), w którym `curl` jest aliasem innego polecenia, więc trzeba użyć `curl.exe`:

```powershell
curl.exe -i [http://127.0.0.1:5000/health](http://127.0.0.1:5000/health)
```

Przykładowa odpowiedź:

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"ok"}
```

Dostęp do panelu bez logowania (przekierowanie na stronę logowania):

```bash
curl -i [http://127.0.0.1:5000/dashboard](http://127.0.0.1:5000/dashboard)
```

```http
HTTP/1.1 302 FOUND
Location: /login?next=%2Fdashboard
```

Nieistniejąca strona:

```bash
curl -i [http://127.0.0.1:5000/nie-ma-takiej-strony](http://127.0.0.1:5000/nie-ma-takiej-strony)
```

```http
HTTP/1.1 404 NOT FOUND

Nie znaleziono strony.
```

## Szybki test ręczny w przeglądarce

1. Otwórz http://127.0.0.1:5000/register i załóż dwa konta: właściciela (np. `jan.kowalski@example.com`, hasło `Panda12345`) oraz weterynarza (np. `anna.nowak@example.com`, hasło `Weterynarz123`, numer PWZ `1234567`).
2. Zaloguj się jako właściciel, dodaj zwierzę, wgraj dokument PDF i wygeneruj kod dostępu.
3. Wyloguj się, zaloguj jako weterynarz, wpisz kod, pobierz dokument i dodaj wpis medyczny.
4. Zaloguj się ponownie jako właściciel i sprawdź, że wpis jest widoczny w historii.

## Struktura projektu

```text
.github/workflows/ci.yml   konfiguracja pipeline'u CI (testy + bezpieczeństwo + Docker/Trivy)
WebAppPanDa3/app/          kod aplikacji (main.py, templates/, static/)
WebAppPanDa3/tests/        testy automatyczne (pytest)
Dockerfile                 wieloetapowa instrukcja budowania obrazu kontenera
compose.yaml               konfiguracja uruchomienia i utwardzenia kontenera
.dockerignore              pliki wykluczone z kontekstu budowania obrazu
.env.example               szablon konfiguracji
.gitignore                 pliki wykluczone z repozytorium
requirements.txt           zależności aplikacji wraz z wersjami
requirements-security.txt  narzędzia kontroli bezpieczeństwa wraz z wersjami
SECURITY_REPORT.md         raport z kontroli bezpieczeństwa
README.md                  dokumentacja
```

## Testy

Narzędzie: **pytest** (Python). Testy znajdują się w katalogu `WebAppPanDa3/tests/`.

Uruchomienie wszystkich testów jednym poleceniem (z katalogu głównego projektu, przy aktywnym środowisku wirtualnym):

```bash
python -m pytest
```

Testy nie wymagają pliku `.env`, ręcznej interakcji ani internetu. Działają na bazie SQLite w pamięci i na tymczasowych folderach, a każdy test sam tworzy potrzebne dane, więc można je uruchamiać w dowolnej kolejności.

### Zakres testów

| Plik | Zakres |
| --- | --- |
| `WebAppPanDa3/tests/test_unit_registration.py` | 4 testy jednostkowe: walidacja rejestracji (dane poprawne, błędny e-mail, hasło bez cyfry, weterynarz bez PWZ) |
| `WebAppPanDa3/tests/test_unit_uploads_and_codes.py` | 4 testy jednostkowe: walidacja plików (poprawny PDF, tekst udający PDF) i kody dostępu (ważny, wygasły) |
| `WebAppPanDa3/tests/test_integration.py` | 5 testów integracyjnych: rejestracja i logowanie, zarządzanie zwierzakiem, dokumenty, przepływ weterynarza z kodem, odwołanie kodu |
| `WebAppPanDa3/tests/test_security.py` | scenariusze bezpieczeństwa: dostęp do cudzych zasobów (403), złośliwe pliki, brak tokenu CSRF |
| `WebAppPanDa3/tests/test_health.py` | test endpointu `/health` (kod 200 i `{"status": "ok"}`) |

## Kontrola bezpieczeństwa

W projekcie wdrożono statyczną analizę kodu pod kątem bezpieczeństwa (SAST) oraz skanowanie zewnętrznych bibliotek (SCA).

### Wykorzystane narzędzia

- **Bandit (`1.9.4`)** – linter bezpieczeństwa dla Pythona, wykrywający niebezpieczne konstrukcje w kodzie, słabą kryptografię, wycieki sekretów i błędne konfiguracje.
- **pip-audit (`2.10.1`)** – narzędzie SCA sprawdzające zewnętrzne zależności z `requirements.txt` w bazach znanych podatności (CVE/GHSA).

Wersje narzędzi zapisano w pliku `requirements-security.txt`.

### Co jest analizowane

- **Kod źródłowy aplikacji (`WebAppPanDa3/app`)** – skanowany narzędziem Bandit. Katalog z testami (`WebAppPanDa3/tests`) jest wyłączony ze skanowania produkcyjnego ze względu na użycie `assert` oraz danych testowych w fixture'ach.
- **Zależności projektu (`requirements.txt`)** – skanowane narzędziem `pip-audit` pod kątem znanych luk bezpieczeństwa.

### Jak uruchomić analizy lokalnie

Z katalogu głównego projektu, przy aktywnym środowisku wirtualnym:

1. Zainstaluj narzędzia bezpieczeństwa:

   ```bash
   pip install -r requirements-security.txt
   ```

2. Uruchom analizę kodu (Bandit):

   ```bash
   bandit -r WebAppPanDa3/app
   ```

3. Uruchom skanowanie zależności (pip-audit):

   ```bash
   pip-audit -r requirements.txt
   ```

### Kiedy narzędzia uruchamiają się w CI

Oba narzędzia są zintegrowane z pipeline'em GitHub Actions (`.github/workflows/ci.yml`) w osobnym zadaniu `security` i uruchamiają się automatycznie przy każdym zdarzeniu `push` oraz `pull_request`. Wykrycie podatności w kodzie lub zależnościach kończy pipeline błędem.

- Na osobnej gałęzi (`test-security-ci`) wprowadzono tymczasową podatność w kodzie (wywołanie `eval` w `WebAppPanDa3/app/main.py`). Pipeline uruchomił się automatycznie — testy `pytest` przeszły, a zadanie `security` wykryło problem (`B307`) i zakończyło się błędem. Gałąź testowa została usunięta i nie trafiła do głównej gałęzi.

## Ciągła integracja (CI)

![CI](https://github.com/Muszunia03/WebAppPanDa3/actions/workflows/ci.yml/badge.svg)

Narzędzie: **GitHub Actions**. Plik konfiguracyjny: `.github/workflows/ci.yml`.

Pipeline uruchamia się automatycznie po każdym `push` i każdym `pull request`. Działa na runnerze `ubuntu-latest` i wykonuje trzy zadania (dwa pierwsze równolegle, trzecie po ich przejściu):

1. **Testy (`pytest`)** – pobiera kod (`actions/checkout`), instaluje Pythona 3.14 (`actions/setup-python`) i zależności z `requirements.txt`, a następnie uruchamia `python -m pytest`.
2. **Kontrola bezpieczeństwa (`Bandit + pip-audit`)** – pobiera kod, instaluje narzędzia z `requirements-security.txt`, uruchamia analizę kodu `bandit -r WebAppPanDa3/app` oraz skanowanie zależności `pip-audit -r requirements.txt`.
3. **Kontener Docker (`build + Trivy + smoke test`)** – uruchamiany po przejściu `tests` i `security`; waliduje `compose.yaml`, buduje obraz `panda3:local`, uruchamia skanowanie **Trivy** (`0.77.0` — najpierw pełny raport informacyjny, następnie bramkę blokującą naprawialne podatności `HIGH`/`CRITICAL`), uruchamia kontener oraz weryfikuje odpowiedź `/health` i działanie bez uprawnień roota (UID `10001`), a na końcu wypisuje logi i usuwa środowisko testowe (`docker compose down -v`).

Wynik widać w zakładce **Actions** oraz przy commicie i pull requeście: zielony znacznik, gdy wszystkie testy, skany i weryfikacja kontenera przechodzą, czerwony krzyżyk, gdy którekolwiek zadanie wykryje błąd lub podatność. Kod, przy którym pipeline kończy się błędem, nie powinien być scalany do głównej gałęzi.

### Jak sprawdzono działanie

- Po `push` z poprawnym kodem pipeline kończy się powodzeniem (17 testów przechodzi).
- Pull request z poprawnym kodem również uruchamia pipeline i kończy się powodzeniem.
- Na osobnej gałęzi wprowadzono tymczasowy błąd (zmieniona odpowiedź endpointu `/health`). Pipeline uruchomił się automatycznie i wykrył błąd (test endpointu nie przeszedł). Gałąź z błędem została usunięta i nie trafiła do głównej gałęzi.

## Konteneryzacja (Docker)

Aplikacja jest spakowana do wieloetapowego obrazu Docker opartego na `python:3.14-slim` (`Dockerfile`) i uruchamiana przez Docker Compose (`compose.yaml`). W warstwie uruchomieniowej usunięto narzędzia pakietowania (`pip`, `ensurepip`), które nie są potrzebne do działania aplikacji.

### Zabezpieczenia kontenera

- uruchamianie bez uprawnień administratora (`appuser`, UID/GID `10001`),
- zrzucenie uprawnień jądra (`cap_drop: ALL`) i blokada eskalacji (`no-new-privileges:true`),
- system plików tylko do odczytu (`read_only: true`) z katalogiem tymczasowym `tmpfs` (`/tmp`),
- trwałe nazwane wolumeny wyłącznie dla danych aplikacji (`panda3_instance`, `panda3_uploads`, `panda3_avatars`),
- limity zasobów: `0.5` CPU, `256 MB` RAM oraz maksymalnie `64` procesy (`pids_limit: 64`),
- mapowanie portu wyłącznie na interfejs lokalny hosta (`127.0.0.1:5000:5000`).

### Skaner bezpieczeństwa kontenera

Do skanowania zbudowanego obrazu wykorzystywany jest **Trivy** (`aquasec/trivy:0.77.0`). W pipeline CI wykonywane są dwa kroki:

1. Pełny raport informacyjny dla poziomów `HIGH` i `CRITICAL` (`--exit-code 0`).
2. Bramka bezpieczeństwa z flagami `--exit-code 1 --ignore-unfixed --severity HIGH,CRITICAL`, która zatrzymuje pipeline przy wykryciu naprawialnych podatności.

Uzasadnienie flagi `--ignore-unfixed`: na dzień 24.12.2026 wszystkie wykryte w `debian 13.8` zgłoszenia `HIGH` (53 wpisy / 16 unikalnych CVE, 0 `CRITICAL`) nie miały jeszcze opublikowanej poprawki (`Fixed Version`), a pakiety Pythona w `/opt/venv` nie wykazały żadnych podatności (wcześniejsze zgłoszenie `CVE-2025-47273` dla `setuptools` zniknęło po usunięciu `pip` i `ensurepip` z obrazu uruchomieniowego). Pełna lista pozostaje widoczna w kroku informacyjnym CI, a ryzyko ograniczają zabezpieczenia uruchomieniowe kontenera.

Lokalne uruchomienie skanu:

```bash
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.77.0 image --exit-code 1 --ignore-unfixed --severity HIGH,CRITICAL --no-progress panda3:local
```

### Jak uruchomić kontener

Z głównego katalogu repozytorium (przy uruchomionym Docker Engine / Docker Desktop):

```bash
docker compose up --build -d
```

Aby zatrzymać kontener (z zachowaniem danych w wolumenach):

```bash
docker compose down
```

Aby usunąć również dane w wolumenach, użyj `docker compose down -v`. Aby utrzymać sesje użytkowników po restarcie kontenera, ustaw własny `SECRET_KEY` w pliku `.env` obok `compose.yaml`.

### Dostęp do aplikacji w kontenerze

- Interfejs webowy: http://127.0.0.1:5000
- Endpoint kontrolny: http://127.0.0.1:5000/health
- Podgląd logów: `docker compose logs -f`