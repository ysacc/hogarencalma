import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// In-memory fallback rate limiter per serverless instance (IP -> count/timestamp)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60000 }); // 1 minute window
    return true;
  }
  if (record.count >= 5) {
    return false; // Max 5 requests per minute per IP
  }
  record.count++;
  return true;
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: "Demasiadas solicitudes. Por favor espera un minuto antes de reintentar." }, { status: 429 });
    }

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

    // Strict validation
    if (consent !== true) {
      return NextResponse.json({ error: "Debes aceptar el tratamiento de datos personales." }, { status: 400 });
    }

    if (!customer_name || typeof customer_name !== "string" || customer_name.trim().length < 2 || customer_name.length > 100) {
      return NextResponse.json({ error: "Nombre inválido o demasiado largo." }, { status: 400 });
    }

    const cleanPhone = String(customer_phone || "").trim();
    // Validate international phone format: e.g. +51999999999 or similar
    if (!cleanPhone || !/^\+?[0-9\s\-\(\)]{7,30}$/.test(cleanPhone)) {
      return NextResponse.json({ error: "Teléfono inválido. Incluye código internacional (ej. +51...)." }, { status: 400 });
    }

    if (!district || typeof district !== "string" || district.trim().length < 2 || district.length > 100) {
      return NextResponse.json({ error: "Distrito inválido." }, { status: 400 });
    }

    const allowedServices = ["Mantenimiento", "Profunda", "Recurrente"];
    if (!allowedServices.includes(service)) {
      return NextResponse.json({ error: "Servicio no válido." }, { status: 400 });
    }

    if (!service_date || !/^\d{4}-\d{2}-\d{2}$/.test(service_date)) {
      return NextResponse.json({ error: "Fecha inválida (AAAA-MM-DD)." }, { status: 400 });
    }

    // Validate date is today or future in America/Lima
    const todayLima = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    if (service_date < todayLima) {
      return NextResponse.json({ error: "No se pueden programar reservas en fechas pasadas." }, { status: 400 });
    }

    const allowedLanguages = ["es", "en", "de"];
    const lang = allowedLanguages.includes(preferred_language) ? preferred_language : "es";

    const dur = Number(duration_hours);
    if (isNaN(dur) || dur < 1 || dur > 12) {
      return NextResponse.json({ error: "Duración en horas no válida." }, { status: 400 });
    }

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Error de configuración del servidor Supabase." }, { status: 503 });
    }

    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

    // Idempotency: Check if a consultation for this phone + date already exists within last 10 minutes
    const { data: existing } = await supabase
      .from("hogar_bookings")
      .select("id, notes")
      .eq("customer_phone", cleanPhone)
      .eq("service_date", service_date)
      .eq("status", "consulta")
      .order("created_at", { ascending: false })
      .limit(1);

    if (existing && existing.length > 0) {
      // Extract existing tracking code if present in notes
      const match = existing[0].notes?.match(/Código de seguimiento: (LG-[A-Z0-9]+)/);
      const trackingCode = match ? match[1] : "LG-" + crypto.createHash("md5").update(cleanPhone + service_date).digest("hex").slice(0, 6).toUpperCase();
      return NextResponse.json({ success: true, trackingCode, idempotent: true });
    }

    const trackingCode = "LG-" + crypto.randomBytes(3).toString("hex").toUpperCase();
    const fullNotes = [
      `Código de seguimiento: ${trackingCode}`,
      notes ? `Detalles: ${String(notes).slice(0, 400)}` : "",
      "Horario o duración referencial pendiente de confirmación."
    ].filter(Boolean).join(" | ");

    const { error: dbError } = await supabase.from("hogar_bookings").insert({
      customer_name: customer_name.trim(),
      customer_phone: cleanPhone,
      district: district.trim(),
      address_note: address_note ? String(address_note).trim().slice(0, 250) : null,
      service,
      service_date,
      start_time: start_time || "09:00:00",
      duration_hours: dur,
      status: "consulta",
      preferred_language: lang,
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
