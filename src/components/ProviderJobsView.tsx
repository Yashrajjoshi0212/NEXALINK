import { useMemo, useState } from 'react';
import { bookingsApi } from '../services/storageApi';
import { Booking, BookingStatus, BookingTab, User } from '../types';
import { classifyBookingTab } from './BookingsListView';
import { ServiceImage } from './ServiceImage';
import { StatusProgress } from './StatusProgress';

interface ProviderJobsViewProps {
  user: User;
  onOpenEarnings: () => void;
}

const NEXT_ACTION: Record<
  Exclude<BookingStatus, 'Booked' | 'Completed'>,
  { nextStatus: BookingStatus; label: string }
> = {
  Accepted: { nextStatus: 'On the way', label: 'Mark on the way' },
  'On the way': { nextStatus: 'In progress', label: 'Start job' },
  'In progress': { nextStatus: 'Completed', label: 'Mark completed' },
};

export function ProviderJobsView({ user, onOpenEarnings }: ProviderJobsViewProps) {
  const [activeTab, setActiveTab] = useState<BookingTab>('Ongoing');
  const [refreshTick, setRefreshTick] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const allJobs = useMemo(() => {
    void refreshTick;
    return bookingsApi.listForProvider(user);
  }, [user, refreshTick]);

  const incomingRequests = useMemo(
    () => allJobs.filter((b) => b.status === 'Booked'),
    [allJobs]
  );

  const acceptedJobs = useMemo(
    () => allJobs.filter((b) => b.status !== 'Booked'),
    [allJobs]
  );

  const grouped = useMemo(() => {
    const ongoing: Booking[] = [];
    const upcoming: Booking[] = [];
    const completed: Booking[] = [];
    for (const job of acceptedJobs) {
      const tab = classifyBookingTab(job);
      if (tab === 'Ongoing') ongoing.push(job);
      else if (tab === 'Upcoming') upcoming.push(job);
      else completed.push(job);
    }
    return { Ongoing: ongoing, Upcoming: upcoming, Completed: completed };
  }, [acceptedJobs]);

  const totalEarnedRs = useMemo(
    () =>
      grouped.Completed.reduce((sum, job) => sum + job.priceRs, 0),
    [grouped.Completed]
  );

  function handleAccept(booking: Booking) {
    const res = bookingsApi.updateStatus(booking.id, 'Accepted', user);
    if (res.ok && res.data) {
      const destination = classifyBookingTab(res.data);
      setActiveTab(destination);
      setFeedback(`Accepted "${booking.serviceTitle}" for ${booking.area}. Moved to ${destination}.`);
      setRefreshTick((t) => t + 1);
    }
  }

  function handleReject(booking: Booking) {
    const res = bookingsApi.rejectRequest(booking.id);
    if (res.ok) {
      setFeedback(`Declined request in ${booking.area}.`);
      setRefreshTick((t) => t + 1);
    }
  }

  function handleAdvanceStatus(booking: Booking, nextStatus: BookingStatus) {
    const res = bookingsApi.updateStatus(booking.id, nextStatus, user);
    if (res.ok && res.data) {
      if (nextStatus === 'Completed') {
        setActiveTab('Completed');
      }
      setFeedback(`Updated "${booking.serviceTitle}" to ${nextStatus}.`);
      setRefreshTick((t) => t + 1);
    }
  }

  const tabs: BookingTab[] = ['Ongoing', 'Upcoming', 'Completed'];
  const visibleJobs = grouped[activeTab];

  return (
    <div className="space-y-8">
      <section className="pt-2 sm:pt-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          {user.category ? (
            <div className="hidden sm:block w-16 h-14 rounded-xl overflow-hidden border border-[#E5E2DC] shrink-0">
              <ServiceImage category={user.category} className="w-full h-full" />
            </div>
          ) : null}
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              {user.category ? `${user.category} jobs` : 'Provider jobs'} — {user.area}
            </h1>
            <p className="mt-1.5 text-sm text-[#57534E] max-w-[58ch]">
              Accept incoming neighbourhood requests and update job status so customers know when you arrive.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenEarnings}
          className="self-start sm:self-auto bg-white border border-[#E5E2DC] rounded-xl px-4 py-3 text-left hover:border-[#B45309] transition-colors duration-150 cursor-pointer shrink-0"
        >
          <div className="text-xs text-[#57534E]">Total earned ({grouped.Completed.length} completed)</div>
          <div className="text-xl font-semibold text-[#1C1917] tabular-nums">
            Rs {totalEarnedRs.toLocaleString('en-IN')}
          </div>
        </button>
      </section>

      {feedback ? (
        <div
          role="status"
          className="px-4 py-3 text-sm bg-white border border-[#E5E2DC] rounded-lg text-[#1C1917]"
        >
          {feedback}
        </div>
      ) : null}

      <section aria-label="Incoming job requests" className="space-y-3">
        <h2 className="text-xl font-semibold text-[#1C1917] tabular-nums">
          Incoming requests ({incomingRequests.length})
        </h2>

        {incomingRequests.length === 0 ? (
          <p className="py-5 border-t border-b border-[#E5E2DC] text-sm text-[#57534E]">
            No new requests waiting right now. New bookings from Bhopal customers in {user.category || 'your trade'} will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
            {incomingRequests.map((req) => (
              <li key={req.id} className="py-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 max-w-[62ch]">
                    <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#E5E2DC] shrink-0 mt-0.5">
                      <ServiceImage category={req.category} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                        <span>{req.area}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{req.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{req.timeSlot}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1C1917] tabular-nums">Rs {req.priceRs}</span>
                      </div>
                      <h3 className="mt-1 text-lg font-semibold text-[#1C1917]">{req.serviceTitle}</h3>
                      <p className="mt-1 text-sm text-[#57534E]">
                        Customer: <span className="text-[#1C1917] font-medium">{req.customerName}</span> ({req.customerPhone}) — {req.address}
                      </p>
                      {req.notes ? (
                        <p className="mt-1 text-sm text-[#57534E]">Note: {req.notes}</p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAccept(req)}
                      className="min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-md hover:bg-[#92400E] active:scale-[0.99] transition-all duration-150 whitespace-nowrap cursor-pointer"
                    >
                      Accept job
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(req)}
                      className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] bg-white rounded-md hover:border-[#1C1917] whitespace-nowrap cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="My accepted bookings" className="space-y-4">
        <h2 className="text-xl font-semibold text-[#1C1917]">My Bookings</h2>

        <div className="flex items-center gap-1 border-b border-[#E5E2DC]" role="tablist" aria-label="Provider booking tabs">
          {tabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab)}
                className={`min-h-[44px] px-4 py-2 text-sm whitespace-nowrap border-b-2 transition-colors duration-150 cursor-pointer tabular-nums ${
                  active
                    ? 'border-[#B45309] text-[#1C1917] font-semibold'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab} ({grouped[tab].length})
              </button>
            );
          })}
        </div>

        {visibleJobs.length === 0 ? (
          <p className="py-8 border-b border-[#E5E2DC] text-sm text-[#57534E] max-w-[58ch]">
            {activeTab === 'Ongoing'
              ? 'No jobs scheduled for today or currently in progress. Accept an incoming request above to get started.'
              : activeTab === 'Upcoming'
              ? 'No accepted jobs scheduled for future dates yet.'
              : 'Completed jobs will appear here and add to your total earnings.'}
          </p>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
            {visibleJobs.map((job) => {
              const action =
                job.status !== 'Booked' && job.status !== 'Completed'
                  ? NEXT_ACTION[job.status]
                  : null;

              return (
                <li key={job.id} className="py-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="min-w-0 max-w-[62ch]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                        <span>{job.area}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{job.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{job.timeSlot}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1C1917] tabular-nums">Rs {job.priceRs}</span>
                      </div>
                      <h3 className="mt-1 text-lg font-semibold text-[#1C1917]">
                        {job.serviceTitle}
                      </h3>
                      <p className="mt-1 text-sm text-[#57534E]">
                        Customer: <span className="text-[#1C1917] font-medium">{job.customerName}</span> ({job.customerPhone}) — {job.address}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-medium text-[#B45309] whitespace-nowrap">
                        {job.status}
                      </span>
                      {action ? (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(job, action.nextStatus)}
                          className="min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-md hover:bg-[#92400E] active:scale-[0.99] transition-all duration-150 whitespace-nowrap cursor-pointer"
                        >
                          {action.label}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <StatusProgress status={job.status} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
