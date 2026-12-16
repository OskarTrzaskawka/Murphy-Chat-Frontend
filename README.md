# Murphy Chat: frontend

Strona i aplikacja czatu Murphy (Solid.js). Serwer jest w repozytorium `murphy-chat-backend`, tam jest też instrukcja uruchomienia całości.

## Wydanie nowej wersji

1. Zmień `version` w `package.json` i dopisz zmiany na początku [`packages/client/whatsNew.json`](packages/client/whatsNew.json), po angielsku. Pokażą się w ustawieniach, w zakładce „Co nowego”.
2. Wyślij zmiany na GitHuba i poczekaj na zielony znaczek w **Actions**.
3. Na serwerze, w folderze `murphy-chat-backend/server`: `sudo bash update.sh web`. Samo się to nigdy nie dzieje.

Otwarte aplikacje sprawdzają nową wersję co 15 minut i pokazują „Zainstaluj aktualizację”.

## Praca na komputerze

Potrzebny Node 24.

```bash
corepack enable
pnpm install
pnpm --filter solid-livekit-components build
cp packages/client/.env.example packages/client/.env
pnpm --filter client demo   # serwer na niby, w drugim oknie
pnpm --filter client dev    # http://localhost:5173
```

W wersji demo działa każdy e-mail i hasło, a kod przy rejestracji to `123456`.

| Co zmienić | Gdzie |
| --- | --- |
| Nazwa, adresy, linki | `packages/client/components/common/lib/brand.ts` |
| Tłumaczenia | `packages/client/locales`, opis w `README.md` obok |
| Logo, odznaki, dźwięki | `packages/client/scripts/assets_fallback` |
| Kolory | `packages/client/components/ui/themes/murphyPalette.ts` |

Testy: `pnpm --filter client test:unit` i `pnpm --filter client typecheck`.

## Skąd ten kod

Zobacz [NOTICE.md](NOTICE.md). Licencja AGPL-3.0: kod tej wersji musi być publicznie dostępny dla jej użytkowników.
