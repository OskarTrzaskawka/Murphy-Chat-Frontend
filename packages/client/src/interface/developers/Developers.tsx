import {
  type JSX,
  createResource,
  createSignal,
  For,
  Match,
  onMount,
  Show,
  Switch,
} from "solid-js";

import { useLingui } from "@lingui/solid/macro";

import { ensureLocale } from "@murphy/i18n";

import Wordmark from "../../../public/assets/web/wordmark.svg?component-solid";

import { PERMISSIONS, SAMPLES } from "./samples";
import { Article, Contents, Page, Sample } from "./styles";
import type { Documentation, DocumentationBlock } from "./types";

const TEXTS = import.meta.glob<Documentation>("./texts/*.ts", {
  import: "default",
});

/** Text with `code` in it */
function Line(props: { children: string }): JSX.Element {
  return (
    <For each={props.children.split("`")}>
      {(part, index) => (index() % 2 ? <code>{part}</code> : <>{part}</>)}
    </For>
  );
}

/**
 * How to build a bot and get it on our list. Works without an account.
 */
export function Developers() {
  const { i18n } = useLingui();
  onMount(() => void ensureLocale());
  const [texts] = createResource(
    () => (i18n().locale.startsWith("pl") ? "pl" : "en"),
    async (language) => {
      const texts = await TEXTS[`./texts/${language}.ts`]();
      document.title = `${texts.title} | Murphy Chat`;
      return texts;
    },
  );

  return (
    <Show when={texts.latest}>
      {(docs) => (
        <Page>
          <header>
            <a href="/" aria-label="Murphy Chat">
              <Wordmark />
            </a>
            <a href="/settings" data-button>
              {docs().create}
            </a>
          </header>
          <h1>{docs().title}</h1>
          <p data-intro>{docs().intro}</p>
          <div data-columns>
            <Contents aria-label={docs().contents}>
              <strong>{docs().contents}</strong>
              <For each={docs().sections}>
                {(section) => (
                  <a
                    href={`#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      document.getElementById(section.id)?.scrollIntoView();
                    }}
                  >
                    {section.title}
                  </a>
                )}
              </For>
            </Contents>
            <Article>
              <For each={docs().sections}>
                {(section) => (
                  <section id={section.id}>
                    <h2>{section.title}</h2>
                    <For each={section.blocks}>
                      {(block) => <Block block={block} docs={docs()} />}
                    </For>
                  </section>
                )}
              </For>
            </Article>
          </div>
        </Page>
      )}
    </Show>
  );
}

function Block(props: { block: DocumentationBlock; docs: Documentation }) {
  // a block never turns into another kind
  // eslint-disable-next-line solid/reactivity
  const { block } = props;

  return (
    <Switch>
      <Match when={"text" in block && block}>
        {(block) => (
          <p>
            <Line>{block().text}</Line>{" "}
            <Show when={block().link}>
              {(link) => <a href={link()[0]}>{link()[1]}</a>}
            </Show>
          </p>
        )}
      </Match>
      <Match when={"list" in block && block.list}>
        {(list) => (
          <ul>
            <Items items={list()} />
          </ul>
        )}
      </Match>
      <Match when={"steps" in block && block.steps}>
        {(steps) => (
          <ol>
            <Items items={steps()} />
          </ol>
        )}
      </Match>
      <Match when={"table" in block && block.table}>
        {(rows) => <Table rows={rows()} />}
      </Match>
      <Match when={"permissions" in block}>
        <Table
          rows={PERMISSIONS.map(([bit, name]) => [
            `\`${name}\``,
            String(2 ** bit),
          ])}
        />
      </Match>
      <Match when={"code" in block && block}>
        {(block) => (
          <Code
            label={block().label}
            code={SAMPLES[block().code]}
            docs={props.docs}
          />
        )}
      </Match>
    </Switch>
  );
}

function Items(props: { items: string[] }) {
  return (
    <For each={props.items}>
      {(item) => (
        <li>
          <Line>{item}</Line>
        </li>
      )}
    </For>
  );
}

function Table(props: { rows: string[][] }) {
  return (
    <div data-table>
      <table>
        <tbody>
          <For each={props.rows}>
            {(row) => (
              <tr>
                <For each={row}>
                  {(cell) => (
                    <td>
                      <Line>{cell}</Line>
                    </td>
                  )}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

function Code(props: { label: string; code: string; docs: Documentation }) {
  const [copied, setCopied] = createSignal(false);

  async function copy() {
    await navigator.clipboard.writeText(props.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Sample>
      <div>
        <span>{props.label}</span>
        <button type="button" onClick={() => void copy()}>
          {copied() ? props.docs.copied : props.docs.copy}
        </button>
      </div>
      <pre tabindex="0">
        <code>{props.code}</code>
      </pre>
    </Sample>
  );
}
