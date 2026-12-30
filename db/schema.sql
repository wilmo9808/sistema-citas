-- Esquema de Sistema de Citas en Neon (PostgreSQL).
-- Antes de ejecutarlo, activa Neon Auth y la Data API en el proyecto: crean el esquema
-- neon_auth, la función auth.uid() y los roles "authenticated" y "anonymous".

CREATE TABLE public.profiles (id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES neon_auth."user"(id) ON DELETE CASCADE, name text, email text, role text DEFAULT 'user', created_at timestamp DEFAULT now());
CREATE TABLE public.patients (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text, phone text, sexo text CHECK (sexo IN ('M','F','Otro')), edad integer CHECK (edad BETWEEN 0 AND 130), documento text, peso numeric(5,2), estatura numeric(5,2), user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES neon_auth."user"(id) ON DELETE CASCADE, created_at timestamp DEFAULT now());
CREATE TABLE public.services (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, duration integer NOT NULL CHECK (duration > 0), price numeric(10,2) NOT NULL CHECK (price >= 0), description text, created_at timestamp DEFAULT now());
CREATE TABLE public.appointments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), client_name text NOT NULL, client_email text NOT NULL, date date NOT NULL, time time NOT NULL, service_id uuid REFERENCES public.services(id), service_name text NOT NULL, status text DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')), notes text, user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES neon_auth."user"(id) ON DELETE CASCADE, patient_id uuid REFERENCES public.patients(id) ON DELETE CASCADE, created_at timestamp DEFAULT now());
CREATE TABLE public.documents (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, type text NOT NULL, size integer NOT NULL CHECK (size > 0 AND size <= 2097152), url text NOT NULL DEFAULT '', data_base64 text NOT NULL CHECK (length(data_base64) <= 2900000), category text DEFAULT 'otros' CHECK (category IN ('receta','radiografia','informe','otros')), patient_id uuid REFERENCES public.patients(id) ON DELETE CASCADE, user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES neon_auth."user"(id) ON DELETE CASCADE, appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL, created_at timestamp DEFAULT now());

-- Índices
CREATE INDEX patients_user_id_idx ON public.patients (user_id);
CREATE INDEX appointments_user_id_date_idx ON public.appointments (user_id, date, time);
CREATE INDEX appointments_patient_id_idx ON public.appointments (patient_id);
CREATE INDEX documents_user_id_idx ON public.documents (user_id);
CREATE INDEX documents_patient_id_idx ON public.documents (patient_id);
CREATE INDEX documents_appointment_id_idx ON public.documents (appointment_id);

-- Seguridad por filas: cada usuario solo ve y escribe lo suyo
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_own ON public.profiles FOR ALL TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

CREATE POLICY patients_own ON public.patients FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY appointments_own ON public.appointments FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid() AND (appointments.patient_id IS NULL OR EXISTS (
        SELECT 1 FROM public.patients p
        WHERE p.id = appointments.patient_id AND p.user_id = auth.uid())));

CREATE POLICY documents_own ON public.documents FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid() AND (documents.patient_id IS NULL OR EXISTS (
        SELECT 1 FROM public.patients p
        WHERE p.id = documents.patient_id AND p.user_id = auth.uid())));

CREATE POLICY services_read ON public.services FOR SELECT TO authenticated
    USING (true);

-- Permisos: services es de solo lectura y "anonymous" no tiene acceso
GRANT USAGE ON SCHEMA public TO authenticated;
REVOKE ALL ON public.profiles, public.patients, public.services, public.appointments, public.documents FROM anonymous, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.patients, public.appointments, public.documents TO authenticated;
-- profiles: el usuario no puede asignarse un rol; solo escribe su nombre y correo
GRANT SELECT, DELETE ON public.profiles TO authenticated;
GRANT INSERT (id, name, email), UPDATE (name, email) ON public.profiles TO authenticated;
GRANT SELECT ON public.services TO authenticated;

-- Los 8 servicios precargados no forman parte de este archivo: inserta los tuyos en public.services.

-- Servicios precargados (solo lectura para los usuarios)
INSERT INTO public.services (name, duration, price, description) VALUES
    ('Consulta general', 30, 60000, 'Valoración médica general'),
    ('Control', 20, 40000, 'Cita de seguimiento'),
    ('Pediatría', 30, 80000, 'Consulta para niños y adolescentes'),
    ('Odontología', 45, 90000, 'Valoración y limpieza dental'),
    ('Nutrición', 40, 70000, 'Plan de alimentación personalizado'),
    ('Psicología', 50, 100000, 'Sesión de orientación psicológica'),
    ('Toma de laboratorios', 15, 35000, 'Exámenes de sangre y orina'),
    ('Radiografía', 20, 75000, 'Estudio de imagen simple');
