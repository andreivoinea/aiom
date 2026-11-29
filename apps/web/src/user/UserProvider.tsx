import type { ParentProps } from 'solid-js';
import { browserStorage } from './storage';
import { createUserStore, UserContext } from './store';

export function UserProvider(props: ParentProps) {
  const user = createUserStore(browserStorage());
  return <UserContext value={user}>{props.children}</UserContext>;
}
