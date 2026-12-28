# Wdrożenia (Deployments), DNS, Poczta i Crony

Projekt posiada dwa niezależne środowiska uruchomieniowe (produkcyjne na Netlify oraz podstawowe demonstracyjne na GitHub Pages), które różnią się gałęzią źródłową, platformą hostingową oraz wartością pola `"homepage"` w `package.json`.

## 1. Pełna wersja produkcyjna (Netlify)

- **Domena główna**: `https://to-do-list.myprojects.pl`
- **Gałąź źródłowa**: `main`
- **Konfiguracja `package.json`**: `"homepage": ""` (zasoby serwowane bezpośrednio z katalogu głównego `/static/...`)
- **Funkcjonalności**: Pełny stack (React + Netlify Functions `/.netlify/functions/*` + MongoDB + GoTrue Auth + Ably + Cloudinary + Google Drive Backup).
- **Publikacja na Netlify**: Jeśli w projekcie Netlify włączone jest `Auto Publishing Locked`, nowe merge do `main` budują się automatycznie, ale wymagają ręcznego kliknięcia **Publish deploy** w zakładce *Deploys* (chyba że *Auto Publishing* zostanie odblokowane).

### Konfiguracja DNS (Cloudflare – strefa `myprojects.pl`)

Strefa DNS domeny `myprojects.pl` jest zarządzana w **Cloudflare** (`DNS Setup: Full`), a nie w OVH (OVH obsługuje wyłącznie pocztę głównej domeny przez rekordy `MX`/`SPF`).

- Subdomena `to-do-list` (`CNAME`, `DNS only`) wskazuje na właściwy projekt Netlify.
- **Rekordy Resend** (`resend._domainkey` `TXT`, `send` `MX`, `send` `TXT`) muszą istnieć w Cloudflare, aby domena `myprojects.pl` miała w Resend status `Verified`.

### Poczta Netlify Identity (Resend SMTP)

- E-maile autoryzacyjne (rejestracja, reset hasła, zaproszenia, zmiana adresu) wysyłane są przez **Custom SMTP Resend** (`smtp.resend.com`, użytkownik `resend`, nadawca `support@myprojects.pl`).
- Szablony znajdują się w `public/email-templates/` (`invitation.html`, `confirmation.html`, `recovery.html`, `email-change.html`).
- Wymagane: zweryfikowana domena `myprojects.pl` w Resend oraz aktywny klucz API Resend (`Sending access`) ustawiony jako hasło SMTP w **Netlify -> Identity -> Emails -> Outgoing email address**.

### Zadania cykliczne (Netlify Scheduled Functions)

Wszystkie harmonogramy zostały przeniesione z GitHub Actions (które wyłączały się automatycznie po 60 dniach bez commitów) na **Netlify Scheduled Functions**:
- `notification-cron.ts` (`* * * * *`) — wysyłka zaplanowanych powiadomień
- `cleanup-temp-images-cron.ts` (`0 1 * * *`) — czyszczenie tymczasowych zdjęć w Cloudinary
- `cleanup-deleted-tasks-cron.ts` (`0 2 * * *`) — czyszczenie kosza zadań w MongoDB
- `auto-backup-cron.ts` (`0 4 * * *`) — codzienny backup bazy na Google Drive
- `cleanup-orphan-images-cron.ts` (`0 3 * * 0`) — niedzielne czyszczenie osieroconych zdjęć w Cloudinary
- `cleanup-logs-cron.ts` (`30 3 * * 0`) — niedzielne czyszczenie starych logów w MongoDB

Ręczne wywołania z panelu administratora nadal korzystają ze standardowych funkcji HTTP (`cleanup-*.ts`, `backup-auto-upload.ts`).

---

## 2. Podstawowa wersja demonstracyjna (GitHub Pages)

- **Adres URL**: `https://mariuszmmm.github.io/to-do-list-react/`
- **Gałąź źródłowa**: `basic_version` (publikowana za pomocą `gh-pages -d build` na gałąź `gh-pages`)
- **Konfiguracja `package.json` (na `basic_version`)**: `"homepage": "https://mariuszmmm.github.io/to-do-list-react/"`
- **Ustawienia GitHub Pages (`Settings -> Pages`)**:
  - **Source**: `Deploy from a branch` -> `gh-pages` / `/ (root)`
  - **Custom domain**: **MUSI POZOSTAĆ PUSTE** (brak pliku `CNAME` na gałęzi `gh-pages`).

---

## 3. Diagnostyka typowych problemów (Troubleshooting)

1. **`404 There isn't a GitHub Pages site here.` lub biały ekran z błędami `404` na `/to-do-list-react/static/js/...` pod `to-do-list.myprojects.pl`**:
   - **Przyczyna**: Rekord `CNAME` dla `to-do-list` wskazuje na `mariuszmmm.github.io` zamiast na Netlify i/lub w GitHub Pages wpisano `to-do-list.myprojects.pl` w polu *Custom domain*.
   - **Rozwiązanie**: Usunąć *Custom domain* w GitHub Pages (**Remove**) i skierować rekord `CNAME` w Cloudflare na projekt Netlify.
2. **`502 Bad Gateway` na `/data-lists` + `500` na `/auth-ably` + `504` na `/notification-list-scheduled`**:
   - **Przyczyna**: Domena podpięta do niewłaściwego projektu/konta Netlify lub brak zmiennych środowiskowych (`ABLY_API_KEY`, `MONGODB_URI`) w funkcjach Netlify.
   - **Rozwiązanie**: Sprawdzić przypisanie domeny i zmienne środowiskowe w Netlify, a po przełączeniu projektu przelogować się w aplikacji.
3. **`500 Error recovering user` przy resecie hasła / rejestracji**:
   - **Przyczyna**: Domena `myprojects.pl` ma status `Failed` w Resend (brak rekordów DNS w Cloudflare) lub brakuje aktywnego klucza API w Resend / nieaktualne hasło SMTP w Netlify Identity.
   - **Rozwiązanie**: Zweryfikować domenę w Resend przez DNS Cloudflare, wygenerować klucz API i zapisać go w **Netlify -> Identity -> Emails**.
