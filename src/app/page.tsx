"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Heart,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Lock,
  Star,
  Check,
} from "lucide-react";
import { Plan, Ally, Booking, Testimonial } from "@/types";
import {
  getStoredPlans,
  getStoredBookings,
  saveStoredBookings,
  getStoredAllies,
  getStoredTestimonials,
} from "@/lib/storage";

export default function HomePage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [allies, setAllies] = useState<Ally[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("plan-hogar-calma");

  // Campos del formulario
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00 AM - 01:00 PM");
  const [notes, setNotes] = useState("");
  const [bookingCode, setBookingCode] = useState<string | null>(null);

  useEffect(() => {
    const loadedPlans = getStoredPlans();
    setPlans(loadedPlans);
    if (loadedPlans.length > 0) {
      const popular = loadedPlans.find((p) => p.popular) || loadedPlans[0];
      setSelectedPlanId(popular.id);
    }
    setAllies(getStoredAllies());
    setTestimonials(getStoredTestimonials());
  }, []);

  const currentPlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPlan || !clientName || !clientPhone || !district || !date) return;

    const code = `HAC-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking: Booking = {
      id: code,
      clientName,
      clientPhone,
      clientEmail,
      district,
      address,
      planId: currentPlan.id,
      planName: currentPlan.name,
      pricePEN: currentPlan.pricePEN,
      date,
      timeSlot,
      status: "pendiente",
      notes,
      createdAt: new Date().toISOString(),
    };

    const existing = getStoredBookings();
    saveStoredBookings([newBooking, ...existing]);

    setBookingCode(code);
    setClientName("");
    setClientPhone("");
    setClientEmail("");
    setAddress("");
    setNotes("");
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#3A322C]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur border-b border-[#E8DFD3]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#C88A55]/15 flex items-center justify-center text-[#C88A55]">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight">
              Hogar en Calma
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#6E6259]">
            <a href="#planes" className="hover:text-[#C88A55] transition">Planes</a>
            <a href="#aliadas" className="hover:text-[#C88A55] transition">Nuestras Aliadas</a>
            <a href="#testimonios" className="hover:text-[#C88A55] transition">Testimonios</a>
          </nav>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3A322C] bg-[#F2EBE1] hover:bg-[#E6DCCE] px-3.5 py-2 rounded-full transition"
          >
            <Lock className="w-3.5 h-3.5 text-[#C88A55]" />
            Panel Admin
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10 sm:py-14 space-y-20">
        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E8EDE7] text-[#4B5B47] text-xs font-medium mb-4">
            <ShieldCheck className="w-4 h-4" />
            Mujeres que ayudan a mujeres • Sin juicios • Precios módicos
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
            Tu casa en calma,{" "}
            <span className="italic text-[#C88A55] font-normal">tu mente en paz.</span>
          </h1>
          <p className="text-[#6E6259] mt-4 text-base leading-relaxed">
            Ser mamá ya es un trabajo a tiempo completo. Reserva una mano amiga verificada para
            dejar tu hogar impecable mientras tú descansas o disfrutas con tus hijos.
          </p>
        </section>

        {/* Confirmación */}
        {bookingCode && (
          <div className="bg-[#E8EDE7] border border-[#8A9A86] rounded-3xl p-6 sm:p-8 text-center max-w-2xl mx-auto">
            <CheckCircle2 className="w-11 h-11 text-[#5C7058] mx-auto mb-3" />
            <h2 className="font-serif text-2xl font-semibold">
              ¡Reserva registrada! Código #{bookingCode}
            </h2>
            <p className="text-sm text-[#4B5B47] mt-1.5">
              Tu solicitud ya está en nuestro sistema. Pronto te confirmaremos por WhatsApp qué
              aliada visitará tu hogar.
            </p>
            <button
              type="button"
              onClick={() => setBookingCode(null)}
              className="mt-4 text-xs font-semibold underline text-[#3A322C]"
            >
              Hacer otra reserva
            </button>
          </div>
        )}

        {/* Planes y Reserva */}
        <section id="planes" className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-[#E8DFD3] shadow-sm">
              <h2 className="font-serif text-xl font-semibold mb-4">1. Elige tu plan</h2>
              <div className="space-y-3">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition ${
                      selectedPlanId === plan.id
                        ? "border-2 border-[#C88A55] bg-[#FAF7F2]"
                        : "border-[#E8DFD3] hover:border-[#C88A55]/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-base">{plan.name}</span>
                          {plan.popular && (
                            <span className="text-[11px] bg-[#C88A55] text-white px-2.5 py-0.5 rounded-full font-medium">
                              Más elegido
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6E6259] mt-1">{plan.description}</p>
                      </div>
                      <div className="font-serif text-2xl font-bold text-[#C88A55] shrink-0">
                        S/ {plan.pricePEN}
                      </div>
                    </div>

                    <ul className="mt-3 grid sm:grid-cols-2 gap-1.5 text-xs text-[#6E6259]">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#8A9A86] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Formulario */}
            <form
              id="booking-form"
              onSubmit={handleBookingSubmit}
              className="bg-white p-6 rounded-3xl border border-[#E8DFD3] shadow-sm space-y-4"
            >
              <h2 className="font-serif text-xl font-semibold">2. Datos para tu visita</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#6E6259] mb-1">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6259] mb-1">Horario *</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
                  >
                    <option>09:00 AM - 01:00 PM</option>
                    <option>02:00 PM - 06:00 PM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6259] mb-1">Tu nombre *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sofía Aranda"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6259] mb-1">WhatsApp *</label>
    <input
type="tel"
required
placeholder="+51 987 654 321"
value={clientPhone}
onChange={(e) => setClientPhone(e.target.value)}
className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
/>

Correo electrónico
<input
type="email"
placeholder="tu@correo.com"
value={clientEmail}
onChange={(e) => setClientEmail(e.target.value)}
className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
/>

Distrito *
<input
type="text"
required
placeholder="Ej. Ate, Surco, La Molina..."
value={district}
onChange={(e) => setDistrict(e.target.value)}
className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
/>

Dirección exacta *
<input
type="text"
required
placeholder="Calle, número, referencia o dpto"
value={address}
onChange={(e) => setAddress(e.target.value)}
className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
/>
Notas para tu aliada (opcional)
<input
type="text"
placeholder="Ej. Tengo bebé durmiendo, mascotas en casa..."
value={notes}
onChange={(e) => setNotes(e.target.value)}
className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2] text-sm"
/>
Confirmar Reserva • S/ {currentPlan?.pricePEN || 0}


{/* Resumen lateral */}

{currentPlan && (


Resumen de tu apoyo

{currentPlan.name}
{currentPlan.description}
Duración: {currentPlan.durationHours} horas continuas

{date && (



{date} ({timeSlot})


)}
{district && (


{district}

)}
Total al finalizar

S/ {currentPlan.pricePEN}

Sin pagos por adelantado. Pagas con Yape, Plin o transferencia al terminar.
)}
{/* Nuestras Aliadas */}
Conoce a nuestras aliadas
Mujeres verificadas, empáticas y detallistas listas para ayudarte.
{allies.map((ally) => (




{ally.name}
{ally.district}


{ally.rating.toFixed(1)}

({ally.completedCleanings} hogares)



{ally.bio}
{ally.specialties.map((spec, i) => (

{spec}

))}


))}
{/* Testimonios */}
Lo que dicen otras mamás


{testimonials.map((t) => (
"{t.comment}"
{t.clientName} • {t.district}

{t.date}


))}



);