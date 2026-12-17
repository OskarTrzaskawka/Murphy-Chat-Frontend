import { Accessor, createMemo } from "solid-js";

import {
  type Completion,
  type CompletionContext,
  type CompletionResult,
  type CompletionSection,
  startCompletion,
} from "@codemirror/autocomplete";
import type { EditorView } from "@codemirror/view";
import { useLingui } from "@lingui/solid/macro";
import { User } from "@murphy/lib";

import { useClient } from "@murphy/client";
import { useTime } from "@murphy/i18n";
import {
  isRegionalIndicator,
  UNICODE_EMOJI_PACK_PUA,
  unicodeEmojiUrl,
} from "@murphy/markdown/emoji/UnicodeEmoji";
import { UNICODE_ZWNJ } from "@murphy/markdown/emoji/util";
import { useState } from "@murphy/state";
import { EMOJI_KEYS, getEmojiByShorthand } from "@murphy/ui/emojis";

import { AutoCompleteSearchSpace } from "../../utils/autoComplete";

import { isInCodeBlock } from "./codeMirrorCommon";
import { parseTime } from "./parseTime";

const MAPPED_EMOJI_KEYS = EMOJI_KEYS.values()
  .toArray()
  .map(
    (id) =>
      ({
        type: "emoji",
        label: `:${id}:`,
        apply: getEmojiByShorthand(id)?.emoji,
        id: id,
      }) as Completion,
  );

const RE_match = /(?<!\p{L}\w)[:@%#][\p{L}\w\-+]*/u;
const RE_command = /^\/[\w-]*$/;
const RE_commandPerson = /^\/([a-z]+) (@?[^\s@<]*)$/;
const RE_person = /^@?[^\s@<]*$/;
const RE_time = /(?:^|(?<=\s))@time\s([^\n<@]{0,24})$/i;
const RE_emojiValidFor = /(?<!\p{L}\w):[\p{L}\w\-+]*/u;
const RE_mentionValidFor = /(?<!\p{L}\w)@[\p{L}\w\-+]*/u;
const RE_roleValidFor = /(?<!\p{L}\w)@[\p{L}\w\-+]*/u;
const RE_channelValidFor = /(?<!\p{L}\w)#[\p{L}\w\-+]*/u;

/** Letters in `<t:…:F>` and what they look like */
const TIME_FORMATS: [string, string | null][] = [
  ["f", "D MMMM YYYY LT"],
  ["t", "LT"],
  ["F", "dddd, D MMMM YYYY LT"],
  ["D", "D MMMM YYYY"],
  ["R", null],
];

function replace(view: EditorView, from: number, to: number, insert: string) {
  view.dispatch({
    changes: { from, to, insert },
    selection: { anchor: from + insert.length },
  });
}

/** Title above commands and times */
function commandHeader(section: CompletionSection) {
  const header = document.createElement("li");
  header.className = "cm-command-header";
  header.textContent = section.name;
  return header;
}

export function codeMirrorAutoCompleteSource(
  searchSpace: Accessor<AutoCompleteSearchSpace>,
) {
  const state = useState();
  const client = useClient();
  const dayjs = useTime();
  const { t } = useLingui();

  const emoji = createMemo(() => {
    return ([] as Completion[]).concat(
      MAPPED_EMOJI_KEYS.map((emoji) => ({
        ...emoji,
        apply: `${UNICODE_EMOJI_PACK_PUA[state.settings.getValue("appearance:unicode_emoji")!] ?? ""}${isRegionalIndicator(emoji.apply as string) ? UNICODE_ZWNJ : ""}${emoji.apply as string}`,
        url: unicodeEmojiUrl(
          state.settings.getValue("appearance:unicode_emoji"),
          emoji.apply as string,
        ),
      })),
      (searchSpace()?.emojis ?? client().emojis.toList())
        .filter((emoji) => !emoji.sticker)
        .map((emoji) => ({
          type: "emoji",
          label: `:${emoji.name}:`,
          apply: `:${emoji.id}: `,
          url: emoji.url,
          id: emoji.id,
        })),
    );
  });

  const users = createMemo(() =>
    (
      searchSpace()?.members ??
      searchSpace()?.users ??
      client().users.toList()
    ).map((entry) => {
      // avoiding using `instanceof`, presumed slow
      const user = ((entry as { user: User })?.user ?? entry) as User;

      // Only hit the store once to reduce watchers.
      // If you need to access anything on the member more than once define a const here.
      const displayName = entry.displayName;
      const userName = user.username;
      const id = entry.id;

      return {
        type: "user",
        id: user.id,
        label: ("@" + displayName).normalize("NFKC"),
        displayLabel: displayName,
        detail:
          displayName !== userName
            ? `${userName}#${user.discriminator}`
            : undefined,
        apply: `<@${typeof id === "string" ? id : id.user}> `,
        url: entry.animatedAvatarURL,
      };
    }),
  );

  const roles = createMemo(() => {
    return (
      searchSpace()?.roles?.map(
        (entry) =>
          ({
            type: "role",
            label: ("%" + entry.name).normalize("NFKC"),
            displayLabel: entry.name,
            apply: `<%${entry.id}> `,
            colour: entry.colour,
          }) as Completion,
      ) ?? []
    );
  });

  const channels = createMemo(() =>
    (searchSpace()?.channels ?? client().channels.toList()).map(
      (entry) =>
        ({
          type: "channel",
          label: ("#" + entry.name).normalize("NFKC"),
          displayLabel: "#" + entry.name,
          apply: `<#${entry.id}> `,
        }) as Completion,
    ),
  );

  return (context: CompletionContext) => {
    if (isInCodeBlock(context.state, context.pos, context.pos)) {
      return null;
    }

    // commands only work on their own, so paths like /home stay just text
    const commands = searchSpace()?.commands;
    const written = context.state.sliceDoc(0, context.pos);
    if (commands?.length && RE_command.test(context.state.doc.toString())) {
      return {
        from: 0,
        options: commands.map((command) => ({
          type: "command",
          label: `/${command.name}`,
          detail: command.description,
          section: { name: t`Commands`, header: commandHeader },
          apply: (view) => {
            const more = command.needsText || command.needsPerson;
            replace(
              view,
              0,
              view.state.doc.length,
              more ? `/${command.name} ` : "",
            );
            if (!more) command.run?.("");
            else if (command.needsPerson) startCompletion(view);
          },
        })),
        validFor: RE_command,
      } as CompletionResult;
    }

    // who the command is about
    const person = RE_commandPerson.exec(written);
    if (
      person &&
      commands?.some(
        ({ name, needsPerson }) => needsPerson && name === person[1],
      )
    ) {
      return {
        from: written.length - person[2].length,
        options: users()
          .filter((user) => user.id !== client().user?.id)
          .map((user) => ({
            ...user,
            label: person[2] ? user.label : user.displayLabel,
          })),
        validFor: RE_person,
      } as CompletionResult;
    }

    // `@time 7` becomes a time that everyone sees in their own time zone
    const time = RE_time.exec(written);
    if (time && commands) {
      const times = parseTime(time[1]);
      return {
        from: written.length - time[0].length,
        filter: false,
        options: times.flatMap((time, index) =>
          TIME_FORMATS.slice(0, index ? 2 : undefined).map(
            ([letter, format]) => ({
              type: "time",
              label: format
                ? dayjs(time).format(format)
                : dayjs(time).fromNow(),
              section: { name: t`Time formats`, header: commandHeader },
              apply: `<t:${Math.floor(+time / 1000)}:${letter}> `,
            }),
          ),
        ),
      } as CompletionResult;
    }

    const token = context.matchBefore(RE_match);
    if (!token) return null;
    const normalizedText = token.text.normalize("NFKC");
    if (commands && /^@t(i(me?)?)?$/i.test(normalizedText)) {
      return {
        from: token.from,
        options: [
          {
            type: "command",
            label: "@time",
            detail: t`Time that everyone sees in their own time zone`,
            boost: 99,
            apply: (view, _, from, to) => {
              replace(view, from, to, "@time ");
              startCompletion(view);
            },
          } satisfies Completion,
          ...(token.text.length > 2 ? users() : []),
        ],
      } as CompletionResult;
    }
    if (token.text.length <= 2) return null;
    switch (normalizedText[0]) {
      case ":":
        return {
          from: token.from,
          options: emoji(),
          validFor: RE_emojiValidFor,
        } as CompletionResult;
      case "@":
        return {
          from: token.from,
          options: users(),
          validFor: RE_mentionValidFor,
        } as CompletionResult;
      case "%":
        return {
          from: token.from,
          options: roles(),
          validFor: RE_roleValidFor,
        } as CompletionResult;
      case "#":
        return {
          from: token.from,
          options: channels(),
          validFor: RE_channelValidFor,
        } as CompletionResult;
      default:
        return null;
    }
  };
}
