import { useContext } from 'solid-js';
import { UserContext } from '../../user/store';
import { Section } from './Section';

export function AccountSection() {
  const user = useContext(UserContext);
  return (
    <Section title="Account">
      <p class="text-sm text-slate-600 dark:text-slate-400">
        {user.persistent
          ? 'Local only: your data is saved in this browser.'
          : 'Local only: this browser blocks storage, so changes are lost when the tab closes.'}
      </p>
    </Section>
  );
}
