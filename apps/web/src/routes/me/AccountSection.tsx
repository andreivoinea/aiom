import { Match, Show, Switch, useContext } from 'solid-js';
import type { SyncStatus } from '../../sync/sync';
import { accountOf, SyncContext } from '../../sync/session';
import { UserContext } from '../../user/store';
import { Section } from './Section';

const statusText: Record<SyncStatus, string> = {
  connecting: 'Connecting…',
  saving: 'Saving…',
  synced: 'Synced across your devices.',
  unreadable:
    'Your synced data was saved by a newer version of AIOM. Reload the page to update; nothing syncs until then.',
  error:
    'Sync failed. Your changes stay in this browser; your next change or a reload tries again.',
  paused:
    'Sync paused: AIOM must save to this browser first, and that failed, maybe because storage is full. Nothing was replaced or uploaded. Free up storage in this browser; your next change or a reload then tries again. If your account has newer data, it then replaces what is here, and this version is kept as a backup.',
  disconnected:
    'Not receiving updates from your other devices. Your changes stay in this browser; reload the page to reconnect.',
};

const button =
  'rounded-md border border-transparent px-3 py-1.5 text-sm font-medium disabled:opacity-60';
const muted = 'text-sm text-slate-600 dark:text-slate-400';

export function AccountSection() {
  const user = useContext(UserContext);
  const sync = useContext(SyncContext);
  const kind = () => sync.state().kind;
  const error = () => {
    const state = sync.state();
    return state.kind === 'signed-out' ? state.error : undefined;
  };
  const status = () => {
    const state = sync.state();
    return state.kind === 'signed-in' ? state.status : undefined;
  };
  return (
    <Section title="Account">
      <Switch>
        <Match when={kind() === 'off'}>
          <p class={muted}>
            {user.saving() === 'saved'
              ? 'Local only: your data is saved in this browser.'
              : 'Local only: your data is not being saved right now.'}
          </p>
        </Match>
        <Match when={accountOf(sync.state())}>
          {(account) => (
            <div class="flex flex-wrap items-center gap-3">
              <div class="min-w-0 flex-1">
                <p class="font-medium">{account().name ?? 'Signed in'}</p>
                <p class={muted} role="status">
                  {statusText[status() ?? 'connecting']}
                </p>
              </div>
              <button
                type="button"
                class={[
                  button,
                  'border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800',
                ]}
                onClick={() => {
                  sync.signOut();
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </Match>
        <Match when={true}>
          <p class={muted}>
            Sign in to sync your tools and stats across devices. Until then your
            data stays in this browser. If your account already has data, it
            replaces what is here.
          </p>
          <Show when={error()}>
            {(message) => (
              <p class="text-sm text-red-700 dark:text-red-400" role="alert">
                {message()}
              </p>
            )}
          </Show>
          <button
            type="button"
            class={[button, 'bg-sky-700 text-white hover:bg-sky-800']}
            disabled={kind() === 'connecting'}
            onClick={() => {
              sync.signIn();
            }}
          >
            {kind() === 'connecting' ? 'Signing in…' : 'Sign in with Google'}
          </button>
        </Match>
      </Switch>
    </Section>
  );
}
