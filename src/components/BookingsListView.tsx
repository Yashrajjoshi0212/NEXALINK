import { useMemo, useState } from 'react';
import { AlertCircle, Star } from 'lucide-react';
import { getLocalDateISO } from '../data/seedData';
import { bookingsApi, reviewsApi } from '../services/storageApi';
import { Booking, BookingTab, User } from '../types';
import { ServiceImage } from './ServiceImage';
import { StatusProgress } from './StatusProgress';

interface BookingsListViewProps {
  user: User | null;
  initialTab?: BookingTab;
  justBookedId?: string | null;
  onBrowseServices: () => void;
  onSignIn: () => void;
}

export function classifyBookingTab(booking: Booking): BookingTab {
  if (booking.status === 'Completed' || booking.rejectedByProvider) {
    return 'Completed';
  }
  const today = getLocalDateISO(0);
  if (
    booking.status === 'On the way' ||
    booking.status === 'In progress' ||
    booking.date <= today
  ) {
    return 'Ongoing';
  }
  return 'Upcoming';
}

export function BookingsListView({
  user,
  initialTab = 'Ongoing',
  justBookedId,
  onBrowseServices,
  onSignIn,
}: BookingsListViewProps) {
  const [activeTab, setActiveTab] = useState<BookingTab>(initialTab);
  const [refreshTick, setRefreshTick] = useState(0);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  const bookings = useMemo(() => {
    void refreshTick;
    if (!user) return [];
    return bookingsApi.listForCustomer(user.id);
  }, [user, refreshTick]);

  const grouped = useMemo(() => {
    const ongoing: Booking[] = [];
    const upcoming: Booking[] = [];
    const completed: Booking[] = [];
    for (const b of bookings) {
      const tab = classifyBookingTab(b);
      if (tab === 'Ongoing') ongoing.push(b);
      else if (tab === 'Upcoming') upcoming.push(b);
      else completed.push(b);
    }
    return { Ongoing: ongoing, Upcoming: upcoming, Completed: completed };
  }, [bookings]);

  if (!user) {
    return (
      <section className="py-8 max-w-[55ch]">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1C1917]">My Bookings</h1>
        <p className="mt-2 text-base text-[#57534E]">
          Sign in with your customer account to track ongoing visits, upcoming slots, and completed services.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] cursor-pointer"
          >
            Sign in to view bookings
          </button>
          <button
            type="button"
            onClick={onBrowseServices}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] rounded-lg hover:border-[#1C1917] cursor-pointer"
          >
            Browse services
          </button>
        </div>
      </section>
    );
  }

  function handleSaveReview(e: React.FormEvent, booking: Booking) {
    e.preventDefault();
    if (!user) return;
    setReviewError(null);
    const res = reviewsApi.create({
      booking,
      customer: user,
      rating,
      comment,
    });
    if (!res.ok) {
      setReviewError(res.error ?? 'Could not save your review.');
      return;
    }
    setReviewingId(null);
    setComment('');
    setRating(5);
    setRefreshTick((t) => t + 1);
  }

  const tabs: BookingTab[] = ['Ongoing', 'Upcoming', 'Completed'];
  const visibleBookings = grouped[activeTab];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1C1917]">My Bookings</h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Live cooperative booking status shared directly with your assigned provider.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseServices}
          className="self-start sm:self-auto min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] bg-white rounded-lg hover:border-[#1C1917] cursor-pointer whitespace-nowrap"
        >
          Book another service
        </button>
      </div>

      <div className="flex items-center gap-1 border-b border-[#E5E2DC]" role="tablist" aria-label="Booking status tabs">
        {tabs.map((tab) => {
          const active = activeTab === tab;
          const count = grouped[tab].length;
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
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {visibleBookings.length === 0 ? (
        <div className="py-10 border-b border-[#E5E2DC] max-w-[58ch]">
          <h2 className="text-lg font-semibold text-[#1C1917]">
            No {activeTab.toLowerCase()} bookings
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E]">
            {activeTab === 'Ongoing'
              ? 'Services scheduled for today or currently in progress appear here.'
              : activeTab === 'Upcoming'
              ? 'Services booked for future dates appear here until the day of the visit.'
              : 'Finished visits appear here so you can rate and review the work.'}
          </p>
          <button
            type="button"
            onClick={onBrowseServices}
            className="mt-4 min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] cursor-pointer"
          >
            Browse Bhopal services
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
          {visibleBookings.map((booking) => {
            const existingReview = reviewsApi.getForBooking(booking.id);
            const isWritingReview = reviewingId === booking.id;
            const isNew = justBookedId === booking.id;

            return (
              <li key={booking.id} className="py-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#E5E2DC] shrink-0 mt-0.5">
                      <ServiceImage category={booking.category} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                        <span>{booking.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{booking.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{booking.timeSlot}</span>
                        {isNew ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#B45309]">Just booked</span>
                          </>
                        ) : null}
                      </div>
                      <h2 className="mt-1 text-lg font-semibold text-[#1C1917]">
                        {booking.serviceTitle}
                      </h2>
                      <p className="mt-1 text-sm text-[#57534E]">
                        Provider: <span className="text-[#1C1917] font-medium">{booking.providerName}</span> · {booking.area} — {booking.address}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0 pl-[78px] sm:pl-0">
                    <div className="text-base font-semibold text-[#1C1917] tabular-nums">
                      Rs {booking.priceRs}
                    </div>
                    <div className="text-sm font-medium text-[#B45309]">
                      {booking.rejectedByProvider ? 'Declined' : booking.status}
                    </div>
                  </div>
                </div>

                <StatusProgress status={booking.status} rejected={booking.rejectedByProvider} />

                {booking.status === 'Completed' && !booking.rejectedByProvider ? (
                  <div className="pt-2">
                    {existingReview ? (
                      <div className="pt-2 text-sm text-[#57534E]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#1C1917] tabular-nums mr-2">
                          <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                          Your rating: {existingReview.rating}/5
                        </span>
                        <span>“{existingReview.comment}”</span>
                      </div>
                    ) : isWritingReview ? (
                      <form
                        onSubmit={(e) => handleSaveReview(e, booking)}
                        className="mt-2 bg-white border border-[#E5E2DC] rounded-lg p-4 space-y-3 max-w-xl"
                        noValidate
                      >
                        <div>
                          <span className="block text-sm font-medium text-[#1C1917] mb-1.5">
                            Rate this service
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((starValue) => (
                              <button
                                key={starValue}
                                type="button"
                                onClick={() => setRating(starValue)}
                                aria-label={`Rate ${starValue} out of 5 stars`}
                                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md border border-[#E5E2DC] hover:border-[#B45309] cursor-pointer"
                              >
                                <Star
                                  className={`w-5 h-5 ${
                                    starValue <= rating
                                      ? 'fill-[#B45309] text-[#B45309]'
                                      : 'text-[#57534E]/40'
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor={`review-text-${booking.id}`}
                            className="block text-sm font-medium text-[#1C1917] mb-1.5"
                          >
                            How did {booking.providerName} do?
                          </label>
                          <textarea
                            id={`review-text-${booking.id}`}
                            rows={2}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share punctuality, cleanliness, or quality of work"
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-md text-[#1C1917]"
                          />
                        </div>

                        {reviewError ? (
                          <div
                            role="alert"
                            className="flex items-start gap-2 text-sm text-[#B45309]"
                          >
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{reviewError}</span>
                          </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="submit"
                            className="min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-md hover:bg-[#92400E] cursor-pointer"
                          >
                            Post review
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReviewingId(null);
                              setReviewError(null);
                            }}
                            className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewingId(booking.id);
                          setRating(5);
                          setComment('');
                          setReviewError(null);
                        }}
                        className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] bg-white rounded-md hover:border-[#B45309] cursor-pointer"
                      >
                        Rate and review
                      </button>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
