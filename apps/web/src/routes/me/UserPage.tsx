import { AccountSection } from './AccountSection';
import { ImportSection } from './ImportSection';
import { ManualStatsSection } from './ManualStatsSection';

export function UserPage() {
  return (
    <div class="space-y-4">
      <h1 class="text-2xl font-semibold">Your page</h1>
      <AccountSection />
      <ImportSection />
      <ManualStatsSection />
    </div>
  );
}
