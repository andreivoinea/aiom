import { Match, Show, Switch, useContext } from 'solid-js';
import { accountOf, SyncContext } from '../../sync/session';
import { syncStatusText } from '../../sync/status';
import { UserContext } from '../../user/store';
import { Section } from './Section';

const button =
  'rounded-md border border-transparent px-3 py-1.5 text-sm font-medium disabled:opacity-60';
const muted = 'text-sm text-neutral-600 dark:text-neutral-400';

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
    return state.kind === 'signing-out'
      ? 'Signing out…'
      : syncStatusText(
          state.kind === 'signed-in' ? state.status : 'connecting',
          user.saving(),
        );
  };
  const signOutError = () => {
    const state = sync.state();
    return state.kind === 'signing-out' ? state.error : undefined;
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
                <Show
                  when={signOutError()}
                  fallback={
                    <p class={muted} role="status">
                      {status()}
                    </p>
                  }
                >
                  {(message) => (
                    <p
                      class="text-sm text-red-700 dark:text-red-400"
                      role="alert"
                    >
                      {message()}
                    </p>
                  )}
                </Show>
              </div>
              <button
                type="button"
                class={[
                  button,
                  'border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800',
                ]}
                disabled={
                  sync.popupOpen() ||
                  (kind() === 'signing-out' && signOutError() === undefined)
                }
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
            class={[
              button,
              'bg-fuchsia-700 text-white hover:bg-fuchsia-800 dark:ring-1 dark:ring-fuchsia-600 dark:ring-inset',
            ]}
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
