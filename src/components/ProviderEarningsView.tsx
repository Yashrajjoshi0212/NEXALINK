import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { bookingsApi } from '../services/storageApi';
import { User } from '../types';

interface ProviderEarningsViewProps {
  user: User;
  onBackToJobs: () => void;
}

export function ProviderEarningsView({ user, onBackToJobs }: ProviderEarningsViewProps) {
  const jobs = useMemo(() => bookingsApi.listForProvider(user), [user]);

  const completedJobs = useMemo(
    () => jobs.filter((j) => j.status === 'Completed'),
    [jobs]
  );

  const activeJobs = useMemo(
    () =>
      jobs.filter(
        (j) =>
          j.status === 'Accepted' ||
          j.status === 'On the way' ||
          j.status === 'In progress'
      ),
    [jobs]
  );

  const totalEarnedRs = completedJobs.reduce((sum, j) => sum + j.priceRs, 0);
  const inProgressRs = activeJobs.reduce((sum, j) => sum + j.priceRs, 0);

  return (
    <div className="space-y-8">
      <div>
        <button
          type="button"
          onClick={onBackToJobs}
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917] min-h-[44px] mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to jobs</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1C1917]">Earnings</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Summary of completed cooperative payouts for {user.name}.
        </p>
      </div>

      <section className="bg-white border border-[#E5E2DC] rounded-lg p-6 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-[#57534E]">Total earned</div>
            <div className="mt-1 text-3xl font-semibold text-[#1C1917] tabular-nums">
              Rs {totalEarnedRs.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-sm text-[#57534E]">Completed jobs</div>
            <div className="mt-1 text-3xl font-semibold text-[#1C1917] tabular-nums">
              {completedJobs.length}
            </div>
          </div>
          <div>
            <div className="text-sm text-[#57534E]">Upcoming from active jobs</div>
            <div className="mt-1 text-3xl font-semibold text-[#B45309] tabular-nums">
              Rs {inProgressRs.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Completed job payouts" className="space-y-3">
        <h2 className="text-xl font-semibold text-[#1C1917]">Completed job ledger</h2>
        {completedJobs.length === 0 ? (
          <p className="py-8 border-t border-b border-[#E5E2DC] text-sm text-[#57534E] max-w-[58ch]">
            No completed jobs yet. Once you mark an accepted job as completed, the payout appears here.
          </p>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
            {completedJobs.map((job) => (
              <li
                key={job.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <div className="text-xs text-[#57534E] tabular-nums">
                    {job.date} · {job.area}
                  </div>
                  <div className="text-base font-medium text-[#1C1917]">{job.serviceTitle}</div>
                  <div className="text-sm text-[#57534E]">Customer: {job.customerName}</div>
                </div>
                <div className="text-base font-semibold text-[#1C1917] tabular-nums sm:text-right">
                  Rs {job.priceRs.toLocaleString('en-IN')}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
