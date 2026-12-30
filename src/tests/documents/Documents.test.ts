import { describe, it, expect, vi, beforeEach } from 'vitest'
import { storageService, validateFile, MAX_FILE_SIZE } from '@/services/neon/storage'

// Cliente de Neon falso: registra lo que se pide a la tabla
const db = vi.hoisted(() => {
    const query: any = {}
    query.select = vi.fn(() => query)
    query.insert = vi.fn(() => query)
    query.delete = vi.fn(() => query)
    query.eq = vi.fn(() => query)
    query.order = vi.fn(() => Promise.resolve({ data: [], error: null }))
    query.single = vi.fn()
    return { query, from: vi.fn(() => query) }
})

vi.mock('@/services/neon/client', () => ({ client: { from: db.from } }))

const fileOfSize = (size: number, name = 'examen.pdf', type = 'application/pdf') =>
    new File([new Uint8Array(size)], name, { type })

describe('Documentos', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('rechaza archivos de más de 2 MB sin llamar a la base', async () => {
        await expect(
            storageService.uploadFile(fileOfSize(MAX_FILE_SIZE + 1), 'p1', 'u1', 'otros')
        ).rejects.toThrow('El archivo supera el máximo de 2 MB.')

        expect(db.from).not.toHaveBeenCalled()
    })

    it('acepta exactamente 2 MB y rechaza tipos no permitidos', () => {
        expect(validateFile(fileOfSize(MAX_FILE_SIZE))).toBeNull()
        expect(validateFile(fileOfSize(10, 'a.svg', 'image/svg+xml'))).toMatch(/formato no permitido/i)
        expect(validateFile(fileOfSize(10, 'a.html', 'text/html'))).toMatch(/formato no permitido/i)
        expect(validateFile(fileOfSize(10, 'informe.docx', ''))).toBeNull()
    })

    it('guarda el contenido en base64 sin el prefijo data:', async () => {
        db.query.single.mockResolvedValueOnce({ data: { id: 'd1' }, error: null })

        await storageService.uploadFile(
            new File(['hola'], 'nota.pdf', { type: 'application/pdf' }), 'p1', 'u1', 'informe'
        )

        expect(db.query.insert).toHaveBeenCalledWith(
            expect.objectContaining({ data_base64: 'aG9sYQ==', url: '', patient_id: 'p1' })
        )
        expect(db.query.select).not.toHaveBeenCalledWith(expect.stringContaining('data_base64'))
    })

    it('los listados no piden data_base64', async () => {
        await storageService.getPatientDocuments('p1')
        await storageService.getAppointmentDocuments('a1')
        await storageService.getUserDocuments('u1')

        const selects = db.query.select.mock.calls as unknown as string[][]
        expect(selects).toHaveLength(3)
        for (const [columns] of selects) {
            expect(columns).not.toContain('data_base64')
            expect(columns).not.toContain('*')
        }
    })

    it('descarga un solo documento y neutraliza tipos peligrosos', async () => {
        db.query.single.mockResolvedValueOnce({
            data: { type: 'text/html', data_base64: 'aG9sYQ==' }, error: null
        })

        const blob = await storageService.getDocumentBlob('d1')

        expect(db.query.eq).toHaveBeenCalledWith('id', 'd1')
        expect(blob.type).toBe('application/octet-stream')
        expect(blob.size).toBe(4)
    })
})
