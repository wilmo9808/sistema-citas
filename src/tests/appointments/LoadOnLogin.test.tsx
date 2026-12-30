import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider } from '@/context/AuthContext'
import { AppointmentProvider, useAppointments } from '@/context/AppointmentContext/AppointmentContext'
import { authService } from '@/services/neon/auth'
import { appointmentsService } from '@/services/neon/appointments'

type Listener = (session: unknown) => void
const listeners: Listener[] = []

vi.mock('@/services/neon/auth', () => ({
    authService: {
        getCurrentUser: vi.fn().mockResolvedValue(null),
        onAuthStateChange: vi.fn((cb: Listener) => {
            listeners.push(cb)
            return { data: { subscription: { unsubscribe: vi.fn() } } }
        }),
    },
}))

vi.mock('@/services/neon/profiles', () => ({
    profilesService: { getById: vi.fn().mockResolvedValue({ id: 'u1', name: 'Demo', role: 'user' }) },
}))

vi.mock('@/services/neon/appointments', () => ({
    appointmentsService: {
        getAll: vi.fn().mockResolvedValue([
            { id: 'a1', client_name: 'Laura', client_email: 'l@example.com', date: '2027-01-04', time: '08:30', service_name: 'Nutrición', status: 'confirmed', user_id: 'u1' },
        ]),
        getServices: vi.fn().mockResolvedValue([{ id: 's1', name: 'Nutrición', duration: 40, price: 70000 }]),
    },
}))

const Probe = () => {
    const { state } = useAppointments()
    return <p>citas: {state.appointments.length} · servicios: {state.services.length}</p>
}

describe('Carga de datos según la sesión', () => {
    beforeEach(() => {
        listeners.length = 0
        vi.mocked(appointmentsService.getAll).mockClear()
        vi.mocked(appointmentsService.getServices).mockClear()
    })

    it('sin sesión no pide citas ni servicios; al iniciar sesión los carga sin recargar la página', async () => {
        render(<AuthProvider><AppointmentProvider><Probe /></AppointmentProvider></AuthProvider>)

        await waitFor(() => expect(authService.getCurrentUser).toHaveBeenCalled())
        expect(appointmentsService.getAll).not.toHaveBeenCalled()
        expect(appointmentsService.getServices).not.toHaveBeenCalled()

        await act(async () => {
            for (const cb of listeners) cb({ user: { id: 'u1', email: 'demo.citas@example.com' } })
        })

        expect(await screen.findByText('citas: 1 · servicios: 1')).toBeInTheDocument()
        expect(appointmentsService.getAll).toHaveBeenCalledTimes(1)
    })
})
