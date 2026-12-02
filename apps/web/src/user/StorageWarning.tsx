import { Show, useContext } from 'solid-js';
import { type SaveState, UserContext } from './store';
import { hasNewerData } from './userDoc';

const warnings: Record<Exclude<SaveState, 'saved'>, string> = {
  blocked:
    'This browser blocks storage, so your changes are lost when the tab closes.',
  failed:
    'Saving in this browser failed, maybe because its storage is full. Changes since then are lost when the tab closes.',
  kept: "AIOM could not back up the data saved in this browser before replacing it, so it left that data untouched. Changes you make now last only until this tab closes. AIOM keeps backups in this browser, so its own data can fill the storage. A reload loses this tab's changes: to keep them, download on your user page first. Then reload: a newer AIOM may read that data. To start over, follow the steps there, in order: clearing this site's data deletes everything AIOM saved here, your tools and backups too. If you are signed in, your account keeps its copy, and signing in again brings it back once AIOM can read it.",
};

/** The banner on every page; nothing while `text` is undefined. */
export function Warning(props: { readonly text: string | undefined }) {
  return (
    <Show when={props.text}>
      {(text) => (
        <p
          role="alert"
          class="mb-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
        >
          {text()}
        </p>
      )}
    </Show>
  );
}

const newer =
  'Your data was saved by a newer version of AIOM. Reload the page to update; until then, this version shows it but saves no changes.';

/** Shown on every page while changes are not being saved. */
export function StorageWarning() {
  const user = useContext(UserContext);
  const warning = () => {
    if (hasNewerData(user.doc)) return newer;
    const state = user.saving();
    return state === 'saved' ? undefined : warnings[state];
  };
  return <Warning text={warning()} />;
}
