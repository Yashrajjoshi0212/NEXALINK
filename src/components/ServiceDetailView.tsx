import { useState } from 'react';
import { AlertCircle, ArrowLeft, Calendar, Check, Clock, MapPin, Star } from 'lucide-react';
import { BHOPAL_AREAS, TIME_SLOTS, getLocalDateISO } from '../data/seedData';
import { bookingsApi, reviewsApi } from '../services/storageApi';
import { Booking, ServiceItem, User } from '../types';
import { ServiceImage } from './ServiceImage';

export interface BookingDraft {
  date: string;
  timeSlot: string;
  area: string;
  address: string;
  notes: string;
}

interface ServiceDetailViewProps {
  service: ServiceItem;
  user: User | null;
  initialDraft?: BookingDraft;
  onBack: () => void;
  onRequireAuth: (draft: BookingDraft) => void;
  onBookingCreated: (booking: Booking) => void;
}

export function ServiceDetailView({
  service,
  user,
  initialDraft,
  onBack,
  onRequireAuth,
  onBookingCreated,
}: ServiceDetailViewProps) {
  const minDate = getLocalDateISO(0);
  const [date, setDate] = useState(initialDraft?.date || minDate);
  const [timeSlot, setTimeSlot] = useState(initialDraft?.timeSlot || TIME_SLOTS[0]);
  const [area, setArea] = useState(
    initialDraft?.area || user?.area || service.areas[0] || BHOPAL_AREAS[0]
  );
  const [address, setAddress] = useState(initialDraft?.address || '');
  const [notes, setNotes] = useState(initialDraft?.notes || '');
  const [error, setError] = useState<string | null>(null);

  const reviews = reviewsApi.listForService(service.id);
  const stats = reviewsApi.getServiceStats(service.id);

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!date) {
      setError('Choose a date for the visit.');
      return;
    }
    if (address.trim().length < 8) {
      setError('Enter your house or flat number and nearby Bhopal landmark so the provider can reach you.');
      return;
    }

    if (!user) {
      onRequireAuth({ date, timeSlot, area, address, notes });
      return;
    }

    if (user.role === 'provider') {
      setError('You are signed in as a provider. Sign out and sign in as a customer to book a service.');
      return;
    }

    const res = bookingsApi.create({
      service,
      customer: user,
      date,
      timeSlot,
      area,
      address,
      notes,
    });

    if (!res.ok || !res.data) {
      setError(res.error ?? 'Could not complete your booking.');
      return;
    }

    onBookingCreated(res.data);
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917] min-h-[44px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to services</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-[#E5E2DC] aspect-[16/10]">
            <ServiceImage category={service.category} className="w-full h-full" />
          </div>

          <section className="pb-6 border-b border-[#E5E2DC]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#57534E]">
              <span>{service.category}</span>
              <span aria-hidden="true">·</span>
              <span>Provided by {service.providerName}</span>
              {stats.average !== null ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#1C1917] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                    {stats.average.toFixed(1)} ({stats.count} {stats.count === 1 ? 'review' : 'reviews'})
                  </span>
                </>
              ) : null}
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              {service.title}
            </h1>
            <p className="mt-3 text-base text-[#57534E] max-w-[62ch]">{service.description}</p>

            <div className="mt-5 flex flex-wrap gap-6 text-sm">
              <div>
                <span className="text-[#57534E]">Standard charge: </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">Rs {service.priceRs}</span>
              </div>
              <div>
                <span className="text-[#57534E]">Estimated time: </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">{service.durationLabel}</span>
              </div>
            </div>
          </section>

          <section className="pb-6 border-b border-[#E5E2DC]">
            <h2 className="text-lg font-semibold text-[#1C1917]">What is included</h2>
            <ul className="mt-3 space-y-2.5">
              {service.includedItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#1C1917]">
                  <Check className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-[#57534E]">
              Primary Bhopal coverage: {service.areas.join(', ')}. Spare parts, if needed, are billed at actual market price with your approval.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1C1917]">
              Customer reviews {reviews.length > 0 ? `(${reviews.length})` : ''}
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-sm text-[#57534E]">
                No reviews yet for this service. Book a visit and share your feedback once completed.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
                {reviews.map((review) => (
                  <li key={review.id} className="py-4">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-[#1C1917]">{review.customerName}</span>
                      <span className="inline-flex items-center gap-1 text-[#1C1917] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                        {review.rating}/5
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#57534E] max-w-[62ch]">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-[#1C1917]">Schedule your visit</h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Pay Rs {service.priceRs} directly after the work is done.
            </p>

            <form onSubmit={handleBook} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="book-date" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                  Service date
                </label>
                <div className="relative flex items-center">
                  <Calendar
                    className="w-4 h-4 text-[#57534E] absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="book-date"
                    type="date"
                    min={minDate}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-lg text-[#1C1917] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="book-slot" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                  Time slot
                </label>
                <div className="relative flex items-center">
                  <Clock
                    className="w-4 h-4 text-[#57534E] absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="book-slot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-lg text-[#1C1917]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="book-area" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                  Bhopal locality
                </label>
                <div className="relative flex items-center">
                  <MapPin
                    className="w-4 h-4 text-[#57534E] absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="book-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-lg text-[#1C1917]"
                  >
                    {BHOPAL_AREAS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="book-address" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                  House / flat number and landmark
                </label>
                <textarea
                  id="book-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. House 42, Sector B, near 10 No. Stop"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60"
                />
              </div>

              <div>
                <label htmlFor="book-notes" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                  Work note (optional)
                </label>
                <input
                  id="book-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Gate bell is on the left pillar"
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60"
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FAF9F6] border border-[#B45309] text-sm text-[#1C1917]"
                >
                  <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              <button
                type="submit"
                className="w-full min-h-[48px] px-4 py-2.5 text-sm font-medium bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] active:scale-[0.99] transition-all duration-150 cursor-pointer"
              >
                {user ? `${service.actionLabel} — Rs ${service.priceRs}` : `Sign in to ${service.actionLabel.toLowerCase()}`}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
