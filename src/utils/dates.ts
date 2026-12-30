// Fechas de citas: la base guarda `date` (YYYY-MM-DD) y `time` (HH:MM:SS) sin zona horaria.
// `new Date('2026-12-22')` las interpreta en UTC y en Colombia (UTC-5) muestra el día anterior,
// por eso aquí se leen siempre como fecha local.

/** '2026-12-22' → Date local del 22 de diciembre a las 00:00 */
export const parseLocalDate = (value: string): Date => {
    const [y, m, d] = value.slice(0, 10).split('-').map(Number)
    return new Date(y, (m || 1) - 1, d || 1)
}

/** Fecha local de hoy en formato YYYY-MM-DD (no UTC) */
export const localToday = (now: Date = new Date()): string => {
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

/** '2026-12-22' → '22/12/2026' */
export const formatDate = (value: string, options?: Intl.DateTimeFormatOptions): string =>
    parseLocalDate(value).toLocaleDateString('es-CO', options ?? { day: '2-digit', month: '2-digit', year: 'numeric' })

/** '08:30:00' → '08:30' */
export const formatTime = (value: string | null | undefined): string => (value ?? '').slice(0, 5)
