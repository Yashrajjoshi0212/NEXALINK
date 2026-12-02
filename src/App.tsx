import { useState } from 'react';
import { AuthView } from './components/AuthView';
import { BookingsListView, classifyBookingTab } from './components/BookingsListView';
import { CustomerServicesView } from './components/CustomerServicesView';
import { AppView, Header } from './components/Header';
import { ProviderEarningsView } from './components/ProviderEarningsView';
import { ProviderJobsView } from './components/ProviderJobsView';
import { BookingDraft, ServiceDetailView } from './components/ServiceDetailView';
import { authApi, servicesApi } from './services/storageApi';
import { Booking, BookingTab, ServiceItem, User } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(() => authApi.getCurrentUser());
  const [view, setView] = useState<AppView>(() => {
    const current = authApi.getCurrentUser();
    return current?.role === 'provider' ? 'provider-jobs' : 'services';
  });
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [pendingDraft, setPendingDraft] = useState<BookingDraft | undefined>(undefined);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const [bookingsInitialTab, setBookingsInitialTab] = useState<BookingTab>('Ongoing');
  const [justBookedId, setJustBookedId] = useState<string | null>(null);

  const selectedService: ServiceItem | undefined = selectedServiceId
    ? servicesApi.getById(selectedServiceId)
    : undefined;

  function handleNavigate(nextView: AppView) {
    setSelectedServiceId(null);
    setAuthReason(undefined);
    setView(nextView);
  }

  function handleLogout() {
    authApi.logout();
    setUser(null);
    setSelectedServiceId(null);
    setPendingDraft(undefined);
    setJustBookedId(null);
    setView('services');
  }

  function handleAuthSuccess(signedInUser: User) {
    setUser(signedInUser);
    setAuthReason(undefined);
    if (signedInUser.role === 'provider') {
      setSelectedServiceId(null);
      setPendingDraft(undefined);
      setView('provider-jobs');
      return;
    }
    if (selectedServiceId) {
      setView('services');
      return;
    }
    setView('services');
  }

  function handleBookingCreated(booking: Booking) {
    setSelectedServiceId(null);
    setPendingDraft(undefined);
    setJustBookedId(booking.id);
    setBookingsInitialTab(classifyBookingTab(booking));
    setView('bookings');
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] flex flex-col">
      <Header
        user={user}
        activeView={view}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14">
        {view === 'auth' ? (
          <AuthView
            onSuccess={handleAuthSuccess}
            onCancel={() => {
              setAuthReason(undefined);
              setView('services');
            }}
            reasonMessage={authReason}
          />
        ) : user?.role === 'provider' ? (
          view === 'provider-earnings' ? (
            <ProviderEarningsView
              user={user}
              onBackToJobs={() => setView('provider-jobs')}
            />
          ) : (
            <ProviderJobsView
              user={user}
              onOpenEarnings={() => setView('provider-earnings')}
            />
          )
        ) : view === 'bookings' ? (
          <BookingsListView
            key={`${user?.id ?? 'guest'}-${bookingsInitialTab}-${justBookedId ?? ''}`}
            user={user}
            initialTab={bookingsInitialTab}
            justBookedId={justBookedId}
            onBrowseServices={() => {
              setJustBookedId(null);
              setView('services');
            }}
            onSignIn={() => {
              setAuthReason('Sign in as a customer to view and review your bookings.');
              setView('auth');
            }}
          />
        ) : selectedService ? (
          <ServiceDetailView
            service={selectedService}
            user={user}
            initialDraft={pendingDraft}
            onBack={() => {
              setSelectedServiceId(null);
              setPendingDraft(undefined);
            }}
            onRequireAuth={(draft) => {
              setPendingDraft(draft);
              setAuthReason(
                `Sign in or create a customer account to complete your booking for "${selectedService.title}".`
              );
              setView('auth');
            }}
            onBookingCreated={handleBookingCreated}
          />
        ) : (
          <CustomerServicesView
            user={user}
            onSelectService={(srv) => {
              setPendingDraft(undefined);
              setSelectedServiceId(srv.id);
            }}
            onOpenBookings={() => {
              setJustBookedId(null);
              setView('bookings');
            }}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E5E2DC] py-6 text-sm text-[#57534E]">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between gap-4">
          <span>CoopServe — Bhopal Household Services Cooperative</span>
          <span>Arera Colony · MP Nagar · Hoshangabad Road · Kolar Road</span>
        </div>
      </footer>
    </div>
  );
}
