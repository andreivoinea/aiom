import { AccountSection } from './AccountSection';
import { ImportSection } from './ImportSection';
import { RecoverySection } from './RecoverySection';
import { StatsGrid } from './StatsGrid';

export function UserPage() {
  return (
    <div class="mx-auto max-w-5xl space-y-4">
      <h1 class="text-2xl font-semibold">Your page</h1>
      <RecoverySection />
      <AccountSection />
      <ImportSection />
      <StatsGrid />
    </div>
  );
}
