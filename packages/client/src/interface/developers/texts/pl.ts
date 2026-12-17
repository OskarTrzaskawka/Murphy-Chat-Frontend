import type { Documentation } from "../types";

export default {
  title: "Zbuduj bota na Murphy Chat",
  intro:
    "Bot to konto, którym steruje Twój program. Może odpowiadać na komendy, grać muzykę, pilnować porządku na serwerze i robić wszystko to, co zwykłe konto.",
  contents: "Spis treści",
  copy: "Kopiuj",
  copied: "Skopiowano",
  create: "Stwórz bota",
  sections: [
    {
      id: "start",
      title: "Pierwszy bot w pięć minut",
      blocks: [
        {
          steps: [
            "Otwórz Ustawienia, potem Moje boty, i kliknij Stwórz bota.",
            "Kliknij Skopiuj token. Token to hasło Twojego bota.",
            "Zapisz kod poniżej jako `bot.mjs` i uruchom go tak, jak pokazano.",
            "Otwórz bota w ustawieniach, kliknij Zaproś bota i wybierz serwer. Musisz mieć uprawnienie do zarządzania nim.",
            "Napisz na tym serwerze `!ping`.",
          ],
        },
        { code: "node", label: "JavaScript" },
        { code: "run", label: "Uruchomienie" },
        { text: "To samo w Pythonie, z jedną komendą:" },
        { code: "python", label: "Python" },
      ],
    },
    {
      id: "list",
      title: "Jak trafić na naszą listę",
      blocks: [
        {
          text: "Ludzie szukają botów w Odkrywaj, w zakładce Boty. Twój bot trafi tam w sześciu krokach:",
        },
        {
          steps: [
            "Otwórz Ustawienia, Moje boty, i wybierz swojego bota.",
            "Ustaw mu awatar. Baner nie jest wymagany, ale karta bota bardziej się wtedy wyróżnia.",
            "Zaznacz Pozwól innym zapraszać Twojego bota i zapisz.",
            "Kliknij Skopiuj URL zaproszenia i wysyłaj go, aż bota będzie używać co najmniej 5 serwerów.",
            "Zjedź niżej do części Lista publiczna. Wybierz, co bot robi, zaznacz języki, w których mówi, napisz opis od 30 do 200 znaków i dodaj do 5 tagów.",
            "Kliknij Wyślij do sprawdzenia i zostaw bota włączonego. Ktoś z naszego zespołu go wypróbuje.",
          ],
        },
        {
          text: "Gdy skończymy, dostaniesz wiadomość. Jeśli coś trzeba poprawić, będzie w niej napisane co, i możesz wysłać bota ponownie. Późniejsze zmiany opisu też sprawdzamy, a do tego czasu lista pokazuje stary. Ta sama część ustawień zawsze pokazuje, czego jeszcze brakuje: przy każdej spełnionej rzeczy jest zielony znaczek.",
        },
        {
          table: [
            ["Opis", "Do czego bot się przydaje, w jednym lub dwóch zdaniach"],
            [
              "Kategoria",
              "Moderacja, muzyka, zabawa, gry, przydatne, społeczność lub inne",
            ],
            ["Języki", "Tylko te, w których bot naprawdę odpowiada"],
            [
              "Tagi",
              "Słowa, których ludzie szukają, na przykład `powitania` albo `radio`",
            ],
          ],
        },
        { text: "Bot sam zniknie z listy, gdy:" },
        {
          list: [
            "inni nie mogą go już zapraszać,",
            "nie ma awatara,",
            "klikniesz Usuń z listy.",
          ],
        },
        {
          text: "Kolejność jest prosta: najpierw boty z większą liczbą serwerów, potem te, które są online. Dlatego program powinien działać bez przerwy.",
        },
        {
          text: "Sprawdzamy każdego bota, żeby nikt nie zaprosił takiego, który niszczy serwery. Proś tylko o uprawnienia, których bot potrzebuje: taki, który bez powodu chce banować, wyrzucać i usuwać kanały, zostanie odrzucony. Dopóki go nie sprawdzimy, bot może być najwyżej na 20 serwerach. Usuwamy boty, które spamują, kradną dane, podszywają się pod kogoś albo nie robią tego, co obiecują. Takie boty nie mogą wrócić.",
        },
      ],
    },
    {
      id: "requirements",
      title: "Wymagania",
      blocks: [
        {
          list: [
            "Konto Murphy Chat z potwierdzonym e-mailem. Możesz mieć 5 botów, a z Murphy Premium 15.",
            "Nazwa od 2 do 32 znaków: litery, cyfry, kropki, myślniki i podkreślenia. Nazwy podobne do naszej są zastrzeżone.",
            "Dowolny język programowania, który umie wysyłać zapytania HTTPS i otworzyć WebSocket.",
            "Komputer włączony przez cały czas, na przykład mały serwer. Bot jest online tylko wtedy, gdy działa Twój program.",
            "Szacunek dla prywatności: zapisuj tylko dane potrzebne botowi i usuwaj je, gdy ktoś o to poprosi.",
            "Żadnego spamu, masowych wiadomości ani programów sterujących zwykłymi kontami.",
          ],
        },
      ],
    },
    {
      id: "token",
      title: "Nie zdradzaj tokenu",
      blocks: [
        {
          text: "Kto ma token, może zrobić wszystko to, co Twój bot. Nigdy nie wpisuj go w kod i nie pokazuj na zrzucie ekranu ani w publicznym repozytorium. Użyj zmiennej środowiskowej, tak jak w przykładzie.",
        },
        {
          text: "Jeśli token wycieknie, otwórz bota w ustawieniach i kliknij Zresetuj token. Stary od razu przestanie działać.",
        },
      ],
    },
    {
      id: "basics",
      title: "Jak to działa",
      blocks: [
        {
          table: [
            [
              "HTTPS",
              "`https://chat.themurphybot.com/api`",
              "Działanie: wysyłanie, edycja, bany",
            ],
            [
              "WebSocket",
              "`wss://chat.themurphybot.com/ws`",
              "Słuchanie, co się dzieje",
            ],
          ],
        },
        {
          list: [
            "Każde zapytanie HTTPS wymaga nagłówka `X-Bot-Token`.",
            "Po połączeniu z WebSocketem od razu wyślij `Authenticate` z tokenem. Serwer odpowie `Authenticated`, a potem `Ready` z listą serwerów, kanałów i osób, które bot zna.",
            "Co 20 sekund wysyłaj `Ping`. Gdy połączenie się zamknie, połącz się ponownie.",
            "Identyfikatory mają 26 znaków i zaczynają się od czasu utworzenia.",
          ],
        },
        {
          text: "Wszystkie adresy są opisane w formacie OpenAPI. Wiele narzędzi zrobi z tego pliku gotowy kod:",
          link: ["/api/openapi.json", "openapi.json"],
        },
      ],
    },
    {
      id: "events",
      title: "Zdarzenia",
      blocks: [
        {
          table: [
            ["`Message`", "Ktoś napisał wiadomość"],
            [
              "`MessageUpdate`, `MessageDelete`",
              "Wiadomość zmieniono lub usunięto",
            ],
            ["`MessageReact`, `MessageUnreact`", "Dodano lub usunięto reakcję"],
            [
              "`ServerMemberJoin`, `ServerMemberLeave`",
              "Ktoś dołączył do serwera lub z niego wyszedł",
            ],
            [
              "`ServerMemberUpdate`",
              "Zmienił się pseudonim, role lub wyciszenie",
            ],
            [
              "`ServerCreate`, `ServerDelete`",
              "Dodano bota na serwer lub go usunięto",
            ],
            [
              "`ChannelCreate`, `ChannelUpdate`, `ChannelDelete`",
              "Zmieniły się kanały",
            ],
            [
              "`VoiceChannelJoin`, `VoiceChannelLeave`",
              "Ktoś wszedł na kanał głosowy lub z niego wyszedł",
            ],
            ["`Bulk`", "Kilka zdarzeń naraz, na liście `v`"],
          ],
        },
      ],
    },
    {
      id: "messages",
      title: "Wiadomości i embedy",
      blocks: [
        {
          text: "Osobę oznacza się przez `<@id>`. Embed to ramka z kolorem, tytułem, obrazami i stopką. Wymaga uprawnienia `SendEmbeds`.",
        },
        { code: "embed", label: "Embed" },
        {
          text: "Reakcje działają jak przyciski, jeśli nie pozwolisz na żadne inne. O każdym kliknięciu bot dowie się z `MessageReact`.",
        },
        { code: "buttons", label: "Reakcje" },
      ],
    },
    {
      id: "moderation",
      title: "Moderacja",
      blocks: [
        {
          text: "Bot potrzebuje odpowiedniego uprawnienia i roli wyższej niż rola osoby, której to dotyczy.",
        },
        { code: "moderation", label: "Moderacja" },
      ],
    },
    {
      id: "permissions",
      title: "Uprawnienia",
      blocks: [
        {
          text: "Proś tylko o to, czego bot naprawdę używa. Każde uprawnienie ma swoją liczbę. Dodaj do siebie liczby tych, których potrzebujesz.",
        },
        { permissions: true },
      ],
    },
    {
      id: "limits",
      title: "Limity szybkości",
      blocks: [
        {
          table: [
            ["Wysyłanie wiadomości", "7 na 7 sekund na każdym kanale"],
            ["Inne rzeczy na kanale", "15 na 10 sekund"],
            ["Zmiany na serwerze", "5 na 10 sekund"],
            [
              "Wyrzucanie, bany i wyciszenia",
              "30 na 10 sekund na każdym serwerze",
            ],
            ["Wszystko inne", "10 na 10 sekund"],
          ],
        },
        {
          text: "Gdy bot jest za szybki, serwer odpowiada 429 i podaje w `retry_after`, ile milisekund poczekać. Nagłówki wcześniej mówią, ile jeszcze zostało.",
        },
        { code: "ratelimit", label: "429" },
      ],
    },
    {
      id: "help",
      title: "Gdy coś nie działa",
      blocks: [
        {
          list: [
            "401: zły token albo brak nagłówka `X-Bot-Token`.",
            "403: bot nie ma uprawnienia albo ma za niską rolę.",
            "404: bota nie ma na tym serwerze albo nie widzi kanału.",
            "Bot jest offline: Twój program się zatrzymał. Zobacz, co wypisał na końcu.",
            "Bota nie ma na liście: otwórz jego ustawienia, część Lista publiczna pokaże, czego brakuje.",
          ],
        },
        {
          text: "O wszystko inne zapytaj na naszym serwerze:",
          link: ["/invite/support", "Murphy Chat"],
        },
      ],
    },
  ],
} satisfies Documentation;
