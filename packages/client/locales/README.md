# Translations

One file per language, as plain `"text in the code": "translation"` pairs. Edit a file and the running dev server picks it up.

| File | Contents |
| --- | --- |
| `en-US.json` | Source and default language. Lists every text. |
| `en-GB.json` | Only what is spelled differently from American English. |
| `en-CA.json` | Only Canadian differences from American English. |
| `en-AU`, `en-IE`, `en-IN`, `en-NZ`, `en-SG`, `en-ZA` | Follow `en-GB`. Add an entry only where the local wording differs. |
| `pl-PL.json` | Full Polish translation. An empty value means it still needs translating and shows in English. |

## Rules

- Never change the text on the left, it has to match the code.
- Keep `{0}`, `{name}`, `<0>` and similar markers. They may move within the sentence.
- Polish plurals need four forms: `one`, `few`, `many` and `other`.

## After changing text in the code

```bash
pnpm --filter client run i18n:extract
```

This adds new texts and leaves existing translations alone.

## Adding a language

1. Add it to `components/i18n/Languages.ts`.
2. If dayjs has a locale for it, add that to `LOCALES` in `components/i18n/dayjs.tsx`.
3. Run the command above and fill in the new file.
