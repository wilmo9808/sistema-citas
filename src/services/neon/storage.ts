import { client } from './client'
import { Document } from '@/types/documents'

export const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2 MB

// Columnas de los listados: nunca incluyen data_base64 para no descargar todos los archivos
const LIST_COLUMNS = 'id, name, type, size, url, category, patient_id, user_id, appointment_id, created_at'

// SVG queda fuera a propósito: puede ejecutar scripts al abrirse
const TYPES_BY_EXTENSION: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}
const ALLOWED_TYPES = new Set(Object.values(TYPES_BY_EXTENSION))

// Algunos sistemas no informan el tipo MIME (sobre todo en Word): se deduce de la extensión
const resolveType = (file: File) =>
    file.type || TYPES_BY_EXTENSION[file.name.split('.').pop()?.toLowerCase() ?? ''] || ''

// Devuelve el mensaje de error, o null si el archivo es válido
export const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.has(resolveType(file))) {
        return 'Formato no permitido. Usa PDF, imágenes (JPG, PNG, GIF, WEBP) o Word (DOC, DOCX).'
    }
    if (file.size === 0) return 'El archivo está vacío.'
    if (file.size > MAX_FILE_SIZE) return 'El archivo supera el máximo de 2 MB.'
    return null
}

// Base64 sin el prefijo "data:...;base64,"
const readAsBase64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
        const result = reader.result as string
        resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'))
    reader.readAsDataURL(file)
})

async function listBy(column: 'patient_id' | 'appointment_id' | 'user_id', value: string): Promise<Document[]> {
    const { data, error } = await client
        .from('documents')
        .select(LIST_COLUMNS)
        .eq(column, value)
        .order('created_at', { ascending: false })

    if (error) throw error
    return data as unknown as Document[]
}

export const storageService = {

    // Subir archivo - ASOCIADO A PACIENTE
    async uploadFile(file: File, patientId: string, userId: string, category: string): Promise<Document> {
        const invalid = validateFile(file)
        if (invalid) throw new Error(invalid)

        const { data, error } = await client
            .from('documents')
            .insert({
                name: file.name,
                type: resolveType(file),
                size: file.size,
                url: '',
                data_base64: await readAsBase64(file),
                category,
                patient_id: patientId,
                user_id: userId,
                appointment_id: null
            })
            .select(LIST_COLUMNS)
            .single()

        if (error) throw error
        return data as unknown as Document
    },

    // Obtener documentos de un paciente específico
    getPatientDocuments(patientId: string) {
        return listBy('patient_id', patientId)
    },

    // Obtener documentos de una cita específica
    getAppointmentDocuments(appointmentId: string) {
        return listBy('appointment_id', appointmentId)
    },

    // Obtener todos los documentos del usuario (profesional) - LEGADO
    getUserDocuments(userId: string) {
        return listBy('user_id', userId)
    },

    // Descargar el contenido de UN documento
    async getDocumentBlob(documentId: string): Promise<Blob> {
        const { data, error } = await client
            .from('documents')
            .select('type, data_base64')
            .eq('id', documentId)
            .single()

        if (error) throw error

        const { type, data_base64 } = data as { type: string; data_base64: string }
        const bytes = Uint8Array.from(atob(data_base64), char => char.charCodeAt(0))

        // El tipo guardado no es de fiar: un "text/html" abierto como blob ejecutaría scripts
        return new Blob([bytes], {
            type: ALLOWED_TYPES.has(type) ? type : 'application/octet-stream'
        })
    },

    // Eliminar documento
    async deleteDocument(documentId: string) {
        const { error } = await client
            .from('documents')
            .delete()
            .eq('id', documentId)

        if (error) throw error
        return true
    }
}
