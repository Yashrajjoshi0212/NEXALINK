export type UserRole = 'customer' | 'provider';

export type ServiceCategory =
  | 'Plumbing'
  | 'Cleaning'
  | 'Electrical'
  | 'Carpentry'
  | 'Painting'
  | 'Gardening';

export type BookingStatus =
  | 'Booked'
  | 'Accepted'
  | 'On the way'
  | 'In progress'
  | 'Completed';

export type BookingTab = 'Ongoing' | 'Upcoming' | 'Completed';

export interface User {
  id: string;
  name: string;
  phone: string;
  password: string;
  role: UserRole;
  area: string;
  category?: ServiceCategory;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  actionLabel: string;
  priceRs: number;
  durationLabel: string;
  description: string;
  includedItems: string[];
  providerId: string;
  providerName: string;
  areas: string[];
}

export interface Review {
  id: string;
  bookingId: string;
  serviceId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  category: ServiceCategory;
  priceRs: number;
  customerId: string;
  customerName: string;
  customerPhone: string;
  providerId: string;
  providerName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  area: string;
  address: string;
  notes?: string;
  status: BookingStatus;
  rejectedByProvider?: boolean;
  createdAt: string;
  updatedAt: string;
}
