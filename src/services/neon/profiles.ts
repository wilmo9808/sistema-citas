import { client } from './client'
import { AuthUser, Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']

export const profilesService = {
    // Crear el perfil si no existe (ON CONFLICT DO NOTHING: seguro ante llamadas simultáneas)
    async ensure(profile: Database['public']['Tables']['profiles']['Insert']) {
        const { error } = await client
            .from('profiles')
            .upsert(profile, { onConflict: 'id', ignoreDuplicates: true })

        if (error) throw error
    },

    // Obtener perfil por ID; si es el usuario actual y aún no tiene perfil, se crea
    async getById(userId: string) {
        const query = () => client
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle()

        const { data, error } = await query()
        if (error) throw error
        if (data) return data as Profile

        const { data: auth } = await client.auth.getSession()
        const user = auth.session?.user as AuthUser | undefined
        if (user?.id !== userId) throw new Error('Perfil no encontrado')

        await this.ensure({
            id: user.id,
            name: user.user_metadata?.displayName || user.email?.split('@')[0] || null,
            email: user.email ?? null,
        })

        const created = await query()
        if (created.error) throw created.error
        return created.data as Profile
    },

    // Obtener perfil del usuario actual
    async getCurrentProfile() {
        const { data: { user }, error } = await client.auth.getUser()
        if (error) throw error
        if (!user) throw new Error('No hay usuario autenticado')

        return this.getById(user.id)
    },

    // Actualizar perfil
    async update(userId: string, updates: Database['public']['Tables']['profiles']['Update']) {
        const { data, error } = await client
            .from('profiles')
            .update(updates)
            .eq('id', userId)
            .select()
            .single()

        if (error) throw error
        return data as Profile
    }
}
