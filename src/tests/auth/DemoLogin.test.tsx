import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Login from '@/pages/Login/Login'
import { authService } from '@/services/neon/auth'

vi.mock('@/services/neon/auth', () => ({
    authService: { signIn: vi.fn().mockResolvedValue({}) }
}))

const renderLogin = () => render(<MemoryRouter><Login /></MemoryRouter>)

describe('Modo demo', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    afterEach(() => {
        vi.unstubAllEnvs()
    })

    it.each(['false', ''])('no muestra el botón con VITE_DEMO_MODE="%s"', (value) => {
        vi.stubEnv('VITE_DEMO_MODE', value)
        renderLogin()

        expect(screen.queryByRole('button', { name: /probar demo/i })).not.toBeInTheDocument()
        expect(screen.queryByText('demo.citas@example.com')).not.toBeInTheDocument()
    })

    it('con VITE_DEMO_MODE=true inicia sesión con las credenciales demo', async () => {
        vi.stubEnv('VITE_DEMO_MODE', 'true')
        renderLogin()

        expect(screen.getByText('demo.citas@example.com')).toBeInTheDocument()
        expect(screen.getByText('Demo2026*')).toBeInTheDocument()
        expect(screen.getByText('Datos de demostración compartidos')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: /probar demo/i }))

        await waitFor(() => {
            expect(authService.signIn).toHaveBeenCalledWith('demo.citas@example.com', 'Demo2026*')
        })
    })
})
