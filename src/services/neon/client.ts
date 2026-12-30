import { createClient } from '@neon/neon-js/supabase'

const neonUrl = import.meta.env.VITE_NEON_URL

if (!neonUrl) {
    throw new Error('Falta la variable de entorno VITE_NEON_URL. Copia .env.example a .env y complétala.')
}

// Data API + Neon Auth; las URL de cada servicio se derivan de VITE_NEON_URL
export const client = createClient(neonUrl)
