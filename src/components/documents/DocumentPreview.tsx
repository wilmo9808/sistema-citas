import React, { useEffect, useState } from 'react'
import { X, FileText } from 'lucide-react'
import { Document } from '@/types/documents'
import { storageService } from '@/services/neon/storage'
import styles from './DocumentPreview.module.css'

interface Props {
    document: Document | null
    onClose: () => void
}

interface Preview {
    id: string
    url?: string
    type?: string
    failed?: boolean
}

const DocumentPreview: React.FC<Props> = ({ document, onClose }) => {
    const [preview, setPreview] = useState<Preview | null>(null)
    const documentId = document?.id

    // Descarga el archivo al abrir y libera la URL temporal al cerrar
    useEffect(() => {
        if (!documentId) return
        let cancelled = false
        let url: string | undefined

        storageService.getDocumentBlob(documentId)
            .then(blob => {
                if (cancelled) return
                url = URL.createObjectURL(blob)
                setPreview({ id: documentId, url, type: blob.type })
            })
            .catch(error => {
                console.error('Error cargando documento:', error)
                if (!cancelled) setPreview({ id: documentId, failed: true })
            })

        return () => {
            cancelled = true
            if (url) URL.revokeObjectURL(url)
            setPreview(null)
        }
    }, [documentId])

    if (!document) return null

    const current = preview?.id === document.id ? preview : null
    const isImage = current?.type?.startsWith('image/')
    const isPDF = current?.type === 'application/pdf'

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h3>{document.name}</h3>
                    <button className={styles.closeButton} onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
                </div>
                <div className={styles.preview}>
                    {!current && <p>Cargando documento...</p>}
                    {current?.failed && <p>No se pudo cargar el documento</p>}
                    {current?.url && isImage && (
                        <img src={current.url} alt={document.name} />
                    )}
                    {current?.url && isPDF && (
                        <iframe src={current.url} title={document.name} />
                    )}
                    {current?.url && !isImage && !isPDF && (
                        <div className={styles.fallback}>
                            <p><FileText size={18} style={{ marginRight: 6, verticalAlign: 'middle' }} /> {document.name}</p>
                        </div>
                    )}
                </div>
                {current?.url && (
                    <div className={styles.footer}>
                        <a className={styles.downloadButton} href={current.url} download={document.name}>
                            Descargar archivo
                        </a>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DocumentPreview
