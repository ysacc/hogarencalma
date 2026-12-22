
```tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Lock,
  ArrowLeft,
  Calendar,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
} from "lucide-react";
import { Plan, Ally, Booking, BookingStatus } from "@/types";
import {
  getStoredPlans,
  saveStoredPlans,
  getStoredAllies,
  saveStoredAllies,
  getStoredBookings,
  saveStoredBookings,
} from "@/lib/storage";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const [activeTab, setActiveTab] = useState<"bookings" | "allies" | "plans">("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allies, setAllies] = useState<Ally[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);

  // Form nueva aliada
  const [allyName, setAllyName] = useState("");
  const [allyDistrict, setAllyDistrict] = useState("");
  const [allyBio, setAllyBio] = useState("");
  const [allySpecialties, setAllySpecialties] = useState("");

  useEffect(() => {
    setBookings(getStoredBookings());
    setAllies(getStoredAllies());
    setPlans(getStoredPlans());
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const validPin = process.env.NEXT_PUBLIC_ADMIN_PIN || "1234";
    if (pinInput === validPin) {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  // Actualizar estado de reserva
  const handleStatusChange = (bookingId: string, status: BookingStatus) => {
    const updated = bookings.map((b) => (b.id === bookingId ? { ...b, status } : b));
    setBookings(updated);
    saveStoredBookings(updated);
  };

  // Asignar aliada a reserva
  const handleAssignAlly = (bookingId: string, allyId: string) => {
    const ally = allies.find((a) => a.id === allyId);
    const updated = bookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            assignedAllyId: ally?.id,
            assignedAllyName: ally?.name,
            status: ally ? ("confirmada" as BookingStatus) : b.status,
          }
        : b
    );
    setBookings(updated);
    saveStoredBookings(updated);
  };

  // Agregar nueva aliada
  const handleAddAlly = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allyName || !allyDistrict) return;

    const newAlly: Ally = {
      id: `ally-${Date.now()}`,
      name: allyName,
      photo:
        "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300",
      district: allyDistrict,
      rating: 5.0,
      completedCleanings: 0,
      bio: allyBio || "Aliada verificada de Hogar en Calma.",
      specialties: allySpecialties
        ? allySpecialties.split(",").map((s) => s.trim())
        : ["Limpieza general", "Trato cálido"],
    };

    const updated = [...allies, newAlly];
    setAllies(updated);
    saveStoredAllies(updated);

    setAllyName("");
    setAllyDistrict("");
    setAllyBio("");
    setAllySpecialties("");
  };

  const handleDeleteAlly = (id: string) => {
    const updated = allies.filter((a) => a.id !== id);
    setAllies(updated);
    saveStoredAllies(updated);
  };

  // Actualizar precio de plan
  const handlePriceUpdate = (planId: string, newPrice: number) => {
    const updated = plans.map((p) => (p.id === planId ? { ...p, pricePEN: newPrice } : p));
    setPlans(updated);
    saveStoredPlans(updated);
  };

  // Pantalla de Login con PIN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 text-[#3A322C]">
        <form
          onSubmit={handleLogin}
          className="bg-white p-8 rounded-3xl border border-[#E8DFD3] shadow-sm max-w-sm w-full space-y-5 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-[#C88A55]/15 text-[#C88A55] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold">Panel de Administración</h1>
            <p className="text-xs text-[#6E6259] mt-1">
              Ingresa tu PIN de acceso (por defecto: 1234)
            </p>
          </div>

          <input
            type="password"
            placeholder="••••"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="w-full text-center tracking-widest text-lg px-4 py-3 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2]"
          />

          {pinError && <p className="text-xs text-red-600">PIN incorrecto. Intenta nuevamente.</p>}

          <button
            type="submit"
            className="w-full bg-[#C88A55] hover:bg-[#B07340] text-white font-semibold py-3 rounded-full transition"
          >
            Ingresar
          </button>

          <Link href="/" className="block text-xs text-[#6E6259] hover:underline pt-2">
            ← Volver a la tienda
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#3A322C]">
      <header className="bg-white border-b border-[#E8DFD3]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-medium text-[#6E6259] hover:text-[#3A322C] flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Tienda
            </Link>
            <span className="text-[#E8DFD3]">|</span>
            <h1 className="font-serif text-lg font-semibold">Administración • Hogar en Calma</h1>
          </div>

          <button
            onClick={() => setIsAuthenticated(false)}
            className="text-xs text-[#6E6259] hover:text-red-600"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Resumen de métricas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFD3]">
            <div className="text-xs text-[#6E6259]">Reservas Totales</div>
            <div className="font-serif text-2xl font-bold mt-1">{bookings.length}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFD3]">
            <div className="text-xs text-[#6E6259]">Pendientes</div>
            <div className="font-serif text-2xl font-bold text-[#C88A55] mt-1">
              {bookings.filter((b) => b.status === "pendiente").length}
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFD3]">
            <div className="text-xs text-[#6E6259]">Aliadas Activas</div>
            <div className="font-serif text-2xl font-bold text-[#5C7058] mt-1">{allies.length}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFD3]">
            <div className="text-xs text-[#6E6259]">Ingresos Activos</div>
            <div className="font-serif text-2xl font-bold mt-1">
              S/{" "}
              {bookings
                .filter((b) => b.status !== "cancelada")
                .reduce((acc, b) => acc + b.pricePEN, 0)}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#E8DFD3] pb-3">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "bookings" ? "bg-[#3A322C] text-white" : "bg-white text-[#6E6259]"
            }`}
          >
            Reservas ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab("allies")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "allies" ? "bg-[#3A322C] text-white" : "bg-white text-[#6E6259]"
            }`}
          >
            Aliadas ({allies.length})
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "plans" ? "bg-[#3A322C] text-white" : "bg-white text-[#6E6259]"
            }`}
          >
            Planes y Tarifas
          </button>
        </div>

        {/* TAB 1: RESERVAS */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white p-5 rounded-2xl border border-[#E8DFD3] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-[#F2EBE1] px-2 py-0.5 rounded">
                      {b.id}
                    </span>
                    <span className="font-semibold text-sm">{b.clientName}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E8DFD3] capitalize">
                      {b.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-[#6E6259]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#C88A55]" /> {b.date} • {b.timeSlot}
 {b.district} ({b.address})


 {b.clientPhone}

Plan: {b.planName} •{" "}
S/ {b.pricePEN}
{b.notes && (

Nota: "{b.notes}"

)}
<select
value={b.assignedAllyId || ""}
onChange={(e) => handleAssignAlly(b.id, e.target.value)}
className="text-xs border border-[#E8DFD3] rounded-xl px-3 py-2 bg-[#FAF7F2]"
>
-- Asignar Aliada --
{allies.map((a) => (

{a.name} ({a.district})

))}
<select
value={b.status}
onChange={(e) => handleStatusChange(b.id, e.target.value as BookingStatus)}
className="text-xs border border-[#E8DFD3] rounded-xl px-3 py-2 bg-white font-medium"
>
Pendiente
Confirmada
En camino
Completada
Cancelada



))}

)}
{/* TAB 2: ALIADAS */}
{activeTab === "allies" && (


Agregar nueva aliada
<input
type="text"
required
placeholder="Nombre completo"
value={allyName}
onChange={(e) => setAllyName(e.target.value)}
className="w-full px-3 py-2 rounded-xl border border-[#E8DFD3] text-sm"
/>
<input
type="text"
required
placeholder="Distritos (ej. Ate / La Molina)"
value={allyDistrict}
onChange={(e) => setAllyDistrict(e.target.value)}
className="w-full px-3 py-2 rounded-xl border border-[#E8DFD3] text-sm"
/>
<input
type="text"
placeholder="Especialidades (separadas por coma)"
value={allySpecialties}
onChange={(e) => setAllySpecialties(e.target.value)}
className="w-full px-3 py-2 rounded-xl border border-[#E8DFD3] text-sm"
/>
<textarea
placeholder="Breve presentación"
value={allyBio}
onChange={(e) => setAllyBio(e.target.value)}
className="w-full px-3 py-2 rounded-xl border border-[#E8DFD3] text-sm"
rows={2}
/>

 Guardar Aliada

{allies.map((a) => (





{a.name}

 {a.rating}


{a.district}
{a.bio}


<button
onClick={() => handleDeleteAlly(a.id)}
className="text-red-400 hover:text-red-600 p-2"
title="Eliminar aliada"
>



))}


)}
{/* TAB 3: PLANES */}
{activeTab === "plans" && (

{plans.map((p) => (

{p.name}
{p.description}
Precio en Soles (S/)
<input
type="number"
value={p.pricePEN}
onChange={(e) => handlePriceUpdate(p.id, Number(e.target.value))}
className="w-full px-3 py-2 rounded-xl border border-[#E8DFD3] font-bold text-[#C88A55]"
/>


 Guardado automáticamente


))}

)}


);
}