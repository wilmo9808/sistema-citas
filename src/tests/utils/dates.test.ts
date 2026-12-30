import { describe, it, expect } from 'vitest'
import { formatDate, formatTime, localToday, parseLocalDate } from '@/utils/dates'

describe('fechas de citas en hora local', () => {
    it('lee YYYY-MM-DD como el mismo día local (no el anterior por UTC)', () => {
        const d = parseLocalDate('2026-12-22')
        expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 22])
        expect(formatDate('2026-12-22')).toBe('22/12/2026')
    })

    it('hoy se calcula con el reloj local', () => {
        // 30 dic 2026, 9:30 p. m. local: en UTC ya sería 31
        expect(localToday(new Date(2026, 11, 30, 21, 30))).toBe('2026-12-30')
    })

    it('muestra la hora sin segundos', () => {
        expect(formatTime('08:30:00')).toBe('08:30')
        expect(formatTime(null)).toBe('')
    })
})
