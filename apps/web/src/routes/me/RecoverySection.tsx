import { createMemo, createSignal, Show, useContext } from 'solid-js';
import { problemsIn, recoveryFile, savedData } from '../../user/recovery';
import { browserStorage, readSaved } from '../../user/storage';
import { UserContext } from '../../user/store';
import { Section } from './Section';

const muted = 'text-sm text-slate-600 dark:text-slate-400';
const button =
  'rounded-md bg-sky-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-800';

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
  const storage = browserStorage();
  // Browser storage is not reactive: it is read again after each action here.
  const [saved, setSaved] = createSignal(readSaved(storage));
  const problems = createMemo(() =>
    problemsIn({ saved: saved(), doc: user.doc }),
  );
  const [message, setMessage] = createSignal<string>();
  const save = () => {
    const data = savedData(user, storage);
    setSaved(data.saved);
    const file = recoveryFile(data, new Date());
    download(file.name, file.text);
    setMessage(`Downloaded ${file.name}.`);
  };
  return (
    <Show when={problems().profile || problems().unreadable}>
      <Section title="Recover saved data">
        <p class={muted}>
          This version of AIOM cannot use some data saved here. If it comes from
          a newer AIOM, reload the page to update first: a newer version may
          read it.
        </p>
        <ul class="list-disc space-y-1 pl-5 text-sm">
          <Show when={problems().profile}>
            <li>
              Your saved stats: the game export and manual stats. AIOM does not
              change them, so you cannot import or enter stats.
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
        <button type="button" class={button} onClick={save}>
          Download saved data
        </button>
        {/* Always there: screen readers announce a live region's new text only once it is in the page. */}
        <p class={muted} role="status">
          {message()}
        </p>
      </Section>
    </Show>
  );
}
