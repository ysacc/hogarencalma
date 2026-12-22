export type CleaningCategory = 'exprés' | 'profunda' | 'mantenimiento' | 'oficina';

export interface Plan {
  id: string;
  name: string;
  category: CleaningCategory;
  price PEN: number; // S/
  durationHours: number;
  description: string;
  features: string[];
  popular?: boolean;
}

export interface Ally {
  id: string;
  name: string;
  photo: string;
  district: string;
  rating: number;
  completedCleanings: number;
  bio: string;
  specialties: string[];
}

export type BookingStatus = 'pendiente' | 'confirmada' | 'en_camino' | 'completada' | 'cancelada';

export interface Booking {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  district: string;
  address: string;
  planId: string;
  planName: string;
  pricePEN: number;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. '09:00 AM - 01:00 PM'
  assignedAllyId?: string;
  assignedAllyName?: string;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  district: string;
  comment: string;
  rating: number;
  date: string;
}
