import { useMemo, useState } from 'react';
import { ChevronRight, Search, Star, X } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/seedData';
import { reviewsApi, servicesApi } from '../services/storageApi';
import { ServiceCategory, ServiceItem, User } from '../types';
import { ServiceImage } from './ServiceImage';

interface CustomerServicesViewProps {
  user: User | null;
  onSelectService: (service: ServiceItem) => void;
  onOpenBookings: () => void;
}

export function CustomerServicesView({
  user,
  onSelectService,
  onOpenBookings,
}: CustomerServicesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const services = useMemo(
    () =>
      servicesApi.list({
        category: selectedCategory,
        query: searchQuery,
      }),
    [selectedCategory, searchQuery]
  );

  const categories: (ServiceCategory | 'All')[] = ['All', ...SERVICE_CATEGORIES];

  return (
    <div className="space-y-10">
      {/* Modern asymmetric editorial hero */}
      <section className="pt-2 sm:pt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C1917] leading-[1.12]">
              Trusted Bhopal trades, booked at honest rates.
            </h1>
            <p className="mt-4 text-base text-[#57534E] max-w-[58ch]">
              Hire local cooperative plumbers, cleaners, electricians, carpenters, painters, and gardeners across Arera Colony, MP Nagar, and Hoshangabad Road.
            </p>
          </div>

          <div className="space-y-3">
            <label htmlFor="service-search" className="block text-sm font-medium text-[#1C1917]">
              Search by service, trade, or Bhopal locality
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 flex items-center">
                <Search
                  className="w-4 h-4 text-[#57534E] absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="service-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try tap leak, Arera Colony, switchboard, or terrace"
                  className="w-full min-h-[48px] pl-10 pr-10 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl text-[#1C1917] placeholder:text-[#57534E]/60"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-1 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              {user ? (
                <button
                  type="button"
                  onClick={onOpenBookings}
                  className="min-h-[48px] px-5 py-2.5 text-sm font-medium text-[#1C1917] border border-[#E5E2DC] bg-white rounded-xl hover:border-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  My Bookings
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Clean visual collage using our verified generated trade photos */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3 min-h-[220px] sm:min-h-[260px]">
          <div className="relative rounded-2xl overflow-hidden border border-[#E5E2DC]">
            <ServiceImage
              category="Electrical"
              className="w-full h-full min-h-[220px]"
            />
          </div>
          <div className="grid grid-rows-2 gap-3">
            <div className="relative rounded-2xl overflow-hidden border border-[#E5E2DC]">
              <ServiceImage
                category="Gardening"
                className="w-full h-full min-h-[104px]"
              />
            </div>
            <div className="relative rounded-2xl overflow-hidden border border-[#E5E2DC]">
              <ServiceImage
                category="Carpentry"
                className="w-full h-full min-h-[104px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visual category filter tabs */}
      <section aria-label="Browse by trade" className="space-y-5">
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Service categories"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-1.5 text-sm rounded-xl border whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#1C1917] text-white border-[#1C1917] font-medium'
                    : 'bg-white text-[#57534E] border-[#E5E2DC] hover:text-[#1C1917] hover:border-[#1C1917]/40'
                }`}
              >
                {category !== 'All' ? (
                  <ServiceImage
                    category={category}
                    alt=""
                    className="w-6 h-6 rounded-md shrink-0"
                  />
                ) : null}
                <span>{category}</span>
              </button>
            );
          })}
        </div>

        {/* Divided editorial directory list with clean 4:3 photography */}
        {services.length === 0 ? (
          <div className="py-12 border-t border-b border-[#E5E2DC] max-w-[60ch]">
            <h2 className="text-lg font-semibold text-[#1C1917]">No matching services found</h2>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Clear your search text or switch back to All categories to browse every cooperative service in Bhopal.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] cursor-pointer"
            >
              Show all services
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
            {services.map((service) => {
              const stats = reviewsApi.getServiceStats(service.id);
              return (
                <li key={service.id} className="py-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="w-full sm:w-40 aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E2DC] shrink-0 cursor-pointer group"
                      aria-label={`Open ${service.title}`}
                    >
                      <ServiceImage
                        category={service.category}
                        className="w-full h-full group-hover:scale-[1.02] transition-transform duration-150"
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="min-w-0 max-w-[58ch]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                          <span>{service.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{service.providerName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{service.areas.slice(0, 2).join(', ')}</span>
                          {stats.average !== null ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#1C1917] tabular-nums">
                                <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                                {stats.average.toFixed(1)} ({stats.count})
                              </span>
                            </>
                          ) : null}
                        </div>

                        <h2 className="mt-1.5 text-lg sm:text-xl font-semibold text-[#1C1917]">
                          <button
                            type="button"
                            onClick={() => onSelectService(service)}
                            className="text-left hover:text-[#B45309] transition-colors duration-150 cursor-pointer"
                          >
                            {service.title}
                          </button>
                        </h2>
                        <p className="mt-1 text-sm text-[#57534E]">{service.description}</p>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-5 shrink-0 pt-1 md:pt-0">
                        <div className="md:text-right">
                          <div className="text-lg font-semibold text-[#1C1917] tabular-nums">
                            Rs {service.priceRs}
                          </div>
                          <div className="text-xs text-[#57534E] tabular-nums">{service.durationLabel}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectService(service)}
                          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{service.actionLabel}</span>
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
