import type { ParentProps } from 'solid-js';
import {
  MAX_BACKUPS,
  PROBE_KEY,
  REPLACED_KEY,
  SIGNED_IN_KEY,
  STORAGE_KEY,
  UNREADABLE_KEY,
} from '../user/storage';
import { CONTACT_EMAIL, CONTROLLER_NAME } from './privacyContact';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const list = 'list-disc space-y-1 pl-5';

function Part(props: ParentProps<{ title: string }>) {
  return (
    <section class="space-y-2">
      <h2 class="text-lg font-semibold">{props.title}</h2>
      {props.children}
    </section>
  );
}

export function Privacy() {
  return (
    <article class="max-w-prose space-y-6">
      <div class="space-y-1">
        <h1 class="text-2xl font-semibold">Privacy</h1>
        <p class={muted}>
          Last updated: <time datetime="2026-11-29">29 November 2026</time>
        </p>
      </div>
      <p>
        AIOM is a free, non-commercial companion app for Idle Obelisk Miner.
        This page says what data it keeps, where, why, and how to get it back or
        have it deleted.
      </p>

      <Part title="Who runs AIOM">
        <p>
          {CONTROLLER_NAME} runs AIOM and decides how your data is used (the
          controller under the GDPR). Contact: {CONTACT_EMAIL}.
        </p>
      </Part>

      <Part title="Signing in is optional">
        <p>
          Without signing in, your tools and stats stay in this browser only and
          nothing syncs.
        </p>
        <ul class={list}>
          <li>
            In a browser with no sign-in to restore, if you never click "Sign
            in", AIOM doesn't load Firebase's sign-in and sync code. The site
            itself is served by Firebase Hosting (see Why).
          </li>
          <li>
            When you click "Sign in", AIOM loads Firebase, which contacts
            Google. This happens even if you close the sign-in window or sign-in
            fails.
          </li>
          <li>
            If you were signed in the last time you used AIOM in this browser,
            AIOM loads Firebase when it starts, to restore your sign-in.
          </li>
        </ul>
      </Part>

      <Part title="What is stored in the cloud">
        <p>
          When you sign in, AIOM keeps one document for your account in Google
          Cloud Firestore, named by your account's user ID. It holds:
        </p>
        <ul class={list}>
          <li>the tools you enabled;</li>
          <li>
            the game export you pasted or picked as a file, and when you
            imported it. Only outer whitespace and a leading byte order mark are
            trimmed from its text, so every field in the export is stored;
          </li>
          <li>
            the stats you entered by hand, including values AIOM can't use;
          </li>
          <li>when your data last changed, and its format version.</li>
        </ul>
        <p>AIOM adds no name, email address or photo to it.</p>
      </Part>

      <Part title="What your sign-in holds">
        <p>
          You sign in with Google through Firebase Authentication. It keeps your
          user ID, email address, display name, profile photo URL, your Google
          account ID, and when you created the account and last signed in. AIOM
          shows your name and photo, and its own code never reads your email
          address. AIOM uses the address only to check that a request you email
          comes from your account, and to answer it. Your photo loads from
          Google's servers.
        </p>
        <p>
          To sign you in, Firebase also loads a script from Google
          (apis.google.com) and a hidden sign-in frame into AIOM's pages. On a
          computer this happens when you click "Sign in". On phones, tablets,
          Safari and iOS it also happens each time you open AIOM while signed
          in. These requests send Google your IP address and browser details,
          and Google's cookies where your browser allows them.
        </p>
      </Part>

      <Part title="What stays in your browser">
        <p>
          AIOM saves these in this browser's local storage. Unless noted, they
          stay until you clear this site's data, also after you sign out:
        </p>
        <ul class={list}>
          <li>
            <code>{STORAGE_KEY}</code>: your tools and stats, the account they
            belong to, and whether they are synced;
          </li>
          <li>
            <code>{REPLACED_KEY}</code>: up to {MAX_BACKUPS} earlier versions of
            your data that sync replaced, with the account each belonged to, and
            when and why. Once there are {MAX_BACKUPS}, each new one pushes out
            the oldest. AIOM never uploads them;
          </li>
          <li>
            <code>{UNREADABLE_KEY}</code>: only if saved data could not be read,
            a copy kept aside so it isn't lost;
          </li>
          <li>
            <code>{SIGNED_IN_KEY}</code>: whether to restore your sign-in after
            a reload. Cleared when you sign out;
          </li>
          <li>
            <code>{PROBE_KEY}</code>: a test that storage works.
          </li>
        </ul>
        <p>
          If this browser blocks local storage, AIOM keeps your tools and stats
          only in memory, and they are gone when you close the page.
        </p>
        <p>Once AIOM loads Firebase, Firebase saves:</p>
        <ul class={list}>
          <li>
            your sign-in session, the account details above and sign-in tokens:
            in IndexedDB, or else in local storage, in session storage (until
            you close the tab) or only in memory (until you close the page).
            Signing out removes the session; its empty store remains;
          </li>
          <li>
            a usage record: the dates of the days the Firebase library ran, with
            its version. It holds at most 30 days; each new day past that drops
            the oldest. It is kept in IndexedDB, or else only in memory (until
            you close the page), and written as soon as Firebase loads, even if
            you cancel sign-in. Firebase sends it to Google with its requests.
            Sent days are removed, and the date of the last send is kept. It
            stays after you sign out and holds no account or game data.
          </li>
        </ul>
        <p>
          AIOM sets no cookies. The Google sign-in window is Google's own page
          and uses Google's cookies.
        </p>
        <p>
          Signing out first tries to send any change still waiting to be saved,
          but doesn't wait for it. A change that doesn't get through stays in
          this browser, unless AIOM could not save it there. It is usually sent
          the next time you sign in here with the same account. If that account
          has a newer change by then, or you sign in with another account, it is
          usually kept as one of the backups above instead. AIOM shows you as
          signed out only after Firebase has removed your sign-in session from
          this browser. If that fails, AIOM says so and you can try again. Your
          tools, stats and backups stay in this browser. To remove them, clear
          this site's data in your browser settings.
        </p>
      </Part>

      <Part title="Why">
        <ul class={list}>
          <li>
            Sync and sign-in: your cloud document and your sign-in account, to
            sync your tools and stats across your devices. Legal basis:
            providing the service you sign up for (Art. 6(1)(b) GDPR).
          </li>
          <li>
            Sign-in security: Firebase Authentication uses your IP address and
            browser details (user agent) to keep sign-in secure and prevent
            abuse.
          </li>
          <li>
            Serving this site: Firebase Hosting receives the IP address of every
            visitor, signed in or not. Google uses it to detect abuse and to
            give site owners detailed usage analysis.
          </li>
          <li>
            Firebase telemetry: the usage record above, which Firebase sends to
            Google with its requests.
          </li>
        </ul>
        <p>
          Legal basis for the IP addresses and the usage record: AIOM's
          legitimate interest in keeping the site secure and working (GDPR Art.
          6(1)(f)).
        </p>
        <p>
          AIOM's own code has no analytics, ads or tracking, and AIOM doesn't
          sell your data. AIOM makes no automated decisions about you and does
          no profiling.
        </p>
      </Part>

      <Part title="Who processes it">
        <p>
          AIOM shares your data with no one except Google. For the data AIOM
          keeps in Firebase, your cloud document and your sign-in account,
          Google acts for AIOM as a processor, together with its subprocessors,
          under the{' '}
          <a
            href="https://cloud.google.com/terms/data-processing-addendum"
            class="text-link"
          >
            Cloud Data Processing Addendum
          </a>
          , part of the Google Cloud terms that cover Cloud Firestore and
          Firebase Authentication. Firebase Hosting is covered by the{' '}
          <a
            href="https://firebase.google.com/terms/data-processing-terms"
            class="text-link"
          >
            Firebase Data Processing and Security Terms
          </a>
          .
        </p>
        <p>
          Google handles its own service data, such as Firebase Hosting's
          request logs, under its own terms, including to improve its services.
          The Google sign-in window, the script from apis.google.com and your
          profile photo are also covered by Google's own privacy policy. See{' '}
          <a href="https://policies.google.com/privacy" class="text-link">
            Google's privacy policy
          </a>{' '}
          and{' '}
          <a
            href="https://firebase.google.com/support/privacy"
            class="text-link"
          >
            Privacy and Security in Firebase
          </a>
          .
        </p>
      </Part>

      <Part title="Where">
        <ul class={list}>
          <li>
            Your cloud document: in the EU, Firestore location <code>eur3</code>{' '}
            (Belgium and the Netherlands, with Finland as a witness region).
          </li>
          <li>
            Your sign-in account: Firebase Authentication runs only in the
            United States.
          </li>
          <li>Firebase Hosting: Google's global network.</li>
        </ul>
        <p>
          Google LLC is certified under the EU-U.S. Data Privacy Framework and
          its Swiss and UK counterparts, which Google relies on for transfers to
          the United States. For the data Google processes for AIOM, Google's
          data processing terms apply standard contractual clauses where it goes
          to a country that European data protection law doesn't recognize as
          adequate and no such framework or other transfer solution can be used.
          See{' '}
          <a
            href="https://firebase.google.com/support/privacy"
            class="text-link"
          >
            Privacy and Security in Firebase
          </a>
          .
        </p>
      </Part>

      <Part title="How long">
        <ul class={list}>
          <li>
            Your cloud document and your sign-in account: until you ask for them
            to be deleted. AIOM never deletes them on its own. Once your sign-in
            account is deleted, Google removes it from its live and backup
            systems within 180 days.
          </li>
          <li>Google keeps sign-in IP addresses for a few weeks.</li>
          <li>Firebase Hosting keeps IP addresses for a few months.</li>
          <li>Your browser: as listed under "What stays in your browser".</li>
        </ul>
      </Part>

      <Part title="Get a copy">
        <p>
          Your user page shows your stats, and your export is the text you took
          from the game. For a copy of your cloud document and your sign-in
          account details, email {CONTACT_EMAIL} from the Google address you
          sign in with. AIOM checks that the request comes from your account's
          own Google address.
        </p>
      </Part>

      <Part title="Delete your data">
        <p>
          The app has no delete button yet. To have your cloud document and your
          sign-in account deleted, email {CONTACT_EMAIL} from the Google address
          you sign in with. AIOM checks that the request comes from your
          account's own Google address, deletes both and tells you when it is
          done.
        </p>
        <p>
          To remove data from a browser, clear this site's data in that
          browser's settings.
        </p>
      </Part>

      <Part title="Your rights">
        <p>
          Under the GDPR you can ask to see your data, correct it, delete it,
          restrict or object to its use, and get it in a portable format. For
          any of these, email {CONTACT_EMAIL} from the Google address you sign
          in with. The GDPR requires an answer within one month of your request
          (Art. 12(3)).
        </p>
      </Part>

      <Part title="Changes">
        <p>When this changes, this page and its date are updated.</p>
      </Part>
    </article>
  );
}
