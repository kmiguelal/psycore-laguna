# PsyCore Laguna · v0.1.0

Sitio público de marketing, registro y planes. Next.js + Supabase.

## Puesta en marcha
1. Crea un proyecto en Supabase y ejecuta `supabase/migrations/0001_init.sql` en el SQL Editor.
2. `cp .env.example .env.local` y llena la URL y la anon key. No se usa la service_role key.
3. En Supabase > Authentication: deja activada la confirmación de correo, mínimo de contraseña 10,
   y en URL Configuration agrega `<tu-url>/auth/confirm`.
4. Recomendado: en la plantilla "Confirm signup" usa
   `<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Confirmar</a>`
5. `npm install && npm run typecheck && npm run dev`
6. SuperAdmin: regístrate y ejecuta
   `insert into platform_admins select id from auth.users where email = 'TU_CORREO';`

## Estado
Incluido: landing, blog, FAQ, testimonios, contacto y demo (leads), SEO, analítica con consentimiento,
registro, verificación, selección de plan, prueba de 14 días, límite de pacientes, feature flags, SuperAdmin.

Pendiente: onboarding, dashboard de ventas, Stripe, automatización de correos, referidos, afiliados, IA,
módulos clínicos y service worker. Solo `max_patients` se hace cumplir; los demás límites y los flags
se guardan y se consultan, y se aplicarán cuando exista cada módulo.

## Antes de producción
- Completar el aviso de privacidad (datos de salud).
- Agregar CAPTCHA a los formularios: el límite actual es solo por correo.
- Confirmar precio y límites (los valores iniciales son de ejemplo).

## Pruebas
`DATABASE_URL=... ./supabase/tests/run.sh` contra una base vacía y desechable (nunca la de producción).
