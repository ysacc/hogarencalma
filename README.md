# Hogar en Calma

Sitio comercial de servicios de limpieza en Lima. Next.js exporta páginas estáticas y una solicitud interactiva que el cliente revisa y envía por WhatsApp. El precio de S/90 por 4 horas es referencial; no se confirma una reserva automáticamente.

## Desarrollo
`npm ci`, `npm run dev`, `npm test`, `npm run build`.

## Producción
El directorio exportado es `out`. Configurar NEXT_PUBLIC_SITE_URL con el dominio comercial definitivo si cambia del alias Vercel previsto. Sitemap y canonicals se generan del catálogo. No se publica el prototipo de administración con PIN público y almacenamiento local: las consultas se gestionan por WhatsApp hasta implementar autenticación y persistencia segura. Sin cookies de seguimiento, sin pagos automáticos, sin testimonios inventados.

## Panel de operación
- Producción: /admin/. El sitio público conserva su formulario de consulta por WhatsApp; la operación registra las consultas manualmente. No se envían mensajes automáticamente.
- Variables de compilación: NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Nunca usar service_role en el cliente.
- Base de datos independiente: esquema en supabase/schema.sql. Inscribir correos autorizados en hogar_members desde la consola protegida; nunca incluir la lista de correos en el repo. La base exige usuario con email verificado y membresía activa.
- Auth: establecer Site URL a https://hogarencalma.vercel.app y permitir exactamente https://hogarencalma.vercel.app/admin/ en Redirect URLs. Mantener confirmación de correo activada. Verificar proveedor SMTP y límites del plan; no contratar SMTP de pago sin aprobación.
- Primer acceso: activar cuenta con el correo autorizado, verificarlo y volver para iniciar sesión. Solo un administrador de la base puede habilitar o desactivar miembros. La pestaña de personal no crea cuentas de acceso.
- Reservas, asignación, cobros, margen bruto y bloqueo de solapamientos por aliado. Los estados confirmada/en curso/completada requieren precio, costo y asignación.
