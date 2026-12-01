import { AccountSection } from './AccountSection';
import { ArrayViews } from './ArrayViews';
import { ImportSection } from './ImportSection';
import { ManualStatsSection } from './ManualStatsSection';
import { RecoverySection } from './RecoverySection';

export function UserPage() {
  return (
    <div class="mx-auto max-w-5xl space-y-4">
      <h1 class="text-2xl font-semibold">Your page</h1>
      <RecoverySection />
      <AccountSection />
      <ImportSection />
      <ArrayViews />
      <ManualStatsSection />
    </div>
  );
}
