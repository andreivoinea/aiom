import {
  createMemo,
  createSignal,
  createUniqueId,
  Show,
  useContext,
} from 'solid-js';
import {
  problemsIn,
  recoveryFile,
  resetUnusable,
  type SavedData,
  savedData,
} from '../../user/recovery';
import { browserStorage, readSaved } from '../../user/storage';
import { UserContext } from '../../user/store';
import { Section } from './Section';

const muted = 'text-sm text-slate-600 dark:text-slate-400';
const button =
  'rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60';

/** Starts a download of `text` as the file `name`. */
const download = (name: string, text: string) => {
  const url = URL.createObjectURL(
    new Blob([text], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers read the file only after this task: revoke the URL later, not now.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60_000);
};

/** Downloads, then deletes, saved data this version cannot use. Nothing while there is none. */
export function RecoverySection() {
  const user = useContext(UserContext);
  const storage = browserStorage();
  // Browser storage is not reactive: it is read again after each action here.
  const [saved, setSaved] = createSignal(readSaved(storage));
  const problems = createMemo(() =>
    problemsIn({ saved: saved(), doc: user.doc }),
  );
  const any = () => problems().profile || problems().unreadable;
  /** What a reset may delete: the data last downloaded, or there when the box was ticked. */
  const [basis, setBasis] = createSignal<SavedData>();
  const [downloaded, setDownloaded] = createSignal(false);
  const [message, setMessage] = createSignal<string>();
  const lossesId = createUniqueId();
  const warningId = createUniqueId();
  let status: HTMLParagraphElement | undefined;
  const snapshot = () => {
    const data = savedData(user, storage);
    setSaved(data.saved);
    return data;
  };
  const save = () => {
    const data = snapshot();
    const file = recoveryFile(data, new Date());
    download(file.name, file.text);
    setBasis(data);
    setDownloaded(true);
    setMessage(`Downloaded ${file.name}.`);
  };
  const reset = () => {
    const from = basis();
    if (from === undefined) return;
    const refused = resetUnusable(user, storage, from);
    setSaved(readSaved(storage));
    setBasis(undefined);
    setDownloaded(false);
    setMessage(
      refused ?? 'Reset done: the data AIOM could not use is deleted.',
    );
    // The button goes away or is disabled: keep focus on its result.
    status?.focus();
  };
  return (
    <Show when={any() || message() !== undefined}>
      <Section title="Recover saved data">
        <Show when={any()}>
          <p class={muted}>
            This version of AIOM cannot use some data saved here. If it comes
            from a newer AIOM, reload the page to update first: a newer version
            may read it.
          </p>
          <ul id={lossesId} class="list-disc space-y-1 pl-5 text-sm">
            <Show when={problems().profile}>
              <li>
                Your saved stats: the game export and manual stats. AIOM does
                not change them, so you cannot import or enter stats.
              </li>
            </Show>
            <Show when={problems().unreadable}>
              <li>
                {user.saving() === 'kept'
                  ? 'Data saved in this browser that AIOM cannot read. AIOM does not save over it, so your changes last only until this tab closes.'
                  : 'A copy of data AIOM could not read, set aside in this browser. Only one copy fits: if more such data turns up, AIOM stops saving here.'}
              </li>
            </Show>
          </ul>
          <p class={muted}>
            The download holds everything AIOM saved in this browser, exactly as
            saved, backups included, and the data this tab uses.
          </p>
          <button
            type="button"
            class={[button, 'bg-sky-700 hover:bg-sky-800']}
            onClick={save}
          >
            Download saved data
          </button>
          <p id={warningId} class="text-sm text-amber-800 dark:text-amber-300">
            Reset deletes the data listed above for good. Your tools and AIOM's
            backups stay.
            <Show when={problems().profile}>
              {' '}
              Sync treats the deleted stats like any change: when this browser
              syncs with your account, they are deleted there and on your other
              devices too.
            </Show>
            <Show when={problems().unreadable}>
              {' '}
              Deleting data AIOM cannot read changes nothing in your account.
            </Show>
          </p>
          <Show when={!downloaded()}>
            <label class="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={basis() !== undefined}
                onChange={(event) => {
                  setBasis(
                    event.currentTarget.checked ? snapshot() : undefined,
                  );
                }}
              />
              Reset without downloading a copy
            </label>
          </Show>
          <button
            type="button"
            class={[button, 'block bg-amber-700 hover:bg-amber-800']}
            disabled={basis() === undefined}
            aria-describedby={`${lossesId} ${warningId}`}
            onClick={reset}
          >
            Delete and start over
          </button>
        </Show>
        {/* Always there: screen readers announce a live region's new text only once it is in the page. */}
        <p
          ref={(element) => {
            status = element;
          }}
          tabindex="-1"
          class={muted}
          role="status"
        >
          {message()}
        </p>
      </Section>
    </Show>
  );
}
