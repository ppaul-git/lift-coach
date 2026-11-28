import { useStore } from '../data/store';
import { Card } from '../ui/kit';

// Stage 5 builds the charts. For now, a quick summary of what's stored.
export function ProgressScreen() {
  const { sessions, weights, measurements, nutrition } = useStore();
  return (
    <div>
      <h1 className="text-3xl font-bold px-1">Progress</h1>
      <Card className="mt-4 text-sm space-y-1">
        <div>{sessions.length} sessions logged</div>
        <div>{weights.length} weigh-ins</div>
        <div>{measurements.length} measurement entries</div>
        <div>{nutrition.length} nutrition check-ins</div>
        <div className="text-muted pt-2">Charts arrive in Stage 5.</div>
      </Card>
    </div>
  );
}
