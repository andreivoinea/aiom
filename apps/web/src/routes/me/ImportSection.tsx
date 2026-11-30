import {
  createMemo,
  createSignal,
  For,
  Match,
  Show,
  Switch,
  useContext,
} from 'solid-js';
import { MAX_EXPORT_LENGTH, timedBuffs } from '@aiom/engine';
import {
  checkImport,
  defaultActiveBuffs,
  exportTime,
  importExport,
  readProfile,
  sameSavedExport,
  sameTicks,
  savedActiveBuffs,
  updateProfile,
} from '../../user/profile';
import { UserContext } from '../../user/store';
import { Section } from './Section';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const errorText = 'text-sm whitespace-pre-line text-red-700 dark:text-red-400';
const button =
  'rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60';

const confirmText = {
  older:
    'Your saved export is newer than this one. Importing this one replaces it.',
  unreadable:
    'This version of AIOM cannot read your saved export, so it cannot tell which is newer. Importing this one replaces it.',
} as const;

/** A collapsed list; nothing when it is empty. */
function Details(props: {
  readonly summary: string;
  readonly lines: readonly string[];
}) {
  return (
    <Show when={props.lines.length > 0}>
      <details class="text-sm">
        <summary class="cursor-pointer">
          {props.summary} ({props.lines.length})
        </summary>
        <ul class="mt-1 list-disc space-y-0.5 pl-5 break-words">
          <For each={props.lines}>{(line) => <li>{line}</li>}</For>
        </ul>
      </details>
    </Show>
  );
}

/** Bytes, with room to spare: UTF-8 takes at most 3 per character, so a bigger file never fits. */
const MAX_FILE_SIZE = 4 * MAX_EXPORT_LENGTH;

const issueLines = (issues: readonly { path: string; message: string }[]) =>
  issues.map(({ path, message }) => `${path}: ${message}`);

/** Imports the game's stats export: paste or pick a file, review the summary, then apply. */
export function ImportSection() {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const invalid = () => {
    const current = view();
    return current.kind === 'invalid' ? current.message : undefined;
  };
  const loaded = () => {
    const current = view();
    return current.kind === 'loaded' ? current.loaded : undefined;
  };
  let textarea: HTMLTextAreaElement | undefined;
  const [text, setText] = createSignal('');
  const [message, setMessage] = createSignal<string>();
  const check = createMemo(() =>
    text().trim() === '' ? undefined : checkImport(text(), view()),
  );
  const parseError = () => {
    const current = check();
    return current?.kind === 'error' ? current.message : undefined;
  };
  const ready = () => {
    const current = check();
    return current?.kind === 'ready' ? current : undefined;
  };
  // The checklist shows the remembered ticks until the player changes it. Each new previewed
  // export starts from them again; a synced change keeps the player's changes.
  const previewed = createMemo(() => ready()?.parsed.text);
  const remembered = createMemo(() => defaultActiveBuffs(view()));
  const [edited, setEdited] = createSignal<readonly string[] | undefined>(
    () => {
      previewed();
      return undefined;
    },
  );
  const ticked = () => edited() ?? remembered();
  const tick = (id: string, on: boolean) => {
    const ids = ticked();
    setEdited(
      timedBuffs
        .filter((buff) => (buff.id === id ? on : ids.includes(buff.id)))
        .map((buff) => buff.id),
    );
  };
  // Changes only when another saved export arrives (e.g. synced from another device), the same
  // text imported again included, or the ticks change (e.g. a buff marked permanent elsewhere).
  const shown = createMemo(() => ({ saved: ready()?.saved, ticks: ticked() }), {
    equals: (before, after) =>
      sameSavedExport(before.saved, after.saved) &&
      sameTicks(before.ticks, after.ticks),
  });
  // Counts changes to the text: a file read that a later paste or choice overtook is dropped.
  let changes = 0;
  const show = (next: string, status?: string) => {
    changes += 1;
    setText(next);
    setMessage(status);
  };
  const apply = (ticks: readonly string[]) => {
    const current = ready();
    if (current === undefined) return;
    const refused = updateProfile(
      user,
      importExport(current.parsed, current.saved, ticks),
    );
    if (refused !== undefined) {
      setMessage(refused);
      return;
    }
    show('', `Imported the ${current.parsed.version} export.`);
    // The summary and its button go away: keep keyboard focus in the form.
    textarea?.focus();
  };
  const pick = (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = ''; // Picking the same file again must fire `change` again.
    if (file === undefined) return;
    if (file.size > MAX_FILE_SIZE) {
      show('', 'This file is too big to be a stats export.');
      return;
    }
    changes += 1;
    const read = changes;
    const settle = (next: string, status?: string) => {
      if (read === changes) show(next, status);
    };
    file.text().then(
      (content) => {
        settle(content);
      },
      () => {
        settle('', 'Could not read that file.');
      },
    );
  };
  return (
    <Section title="Import game export">
      <Switch>
        <Match when={invalid()}>
          {(error) => (
            <div role="alert" class="space-y-1">
              <p class={errorText}>{error()}</p>
              <p class={muted}>
                AIOM keeps your saved stats as they are and does not change
                them. If another device runs a newer AIOM, reload this page to
                update.
              </p>
            </div>
          )}
        </Match>
        <Match when={true}>
          <Show when={loaded()}>
            {(current) => (
              <>
                <Show
                  when={current().export}
                  fallback={
                    <Show when={current().stored.export !== undefined}>
                      <p class={muted}>
                        This version of AIOM cannot read your saved export.
                      </p>
                    </Show>
                  }
                >
                  {(saved) => (
                    <>
                      <p class={muted}>
                        Current export: {saved().version}, exported{' '}
                        {exportTime(saved().exportedAt)}.
                      </p>
                      <Show
                        when={savedActiveBuffs(current())}
                        fallback={
                          <p class={muted}>
                            Buffs at export weren't recorded. Tools assume your
                            permanent buffs were running.
                          </p>
                        }
                      >
                        {(names) => (
                          <p class={muted}>
                            Buffs running at export:{' '}
                            {names().length === 0 ? 'none' : names().join(', ')}
                            .
                          </p>
                        )}
                      </Show>
                    </>
                  )}
                </Show>
                <Details
                  summary="Saved values AIOM cannot use"
                  lines={issueLines(current().issues)}
                />
              </>
            )}
          </Show>
          <p class={muted}>
            In the game, use code EXPORTSTATS or the button at the bottom of the
            Stats menu. Paste the copied text here, or pick a file you saved it
            to.
          </p>
          <label class="block space-y-1">
            <span class="text-sm font-medium">Export text</span>
            <textarea
              ref={(element) => {
                textarea = element;
              }}
              rows={4}
              spellcheck="false"
              value={text()}
              onInput={(event) => {
                show(event.currentTarget.value);
              }}
              class="block w-full rounded-md border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-sm font-medium">Or pick a file</span>
            <input
              type="file"
              accept=".json,.txt,application/json,text/plain"
              onChange={(event) => {
                pick(event.currentTarget);
              }}
              class="block w-full text-sm"
            />
          </label>
          {/* Always there: screen readers announce a live region's new text only once it is in the page. */}
          <p class={muted} role="status">
            {message()}
          </p>
          <Show when={parseError()}>
            {(error) => (
              <p class={errorText} role="alert">
                {error()}
              </p>
            )}
          </Show>
          <Show when={ready()}>
            {(found) => (
              <div
                role="group"
                aria-label="Export summary"
                class="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-700"
              >
                <dl class="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
                  <dt class={muted}>Game version</dt>
                  <dd>{found().parsed.version}</dd>
                  <dt class={muted}>Exported</dt>
                  <dd>{exportTime(found().parsed.exportedAt)}</dd>
                  <dt class={muted}>Stats read</dt>
                  <dd>{found().statsRead}</dd>
                </dl>
                <Details
                  summary="Warnings"
                  lines={issueLines(found().parsed.warnings)}
                />
                <Details
                  summary="Keys AIOM does not know (kept, not used)"
                  lines={found().parsed.unknownKeys}
                />
                <fieldset class="space-y-1">
                  <legend class="text-sm font-medium">
                    Buffs running when you exported
                  </legend>
                  <p class={muted}>
                    {found().saved?.ticks === undefined
                      ? 'Your permanent buffs start ticked.'
                      : 'The buffs you ticked at your last import and your permanent buffs start ticked.'}{' '}
                    Adjust the list to match when you exported.
                  </p>
                  <For each={timedBuffs}>
                    {(buff) => (
                      <label class="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={ticked().includes(buff.id)}
                          onChange={(event) => {
                            tick(buff.id, event.currentTarget.checked);
                          }}
                        />
                        {buff.name}
                      </label>
                    )}
                  </For>
                </fieldset>
                <Show when={found().confirm}>
                  {(reason) => (
                    <p class="text-sm text-amber-800 dark:text-amber-300">
                      {confirmText[reason()]}
                    </p>
                  )}
                </Show>
                {/* A new button for each saved export and each list of ticks: a press that began
                    before another export arrived or the ticks changed (e.g. a held key) cannot
                    confirm replacing it, or import ticks it did not show. */}
                <Show when={shown()} keyed>
                  {(press) => (
                    <button
                      type="button"
                      class={[
                        button,
                        found().confirm === undefined
                          ? 'bg-fuchsia-700 hover:bg-fuchsia-800 dark:ring-1 dark:ring-fuchsia-600 dark:ring-inset'
                          : 'bg-amber-700 hover:bg-amber-800',
                      ]}
                      onClick={() => {
                        apply(press.ticks);
                      }}
                    >
                      {found().confirm === undefined
                        ? 'Apply import'
                        : 'Replace saved export'}
                    </button>
                  )}
                </Show>
              </div>
            )}
          </Show>
        </Match>
      </Switch>
    </Section>
  );
}
