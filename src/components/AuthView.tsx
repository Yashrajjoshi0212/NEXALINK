import { useState } from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { BHOPAL_AREAS, SERVICE_CATEGORIES } from '../data/seedData';
import { authApi } from '../services/storageApi';
import { ServiceCategory, User, UserRole } from '../types';

interface AuthViewProps {
  onSuccess: (user: User) => void;
  onCancel?: () => void;
  reasonMessage?: string;
}

export function AuthView({ onSuccess, onCancel, reasonMessage }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [area, setArea] = useState(BHOPAL_AREAS[0]);
  const [category, setCategory] = useState<ServiceCategory>('Plumbing');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === 'login') {
      const res = authApi.login(phone, password, role);
      if (!res.ok || !res.data) {
        setError(res.error ?? 'Could not sign in.');
        return;
      }
      onSuccess(res.data);
      return;
    }

    const res = authApi.register({
      name,
      phone,
      password,
      role,
      area,
      category: role === 'provider' ? category : undefined,
    });
    if (!res.ok || !res.data) {
      setError(res.error ?? 'Could not create account.');
      return;
    }
    onSuccess(res.data);
  }

  function handleQuickDemo(userId: string) {
    setError(null);
    const res = authApi.quickSignInById(userId);
    if (res.ok && res.data) {
      onSuccess(res.data);
    } else {
      setError(res.error ?? 'Could not open demo account.');
    }
  }

  return (
    <section className="max-w-lg mx-auto py-4 sm:py-8">
      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917] mb-6 min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to services</span>
        </button>
      ) : null}

      <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1C1917]">
          {mode === 'login' ? 'Sign in to CoopServe' : 'Join CoopServe Bhopal'}
        </h1>
        <p className="mt-2 text-sm text-[#57534E] max-w-[60ch]">
          {reasonMessage ||
            (mode === 'login'
              ? 'Use your 10-digit mobile number to book services or manage cooperative jobs.'
              : 'Create a customer account to book local help, or join as a service provider.')}
        </p>

        <div className="mt-6 grid grid-cols-2 border border-[#E5E2DC] rounded-md p-1 bg-[#FAF9F6]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`min-h-[44px] text-sm font-medium rounded transition-colors duration-150 cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#1C1917] border border-[#E5E2DC]' : 'text-[#57534E]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`min-h-[44px] text-sm font-medium rounded transition-colors duration-150 cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#1C1917] border border-[#E5E2DC]' : 'text-[#57534E]'
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <fieldset>
            <legend className="block text-sm font-medium text-[#1C1917] mb-2">
              I am signing in as
            </legend>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setRole('customer');
                  setError(null);
                }}
                className={`min-h-[44px] px-3 py-2 text-sm font-medium rounded-md border transition-colors duration-150 cursor-pointer ${
                  role === 'customer'
                    ? 'border-[#B45309] bg-[#FAF9F6] text-[#1C1917]'
                    : 'border-[#E5E2DC] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('provider');
                  setError(null);
                }}
                className={`min-h-[44px] px-3 py-2 text-sm font-medium rounded-md border transition-colors duration-150 cursor-pointer ${
                  role === 'provider'
                    ? 'border-[#B45309] bg-[#FAF9F6] text-[#1C1917]'
                    : 'border-[#E5E2DC] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Service provider
              </button>
            </div>
          </fieldset>

          {mode === 'register' ? (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Saxena"
                autoComplete="name"
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-md text-[#1C1917] placeholder:text-[#57534E]/60"
              />
            </div>
          ) : null}

          <div>
            <label htmlFor="auth-phone" className="block text-sm font-medium text-[#1C1917] mb-1.5">
              Mobile number (10 digits)
            </label>
            <input
              id="auth-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9826041122"
              autoComplete="tel"
              className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-md text-[#1C1917] placeholder:text-[#57534E]/60 tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-[#1C1917] mb-1.5">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-md text-[#1C1917] placeholder:text-[#57534E]/60"
            />
          </div>

          {mode === 'register' ? (
            <>
              <div>
                <label htmlFor="auth-area" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                  Bhopal locality
                </label>
                <select
                  id="auth-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-md text-[#1C1917]"
                >
                  {BHOPAL_AREAS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {role === 'provider' ? (
                <div>
                  <label htmlFor="auth-category" className="block text-sm font-medium text-[#1C1917] mb-1.5">
                    Primary service trade
                  </label>
                  <select
                    id="auth-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#E5E2DC] rounded-md text-[#1C1917]"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-md bg-[#FAF9F6] border border-[#B45309] text-sm text-[#1C1917]"
            >
              <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full min-h-[48px] px-4 py-2.5 text-sm font-medium bg-[#B45309] text-white rounded-md hover:bg-[#92400E] active:scale-[0.99] transition-all duration-150 cursor-pointer"
          >
            {mode === 'login'
              ? role === 'provider'
                ? 'Sign in as provider'
                : 'Sign in as customer'
              : role === 'provider'
              ? 'Create provider account'
              : 'Create customer account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E5E2DC]">
          <p className="text-sm text-[#57534E] mb-3">
            Want to try both sides right away? Open a sample Bhopal account:
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickDemo('cust-ananya')}
              className="flex-1 min-h-[44px] px-3 py-2 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] rounded-md hover:border-[#1C1917] transition-colors duration-150 cursor-pointer text-left sm:text-center"
            >
              Try as Ananya (Customer)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('prov-ramesh')}
              className="flex-1 min-h-[44px] px-3 py-2 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] rounded-md hover:border-[#1C1917] transition-colors duration-150 cursor-pointer text-left sm:text-center"
            >
              Try as Ramesh (Plumber)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
