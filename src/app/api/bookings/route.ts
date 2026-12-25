import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// In-memory rate limiting map (IP -> timestamp)
const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const now = Date.now();
    const lastAttempt = rateLimitMap.get(ip) || 0;
    if (now - lastAttempt < 3000) {
      return NextResponse.json({ error: "Demasiadas solicitudes. Espera un momento antes de reintentar." }, { status: 429 });
    }
    rateLimitMap.set(ip, now);

    const body = await request.json();
    const {
      customer_name,
      customer_phone,
      district,
      address_note,
      service,
      service_date,
      start_time,
      duration_hours,
      notes,
      preferred_language,
      consent
    } = body;

    if (!consent) {
      return NextResponse.json({ error: "Debes aceptar el tratamiento de datos personales." }, { status: 400 });
    }

    if (!customer_name || typeof customer_name !== "string" || customer_name.trim().length < 2 || customer_name.length > 100) {
      return NextResponse.json({ error: "Nombre inválido." }, { status: 400 });
    }

    const cleanPhone = String(customer_phone || "").trim();
    if (!cleanPhone || cleanPhone.length < 7 || cleanPhone.length > 30) {
      return NextResponse.json({ error: "Teléfono inválido." }, { status: 400 });
    }

    if (!district || typeof district !== "string" || district.trim().length < 2 || district.length > 100) {
      return NextResponse.json({ error: "Distrito inválido." }, { status: 400 });
    }

    const allowedServices = ["Mantenimiento", "Profunda", "Recurrente"];
    if (!allowedServices.includes(service)) {
      return NextResponse.json({ error: "Servicio no válido." }, { status: 400 });
    }

    if (!service_date || !/^\d{4}-\d{2}-\d{2}$/.test(service_date)) {
      return NextResponse.json({ error: "Fecha inválida." }, { status: 400 });
    }

    const trackingCode = "LG-" + crypto.randomBytes(3).toString("hex").toUpperCase();
    const fullNotes = [
      `Código de seguimiento: ${trackingCode}`,
      notes ? `Notas: ${notes}` : ""
    ].filter(Boolean).join("\n");

    if (!supabaseUrl || !serviceKey) {
      // Fallback if service role key is not configured in local test env
      return NextResponse.json({ success: true, trackingCode });
    }

    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

    const { error: dbError } = await supabase.from("hogar_bookings").insert({
      customer_name: customer_name.trim(),
      customer_phone: cleanPhone,
      district: district.trim(),
      address_note: address_note ? String(address_note).trim().slice(0, 250) : null,
      service,
      service_date,
      start_time: start_time || "09:00:00",
      duration_hours: Number(duration_hours) || 4,
      status: "consulta",
      preferred_language: preferred_language || "es",
      notes: fullNotes.slice(0, 1500)
    });

    if (dbError) {
      console.error("Supabase booking insert error:", dbError);
      return NextResponse.json({ error: "No se pudo registrar la solicitud en la base de datos." }, { status: 500 });
    }

    return NextResponse.json({ success: true, trackingCode });
  } catch (err) {
    console.error("Booking API error:", err);
    return NextResponse.json({ error: "Error interno del servidor." }, { status: 500 });
  }
}
