import {
  SEED_BOOKINGS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_USERS,
} from '../data/seedData';
import {
  Booking,
  BookingStatus,
  Review,
  ServiceCategory,
  ServiceItem,
  User,
  UserRole,
} from '../types';

const STORAGE_KEY = 'coopserve_db_v1';

interface CoopServeDB {
  users: User[];
  services: ServiceItem[];
  bookings: Booking[];
  reviews: Review[];
  currentUserId: string | null;
}

// Repository pattern over localStorage so every function can be swapped for a real fetch() API later.
function readDB(): CoopServeDB {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: CoopServeDB = {
        users: SEED_USERS,
        services: SEED_SERVICES,
        bookings: SEED_BOOKINGS,
        reviews: SEED_REVIEWS,
        currentUserId: null,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as CoopServeDB;
    if (!parsed.users || !parsed.services || !parsed.bookings || !parsed.reviews) {
      throw new Error('Corrupt local store');
    }
    return parsed;
  } catch {
    const fallback: CoopServeDB = {
      users: SEED_USERS,
      services: SEED_SERVICES,
      bookings: SEED_BOOKINGS,
      reviews: SEED_REVIEWS,
      currentUserId: null,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

function writeDB(db: CoopServeDB): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export const authApi = {
  getCurrentUser(): User | null {
    const db = readDB();
    if (!db.currentUserId) return null;
    return db.users.find((u) => u.id === db.currentUserId) ?? null;
  },

  login(phone: string, password: string, expectedRole?: UserRole): ApiResult<User> {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number to sign in.' };
    }
    if (!password.trim()) {
      return { ok: false, error: 'Enter your password to continue.' };
    }

    const db = readDB();
    const user = db.users.find((u) => u.phone === cleanPhone);
    if (!user) {
      return {
        ok: false,
        error: 'No CoopServe account matches this mobile number. Check the number or create a new account.',
      };
    }
    if (user.password !== password) {
      return { ok: false, error: 'Incorrect password. Try again or use one of the demo accounts below.' };
    }
    if (expectedRole && user.role !== expectedRole) {
      return {
        ok: false,
        error: `This number is registered as a ${user.role}. Switch the role tab to ${user.role} and sign in again.`,
      };
    }

    db.currentUserId = user.id;
    writeDB(db);
    return { ok: true, data: user };
  },

  register(input: {
    name: string;
    phone: string;
    password: string;
    role: UserRole;
    area: string;
    category?: ServiceCategory;
  }): ApiResult<User> {
    const name = input.name.trim();
    const cleanPhone = input.phone.replace(/\D/g, '');
    const password = input.password;

    if (name.length < 2) {
      return { ok: false, error: 'Enter your full name (at least 2 characters).' };
    }
    if (cleanPhone.length !== 10) {
      return { ok: false, error: 'Enter a valid 10-digit Indian mobile number (for example, 9826012345).' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Choose a password with at least 6 characters.' };
    }
    if (!input.area) {
      return { ok: false, error: 'Select your neighbourhood in Bhopal.' };
    }
    if (input.role === 'provider' && !input.category) {
      return { ok: false, error: 'Select your primary service trade (for example, Plumbing or Electrical).' };
    }

    const db = readDB();
    const existing = db.users.find((u) => u.phone === cleanPhone);
    if (existing) {
      return {
        ok: false,
        error: 'An account with this mobile number already exists. Switch to Sign in instead.',
      };
    }

    const newUser: User = {
      id: `${input.role === 'provider' ? 'prov' : 'cust'}-${Date.now()}`,
      name,
      phone: cleanPhone,
      password,
      role: input.role,
      area: input.area,
      category: input.role === 'provider' ? input.category : undefined,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    db.currentUserId = newUser.id;
    writeDB(db);
    return { ok: true, data: newUser };
  },

  quickSignInById(userId: string): ApiResult<User> {
    const db = readDB();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      return { ok: false, error: 'Demo account not found.' };
    }
    db.currentUserId = user.id;
    writeDB(db);
    return { ok: true, data: user };
  },

  logout(): void {
    const db = readDB();
    db.currentUserId = null;
    writeDB(db);
  },
};

export const servicesApi = {
  list(filters?: { category?: ServiceCategory | 'All'; query?: string }): ServiceItem[] {
    const db = readDB();
    let list = [...db.services];

    if (filters?.category && filters.category !== 'All') {
      list = list.filter((item) => item.category === filters.category);
    }

    const q = filters?.query?.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.providerName.toLowerCase().includes(q) ||
          item.areas.some((a) => a.toLowerCase().includes(q))
      );
    }

    return list;
  },

  getById(id: string): ServiceItem | undefined {
    const db = readDB();
    return db.services.find((s) => s.id === id);
  },
};

export const bookingsApi = {
  listForCustomer(customerId: string): Booking[] {
    const db = readDB();
    return db.bookings
      .filter((b) => b.customerId === customerId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  listForProvider(provider: User): Booking[] {
    const db = readDB();
    return db.bookings
      .filter(
        (b) =>
          !b.rejectedByProvider &&
          (b.providerId === provider.id ||
            (b.status === 'Booked' && provider.category && b.category === provider.category))
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  create(input: {
    service: ServiceItem;
    customer: User;
    date: string;
    timeSlot: string;
    area: string;
    address: string;
    notes?: string;
  }): ApiResult<Booking> {
    if (!input.date) {
      return { ok: false, error: 'Pick a preferred service date.' };
    }
    if (!input.timeSlot) {
      return { ok: false, error: 'Choose an available time slot.' };
    }
    if (!input.area) {
      return { ok: false, error: 'Select your Bhopal locality.' };
    }
    if (input.address.trim().length < 8) {
      return {
        ok: false,
        error: 'Enter your house or flat number and street landmark so the provider can find you.',
      };
    }

    const now = new Date().toISOString();
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      serviceId: input.service.id,
      serviceTitle: input.service.title,
      category: input.service.category,
      priceRs: input.service.priceRs,
      customerId: input.customer.id,
      customerName: input.customer.name,
      customerPhone: input.customer.phone,
      providerId: input.service.providerId,
      providerName: input.service.providerName,
      date: input.date,
      timeSlot: input.timeSlot,
      area: input.area,
      address: input.address.trim(),
      notes: input.notes?.trim() || undefined,
      status: 'Booked',
      createdAt: now,
      updatedAt: now,
    };

    const db = readDB();
    db.bookings.unshift(booking);
    writeDB(db);
    return { ok: true, data: booking };
  },

  updateStatus(bookingId: string, nextStatus: BookingStatus, actorProvider?: User): ApiResult<Booking> {
    const db = readDB();
    const index = db.bookings.findIndex((b) => b.id === bookingId);
    if (index === -1) {
      return { ok: false, error: 'Booking not found.' };
    }

    const booking = db.bookings[index];
    const updated: Booking = {
      ...booking,
      status: nextStatus,
      providerId: actorProvider ? actorProvider.id : booking.providerId,
      providerName: actorProvider ? actorProvider.name : booking.providerName,
      updatedAt: new Date().toISOString(),
    };

    db.bookings[index] = updated;
    writeDB(db);
    return { ok: true, data: updated };
  },

  rejectRequest(bookingId: string): ApiResult<Booking> {
    const db = readDB();
    const index = db.bookings.findIndex((b) => b.id === bookingId);
    if (index === -1) {
      return { ok: false, error: 'Booking not found.' };
    }
    const updated: Booking = {
      ...db.bookings[index],
      rejectedByProvider: true,
      updatedAt: new Date().toISOString(),
    };
    db.bookings[index] = updated;
    writeDB(db);
    return { ok: true, data: updated };
  },
};

export const reviewsApi = {
  listForService(serviceId: string): Review[] {
    const db = readDB();
    return db.reviews
      .filter((r) => r.serviceId === serviceId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  getForBooking(bookingId: string): Review | undefined {
    const db = readDB();
    return db.reviews.find((r) => r.bookingId === bookingId);
  },

  getServiceStats(serviceId: string): { average: number | null; count: number } {
    const list = this.listForService(serviceId);
    if (list.length === 0) return { average: null, count: 0 };
    const total = list.reduce((sum, r) => sum + r.rating, 0);
    return {
      average: Math.round((total / list.length) * 10) / 10,
      count: list.length,
    };
  },

  create(input: {
    booking: Booking;
    customer: User;
    rating: number;
    comment: string;
  }): ApiResult<Review> {
    if (input.booking.status !== 'Completed') {
      return { ok: false, error: 'You can rate and review a service once the job is marked completed.' };
    }
    if (input.rating < 1 || input.rating > 5) {
      return { ok: false, error: 'Choose a rating from 1 to 5 stars.' };
    }
    if (input.comment.trim().length < 5) {
      return { ok: false, error: 'Write a short review (at least 5 characters) to help neighbours in Bhopal.' };
    }

    const db = readDB();
    const exists = db.reviews.find((r) => r.bookingId === input.booking.id);
    if (exists) {
      return { ok: false, error: 'You have already reviewed this booking.' };
    }

    const review: Review = {
      id: `rev-${Date.now()}`,
      bookingId: input.booking.id,
      serviceId: input.booking.serviceId,
      customerId: input.customer.id,
      customerName: input.customer.name,
      rating: input.rating,
      comment: input.comment.trim(),
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(review);
    writeDB(db);
    return { ok: true, data: review };
  },
};
