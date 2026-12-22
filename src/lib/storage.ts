import { Plan, Ally, Booking, Testimonial } from '@/types';

export const INITIAL_PLANS: Plan[] = [
  {
    id: 'plan-expres',
    name: 'Limpieza Exprés (3 hrs)',
    category: 'exprés',
    pricePEN: 79,
    durationHours: 3,
    description: 'Ideal para departamentos pequeños o mantenimiento rápido antes de visitas.',
    features: ['Limpieza de sala, comedor y cocina', '1 baño incluido', 'Barrido y trapeado de pisos', 'Eliminación de basura']
  },
  {
    id: 'plan-hogar-calma',
    name: 'Hogar en Calma (4 hrs)',
    category: 'mantenimiento',
    pricePEN: 99,
    durationHours: 4,
    description: 'Nuestro servicio más solicitado por mamás en Lima. Limpieza profunda y detallada.',
    features: ['Sala, comedor, cocina y hasta 2 dormitorios', '2 baños impecables', 'Superficies y escritorios', 'Organización básica', 'Aromatización artesanal'],
    popular: true
  },
  {
    id: 'plan-profundo',
    name: 'Limpieza Profunda Total (6 hrs)',
    category: 'profunda',
    pricePEN: 149,
    durationHours: 6,
    description: 'Restauración completa de cada rincón de tu casa. Para cuando necesitas un respiro total.',
    features: ['Casa completa (hasta 3 habs, 3 baños)', 'Interior de electrodomésticos', 'Desinfección profunda', 'Ventanas accesibles', 'Cambio de ropa de cama']
  }
];

export const INITIAL_ALLIES: Ally[] = [
  {
    id: 'ally-1',
    name: 'Rosa Mamani',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
    district: 'San Borja / Surco',
    rating: 4.9,
    completedCleanings: 184,
    bio: 'Madre de familia y experta en organización y limpieza delicada del hogar.',
    specialties: ['Organización de closets', 'Cocinas impecables', 'Trato cálido']
  },
  {
    id: 'ally-2',
    name: 'Carmen Quispe',
    photo: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=300',
    district: 'Miraflores / San Isidro',
    rating: 5.0,
    completedCleanings: 210,
    bio: 'Apasionada por dejar cada hogar resplandeciente y con aroma a hogar.',
    specialties: ['Desinfección profunda', 'Superficies finas', 'Puntualidad']
  },
  {
    id: 'ally-3',
    name: 'Juana Flores',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
    district: 'Jesús María / Lince',
    rating: 4.8,
    completedCleanings: 142,
    bio: 'Mamá emprendedora. Brinda confianza absoluta y trabajo impecable.',
    specialties: ['Planchado exprés', 'Limpieza general', 'Rapidez']
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  { id: 'test-1', clientName: 'Mariana P.', district: 'Surco', comment: '¡Una bendición! Como mamá de dos niños, Rosa dejó mi depa reluciente.', rating: 5, date: 'Hace 2 días' },
  { id: 'test-2', clientName: 'Lucía G.', district: 'Miraflores', comment: 'Puntualidad y calidez. Maravilloso apoyar a mujeres peruanas.', rating: 5, date: 'Hace 1 semana' },
  { id: 'test-3', clientName: 'Valeria S.', district: 'La Molina', comment: 'Superó mis expectativas. Todo impecable y sin estrés.', rating: 5, date: 'Hace 2 semanas' }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'HAC-7821',
    clientName: 'Sofía Aranda',
    clientPhone: '+51 987 654 321',
    clientEmail: 'sofia.aranda@gmail.com',
    district: 'Santiago de Surco',
    address: 'Av. Caminos del Inca 1234, Dpto 402',
    planId: 'plan-hogar-calma',
    planName: 'Hogar en Calma (4 hrs)',
    pricePEN: 99,
    date: '2026-03-25',
    timeSlot: '09:00 AM - 01:00 PM',
    assignedAllyId: 'ally-1',
    assignedAllyName: 'Rosa Mamani',
    status: 'confirmada',
    notes: 'Tengo un perrito tranquilo.',
    createdAt: '2026-03-20T10:30:00Z'
  }
];

const KEYS = {
  PLANS: 'hc_plans',
  ALLIES: 'hc_allies',
  BOOKINGS: 'hc_bookings',
  TESTIMONIALS: 'hc_testimonials'
};

export const getStoredPlans = (): Plan[] => {
  if (typeof window === 'undefined') return INITIAL_PLANS;
  try { const d = localStorage.getItem(KEYS.PLANS); return d ? JSON.parse(d) : INITIAL_PLANS; } catch { return INITIAL_PLANS; }
};
export const saveStoredPlans = (p: Plan[]) => { if (typeof window !== 'undefined') localStorage.setItem(KEYS.PLANS, JSON.stringify(p)); };

export const getStoredAllies = (): Ally[] => {
  if (typeof window === 'undefined') return INITIAL_ALLIES;
  try { const d = localStorage.getItem(KEYS.ALLIES); return d ? JSON.parse(d) : INITIAL_ALLIES; } catch { return INITIAL_ALLIES; }
};
export const saveStoredAllies = (a: Ally[]) => { if (typeof window !== 'undefined') localStorage.setItem(KEYS.ALLIES, JSON.stringify(a)); };

export const getStoredBookings = (): Booking[] => {
  if (typeof window === 'undefined') return INITIAL_BOOKINGS;
  try { const d = localStorage.getItem(KEYS.BOOKINGS); return d ? JSON.parse(d) : INITIAL_BOOKINGS; } catch { return INITIAL_BOOKINGS; }
};
export const saveStoredBookings = (b: Booking[]) => { if (typeof window !== 'undefined') localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(b)); };

export const getStoredTestimonials = (): Testimonial[] => {
  if (typeof window === 'undefined') return INITIAL_TESTIMONIALS;
  try { const d = localStorage.getItem(KEYS.TESTIMONIALS); return d ? JSON.parse(d) : INITIAL_TESTIMONIALS; } catch { return INITIAL_TESTIMONIALS; }
};
