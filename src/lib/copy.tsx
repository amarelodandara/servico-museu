import { Fragment, type ReactNode } from "react";
import data from "../../content/copy.json";

/**
 * Every string on the site, looked up by namespace — the shape the pages
 * already used under next-intl, minus the locale machinery. The site ships
 * in pt-BR only, so there is nothing to negotiate at request time: this is
 * a plain synchronous lookup that works the same in Server and Client
 * Components.
 *
 * Copy stays in `content/copy.json` rather than inline in the components:
 * one file to read when the wording is what's being worked on.
 */
type Copy = typeof data;
type Namespace = keyof Copy;
/*
 * A literal key of the namespace, or any string: some callers build the key
 * from data (`task_${task.key}`, the Cronograma rows), which no literal
 * union can cover. `string & {}` keeps editor autocomplete on the literals
 * while letting those through; a key that doesn't exist throws on read.
 */
type Key<N extends Namespace> = (keyof Copy[N] & string) | (string & {});

type Values = Record<string, string | number>;
type Tags = Record<string, (chunks: ReactNode) => ReactNode>;

export type Translator<N extends Namespace> = {
  /** `t("key")`, with `{placeholder}` substitution when values are passed. */
  (key: Key<N>, values?: Values): string;
  /** `t.rich("key", { tag: (chunks) => <a…>{chunks}</a> })`. */
  rich: (key: Key<N>, tags: Tags) => ReactNode;
};

const PLACEHOLDER = /\{(\w+)\}/g;
// Non-greedy, backreferenced close: `<name>Dandara</name>`. Tags don't nest
// anywhere in the copy, and the empty pair `<x></x>` is legal — it marks a
// slot the component fills with something of its own.
const TAG = /<(\w+)>([\s\S]*?)<\/\1>/g;

function fill(template: string, values?: Values) {
  if (!values) return template;
  return template.replace(PLACEHOLDER, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function render(template: string, tags: Tags): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of template.matchAll(TAG)) {
    const [full, tag, chunks] = match;
    const start = match.index;

    if (start > cursor) parts.push(template.slice(cursor, start));
    const wrap = tags[tag];
    parts.push(wrap ? <Fragment key={start}>{wrap(chunks)}</Fragment> : full);
    cursor = start + full.length;
  }

  if (cursor < template.length) parts.push(template.slice(cursor));
  return parts;
}

export function copy<N extends Namespace>(namespace: N): Translator<N> {
  const entries = data[namespace] as Record<string, string>;

  const read = (key: string) => {
    const value = entries[key];
    if (typeof value !== "string") {
      throw new Error(`Missing copy: ${String(namespace)}.${key}`);
    }
    return value;
  };

  const t = ((key: Key<N>, values?: Values) =>
    fill(read(key), values)) as Translator<N>;
  t.rich = (key, tags) => render(read(key), tags);

  return t;
}
