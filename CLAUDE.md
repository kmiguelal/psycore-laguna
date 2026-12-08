# GROWTH PLATFORM & MARKETING WEBSITE

## Objetivo

Generar una plataforma pública para atraer, convertir y administrar prospectos que posteriormente se convertirán en clientes de pago.

La aplicación debe estar compuesta por dos grandes áreas:

1. Sitio web público de marketing.
2. Plataforma privada SaaS.

---

# PUBLIC MARKETING WEBSITE

Crear un frontend completamente independiente del dashboard.

Tecnologías:

- Next.js
- SEO Optimizado
- Server Side Rendering
- Open Graph
- Structured Data
- Sitemap automático

Objetivos:

- Posicionamiento SEO.
- Conversión de prospectos.
- Venta de suscripciones.
- Registro gratuito.

---

# LANDING PAGE

Secciones:

## Hero

Título principal.

Subtítulo.

Botón:

- Comenzar gratis.

Botón:

- Solicitar demo.

---

## Beneficios

Mostrar:

- Gestión de pacientes.
- Agenda de citas.
- Expedientes clínicos.
- Cuestionarios psicológicos.
- Reportes.
- Diagnósticos.
- Telepsicología.
- Pagos en línea.
- Firma electrónica.
- PWA.

---

## Cómo Funciona

Paso 1:

Registro.

Paso 2:

Configuración.

Paso 3:

Crear pacientes.

Paso 4:

Aplicar cuestionarios.

Paso 5:

Generar reportes.

---

## Características

Módulos principales.

---

## Comparativo

Comparación contra:

- Excel
- Google Sheets
- Expedientes físicos

---

## Testimonios

Sistema administrable.

---

## FAQ

Gestionable desde Admin.

---

## Blog

CMS sencillo.

Publicación de artículos.

SEO.

---

## Contacto

Formulario.

---

## Solicitar Demo

Formulario.

---

# LEAD GENERATION

Tabla:

leads

Campos:

- id
- name
- email
- phone
- source
- status
- notes
- created_at

---

Estados:

NEW
CONTACTED
QUALIFIED
DEMO_SCHEDULED
CONVERTED
LOST

---

# FREE PLAN

La plataforma debe incluir un plan gratuito configurable.

Objetivo:

Captación de clientes.

---

# FREE TRIAL

Opcionalmente:

limitado a 50 pacientes gratis para registrar

Configurable.

---

# FREE PLAN LIMITS

Los límites no estarán fijos en código.

Deben configurarse desde SuperAdmin.

---

Tabla:

subscription_features

---

Ejemplo:

free_plan

- max_patients
- max_psychologists
- max_appointments
- max_storage_gb
- max_questionnaires
- max_reports
- max_monthly_sessions

---

# CONFIGURACIÓN DINÁMICA

Super Admin puede modificar:

- Número máximo de pacientes.
- Número de citas.
- Espacio almacenamiento.
- Cantidad de cuestionarios.
- Exportación PDF.
- Reportes.
- Dashboard avanzado.
- Diagnósticos automáticos.

Sin desplegar código.

---

# FEATURE FLAGS

Crear sistema interno.

Tabla:

feature_flags

Permite activar o desactivar:

- Stripe
- WhatsApp
- SMS
- PDF
- Diagnóstico Automático
- Telepsicología
- IA
- Reportes

Por plan o por organización.

---

# SELF REGISTRATION

Psicólogo puede registrarse.

Flujo:

1. Registro.
2. Verificación Email.
3. Selección Plan.
4. Trial o Free.
5. Activación.
6. Dashboard.

---

# ONBOARDING

Wizard inicial.

Pasos:

1. Datos consultorio.
2. Especialidad.
3. Configuración agenda.
4. Configuración pagos.
5. Primer paciente.
6. Primera cita.

---

# SALES DASHBOARD

Dashboard exclusivo para SuperAdmin.

KPIs:

- MRR
- ARR
- Churn
- CAC
- LTV
- Trial Conversion Rate
- Active Organizations
- Active Psychologists
- Active Patients

---

# REFERRAL PROGRAM

Preparar arquitectura.

Permitir:

- Código de referido
- Enlaces únicos
- Créditos
- Descuentos

---

# AFFILIATE PROGRAM

Preparar sistema para afiliados.

---

# EMAIL AUTOMATION

Secuencias automáticas.

## Registro

Bienvenida.

## Trial

Seguimiento.

## Conversión

Promoción.

## Renovación

Recordatorio.

## Recuperación

Usuarios inactivos.

---

# SEO

Implementar:

- Sitemap
- Robots
- OpenGraph
- Twitter Cards
- Structured Data
- Blog SEO

---

# ANALYTICS

Integrar:

- PostHog
- Google Analytics
- Plausible (opcional)

---

# FUTURE AI MARKETING

Preparar:

- Chatbot IA
- Agente Comercial IA
- Clasificación automática de leads

# MANEJO DE VERSIONES

Integrar

- github a mi cuenta personal kmiguel.al@gmail.com como primer version