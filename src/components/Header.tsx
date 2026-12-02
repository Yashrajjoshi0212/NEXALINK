import { Briefcase, CalendarCheck, IndianRupee, LogOut, Search, User as UserIcon } from 'lucide-react';
import { User } from '../types';

export type AppView = 'services' | 'bookings' | 'provider-jobs' | 'provider-earnings' | 'auth';

interface HeaderProps {
  user: User | null;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export function Header({ user, activeView, onNavigate, onLogout }: HeaderProps) {
  const isProvider = user?.role === 'provider';

  const navItems: { id: AppView; label: string; icon: typeof Search }[] = isProvider
    ? [
        { id: 'provider-jobs', label: 'Jobs', icon: Briefcase },
        { id: 'provider-earnings', label: 'Earnings', icon: IndianRupee },
      ]
    : [
        { id: 'services', label: 'Services', icon: Search },
        { id: 'bookings', label: 'My Bookings', icon: CalendarCheck },
      ];

  return (
    <>
      <header className="md:sticky md:top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E5E2DC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate(isProvider ? 'provider-jobs' : 'services')}
            className="text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] flex items-center"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            CoopServe
          </button>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`text-sm whitespace-nowrap shrink-0 min-h-[44px] px-1 border-b-2 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-[#B45309] text-[#1C1917] font-semibold'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-sm text-[#57534E] whitespace-nowrap max-w-[180px] truncate">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:text-[#B45309] min-h-[44px] px-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] text-sm font-medium bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile thumb-zone navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-[#E5E2DC] h-14 px-2"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-3 h-full max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer transition-colors duration-150 ${
                  active ? 'text-[#B45309] font-semibold' : 'text-[#57534E]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => (user ? onLogout() : onNavigate('auth'))}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer transition-colors duration-150 ${
              activeView === 'auth' ? 'text-[#B45309] font-semibold' : 'text-[#57534E]'
            }`}
          >
            {user ? (
              <>
                <LogOut className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] whitespace-nowrap">Sign out</span>
              </>
            ) : (
              <>
                <UserIcon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] whitespace-nowrap">Account</span>
              </>
            )}
          </button>
        </div>
      </nav>
    </>
  );
}
