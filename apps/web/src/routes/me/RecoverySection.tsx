import { createMemo, createSignal, Show, useContext } from 'solid-js';
import { accountOf, SyncContext } from '../../sync/session';
import {
  problemsIn,
  recoveryCase,
  recoveryFile,
  savedData,
} from '../../user/recovery';
import { browserStorage, readSaved } from '../../user/storage';
import { UserContext } from '../../user/store';
import { Section } from './Section';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const button =
  'rounded-md bg-fuchsia-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-fuchsia-800 dark:ring-1 dark:ring-fuchsia-600 dark:ring-inset';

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

/** Downloads the saved data when this version cannot use some of it. Nothing while it can. */
export function RecoverySection() {
  const user = useContext(UserContext);
  const sync = useContext(SyncContext);
  const storage = browserStorage();
  // Browser storage is not reactive: it is read again after each action here.
  const [saved, setSaved] = createSignal(readSaved(storage));
  const problems = createMemo(() =>
    problemsIn({ saved: saved(), doc: user.doc }),
  );
  const guidance = createMemo(() =>
    recoveryCase({ saved: saved(), doc: user.doc }, user.saving()),
  );
  const locked = () => guidance() === 'locked';
  // Without it, only this tab's changes are at risk: it cannot save them.
  const unusable = () => problems().profile || problems().unreadable;
  // This version cannot read the account's doc, so a sign-in after clearing brings nothing back.
  const accountUnreadable = () => {
    const state = sync.state();
    return state.kind === 'signed-in' && state.status === 'unreadable';
  };
  const [message, setMessage] = createSignal<string>();
  const save = () => {
    const data = savedData(user, storage);
    setSaved(data.saved);
    const file = recoveryFile(data, new Date());
    download(file.name, file.text);
    // A link click reports nothing: the browser may block the file, or the user cancel it.
    setMessage(
      file.complete
        ? `Your browser is saving ${file.name}. Check that it is in your downloads.`
        : `Your browser is saving ${file.name}, but without the data this tab uses: AIOM could not write it. Check that the file is in your downloads. If you need changes this tab could not save, stop here: do not reload, close AIOM's tabs or clear this site's data.`,
    );
  };
  return (
    <Show when={guidance() !== 'none'}>
      <Section title="Recover saved data">
        <Show when={unusable()}>
          <p class={muted}>
            This version of AIOM cannot use some data saved here.
          </p>
        </Show>
        <Show when={user.saving() !== 'saved'}>
          <p class={muted}>
            This tab's changes are not saved in this browser, so a reload loses
            them: download first to keep them.
          </p>
        </Show>
        {/* Nothing reads a set-aside copy back: a reload helps only while the data is still the saved doc. */}
        <Show when={locked()}>
          <p class={muted}>
            {user.saving() === 'saved'
              ? 'Reload the page before you change anything: if a newer AIOM saved this data, the update may read it.'
              : 'Then reload the page: if a newer AIOM saved this data, the update may read it.'}
          </p>
        </Show>
        <Show when={unusable()}>
          <ul class="list-disc space-y-1 pl-5 text-sm">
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
        </Show>
        <p class={muted}>
          The download holds everything AIOM saved in this browser, exactly as
          saved, your tools and AIOM's backups included, and the data this tab
          uses.
        </p>
        <button type="button" class={button} onClick={save}>
          Download saved data
        </button>
        <Show
          when={locked()}
          fallback={
            <Show when={guidance() === 'copy'}>
              <p class={muted}>
                Your current data is fine, and the download holds the set-aside
                copy. Clearing this site's data would delete your current data
                too, and AIOM cannot load the file back yet.
              </p>
            </Show>
          }
        >
          <>
            <p class={muted}>To start over:</p>
            {/* Another tab can still save, or hold changes only in memory: its download comes first. */}
            <ol class="list-decimal space-y-1 pl-5 text-sm">
              <li>
                Download on the user page of every other AIOM tab where you
                changed something.
              </li>
              <li>Close AIOM's other tabs.</li>
              <li>
                Download once more in this tab, and check that the file is in
                your downloads.
              </li>
              <li>
                Clear this site's data in your browser's settings, then reload
                this page before you change anything: an open tab saves what it
                holds again.
              </li>
            </ol>
            <p class={muted}>
              Clearing deletes everything AIOM saved in this browser, your tools
              and backups too; the downloads hold them.
            </p>
            <Show when={accountOf(sync.state())}>
              <p class={muted}>
                {accountUnreadable()
                  ? "This version of AIOM cannot read your account's copy: clearing changes nothing in it, and AIOM brings it back here once it can read it."
                  : `You are signed in: clearing changes nothing in your account. When you sign in again, AIOM brings the account's copy back here as it is${problems().profile ? ', so stats this version cannot read come back too' : ''}.`}
              </p>
            </Show>
          </>
        </Show>
        {/* Always there: screen readers announce a live region's new text only once it is in the page. */}
        <p class={muted} role="status">
          {message()}
        </p>
      </Section>
    </Show>
  );
}
