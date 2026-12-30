import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import DocumentPreview from '@/components/documents/DocumentPreview'

vi.mock('@/services/neon/storage', () => ({
    storageService: {
        getDocumentBlob: vi.fn().mockResolvedValue(new Blob(['x'], { type: 'application/pdf' })),
    }
}))

const doc = {
    id: 'd1', name: 'examen.pdf', type: 'application/pdf', size: 1, url: '', category: 'otros',
    patient_id: 'p1', user_id: 'u1', appointment_id: null, created_at: '2026-01-01'
}

describe('Vista previa de documentos', () => {
    it('crea la URL temporal y la revoca al cerrar', async () => {
        URL.createObjectURL = vi.fn(() => 'blob:prueba')
        URL.revokeObjectURL = vi.fn()

        const { rerender } = render(<DocumentPreview document={doc} onClose={() => {}} />)

        const link = await screen.findByRole('link', { name: /descargar/i })
        expect(link).toHaveAttribute('href', 'blob:prueba')

        rerender(<DocumentPreview document={null} onClose={() => {}} />)
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:prueba')
    })
})
