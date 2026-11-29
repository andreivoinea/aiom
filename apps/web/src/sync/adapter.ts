import type { UserDoc } from '../user/userDoc';

export interface Account {
  readonly uid: string;
  readonly name: string | null;
  readonly photoUrl: string | null;
}

/** The user's cloud doc as the SDK last saw it. */
export type RemoteSnapshot =
  | { readonly exists: true; readonly data: unknown }
  /** `fromCache`: the server has not answered yet (offline), so "missing" is only a guess. */
  | { readonly exists: false; readonly fromCache: boolean };

/** The cloud as sync needs it. `firebase.ts` implements it; tests use a fake. */
export interface SyncAdapter {
  /** Calls `listener` with the signed-in account (or null) once known and on every change. */
  readonly onAuthChange: (
    listener: (account: Account | null) => void,
  ) => () => void;
  /** Resolves once signed in, or quietly when the user closes the popup. */
  readonly signIn: () => Promise<void>;
  readonly signOut: () => Promise<void>;
  /**
   * Live updates of the user's doc as the server has it, including metadata-only changes (the
   * server confirming a cached answer). This browser's unconfirmed writes are not reported.
   * Returns an unsubscribe.
   */
  readonly watchDoc: (
    uid: string,
    onRemote: (remote: RemoteSnapshot) => void,
    onError: (error: unknown) => void,
  ) => () => void;
  /** Replaces the user's doc. Resolves when the server has it. */
  readonly writeDoc: (uid: string, doc: UserDoc) => Promise<void>;
}
