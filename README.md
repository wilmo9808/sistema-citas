# Gestión de Citas Médicas

[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Neon](https://img.shields.io/badge/Neon-Postgres-green)](https://neon.com/)
[![Vite](https://img.shields.io/badge/Vite-5-yellow)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-orange)](LICENSE)

> Sistema completo de gestión de citas médicas con historial de pacientes y gestión documental.

---

## Tabla de Contenidos

- Características Principales
- Tecnologías Utilizadas
- Requisitos Previos
- Instalación
- Configuración de Neon
- Variables de Entorno
- Modo demo
- Despliegue en Render
- Uso
- Estructura del Proyecto
- Contacto

---

## Características Principales

### Autenticación Segura
- Registro e inicio de sesión con email/contraseña
- Protección de rutas (solo usuarios autenticados)
- Sesión persistente gestionada por Neon Auth

### Gestión de Citas
- Creación, edición y eliminación de citas
- Selección de paciente existente o creación automática
- Asignación de servicios médicos
- Filtros por estado (pendiente, confirmada, completada, cancelada)
- Visualización en dashboard con estadísticas

### Registro de Pacientes
- Registro completo de pacientes con datos personales y clínicos:
  - Nombre, email, teléfono
  - Documento de identidad
  - Sexo, edad
  - Peso, estatura
- Búsqueda por nombre, email o documento
- Edición y eliminación de pacientes
- Historial de citas por paciente

### Gestión Documental
- Subida de documentos asociados a pacientes
- Soporte para PDF, imágenes y documentos Word (máximo 2 MB por archivo)
- Privados: cada usuario solo accede a los suyos
- Categorización (recetas, radiografías, informes, otros)
- Vista previa de imágenes y PDFs, y descarga
- Eliminación de documentos

### Dashboard Informativo
- Estadísticas en tiempo real (total citas, pendientes, confirmadas, próximas)
- Lista de citas recientes
- Acciones rápidas

### Diseño Responsivo
- Interfaz moderna y responsive
- Tema claro (blanco y azul)
- Animaciones suaves
- Diseño mobile-first

---

## Tecnologías Utilizadas

| Tecnología | Uso |
|------------|-----|
| **React 18** | Biblioteca principal |
| **TypeScript** | Tipado estático |
| **Vite** | Build tool |
| **Neon** | PostgreSQL con seguridad por filas (RLS) |
| **Neon Data API** | Acceso a los datos desde el navegador (PostgREST) |
| **Neon Auth** | Registro e inicio de sesión (Better Auth gestionado) |
| **@neon/neon-js** | SDK oficial |
| **React Router v6** | Navegación |
| **React Hook Form** | Manejo de formularios |
| **Yup** | Validaciones |
| **CSS Modules** | Estilos encapsulados |
| **Vitest** | Pruebas unitarias |
| **React Hot Toast** | Notificaciones |

---

## Requisitos Previos

- [Node.js](https://nodejs.org/) (versión 22 recomendada; mínimo 20.19)
- [npm](https://www.npmjs.com/) o [yarn](https://yarnpkg.com/)
- Cuenta en [Neon](https://neon.com/) (plan gratuito)

---

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/wilmo9808/sistema-citas.git
cd sistema-citas

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con la URL de tu base de Neon

# 4. Ejecutar en desarrollo
npm run dev

# 5. Abrir en navegador
# http://localhost:5173
```

---

## Configuración de Neon

No hay servidor propio: el navegador habla con la **Data API** de Neon (datos) y con **Neon Auth** (usuarios). La seguridad la imponen las políticas RLS de PostgreSQL.

1. Crea un proyecto en [Neon](https://console.neon.tech/).
2. Activa **Neon Auth** (correo y contraseña, sin verificación de correo) y la **Data API**.
3. Ejecuta [`db/schema.sql`](db/schema.sql) en el SQL Editor: tablas, índices, políticas y permisos.
4. Agrega tus servicios médicos en la tabla `services` (desde la app son de solo lectura).
5. En Neon Auth, agrega el dominio de tu despliegue a los dominios de confianza.

Los documentos se guardan en la columna `documents.data_base64` (máximo 2 MB por archivo).

## Variables de Entorno

Copia `.env.example` a `.env`:

| Variable | Descripción |
|----------|-------------|
| `VITE_NEON_URL` | `https://<host-del-endpoint>/<base-de-datos>`, sin credenciales. El SDK deriva de ella las URL de Neon Auth y de la Data API. |
| `VITE_DEMO_MODE` | `true` muestra el botón "Probar demo" en el login. |

Las variables `VITE_*` quedan incluidas en el build: no pongas secretos en ellas.

## Modo demo

Con `VITE_DEMO_MODE=true`, el login ofrece entrar con un clic a la cuenta `demo.citas@example.com` / `Demo2026*`. La cuenta debe existir en Neon Auth. Sus datos son compartidos entre todos los visitantes, así que no subas información real.

## Despliegue en Render

El archivo [`render.yaml`](render.yaml) define un sitio estático en el plan gratuito.

1. En Render: **New > Blueprint** y selecciona este repositorio.
2. Completa `VITE_NEON_URL` cuando la pida (`VITE_DEMO_MODE` viene en `true`).
3. Agrega la URL de Render a los dominios de confianza de Neon Auth.

Si cambias una variable, vuelve a desplegar.

## Uso

1. **Cuenta:** regístrate en `/register` (contraseña de mínimo 8 caracteres) o inicia sesión en `/login`.
2. **Pacientes (`/patients`):** crea, edita y elimina pacientes.
3. **Citas (`/appointments`):** elige un paciente o crea uno nuevo y completa los datos de la cita.
4. **Documentos (`/documents`):** elige un paciente y sube PDF, imágenes o Word de máximo 2 MB.

## Estructura del Proyecto

```
sistema-citas/
├── db/schema.sql              # Esquema de la base de datos
├── src/
│   ├── components/
│   │   ├── appointments/      # Componentes de citas
│   │   ├── auth/              # Autenticación
│   │   ├── documents/         # Gestión documental
│   │   ├── layout/            # Navbar, Footer
│   │   └── patients/          # Gestión de pacientes
│   ├── context/               # Contextos globales
│   ├── pages/                 # Páginas de la aplicación
│   ├── services/neon/         # Cliente y servicios de Neon
│   ├── types/                 # Tipos TypeScript
│   ├── styles/                # Estilos globales
│   └── tests/                 # Pruebas
├── render.yaml                # Despliegue en Render
└── package.json
```

## Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Comprueba tipos y construye para producción |
| `npm run preview` | Vista previa de producción |
| `npm run test` | Ejecuta las pruebas |
| `npm run test:coverage` | Cobertura de pruebas |

## Contacto
**Autor:** Wilson Javier Molina Lozano

- GitHub: [wilmo9808](https://github.com/wilmo9808)
- LinkedIn: [Wilson Molina Lozano](https://www.linkedin.com/in/wilson-molina-lozano-12508811b/)
- Email: molina9808@gmail.com



