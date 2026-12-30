interface ImportMetaEnv {
    readonly VITE_NEON_URL: string
    readonly VITE_DEMO_MODE?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
