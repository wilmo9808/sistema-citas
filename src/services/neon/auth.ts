import { client } from './client'
import { profilesService } from './profiles'

type SessionListener = (session: any) => void

// Neon Auth solo emite onAuthStateChange al cargar y ante cambios en OTRAS pestañas,
// así que los cambios hechos en esta pestaña se notifican desde aquí.
const listeners = new Set<SessionListener>()
const notify = (session: unknown) => listeners.forEach(listener => listener(session))

export const authService = {
    async signUp(email: string, password: string, name: string) {
        const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
                data: { name }
            }
        })

        if (error) throw error
        if (!data.user) throw new Error('Error al crear usuario')

        try {
            await profilesService.ensure({
                id: data.user.id,
                name,
                email,
                role: 'user',
            })
        } catch (profileError) {
            console.error('Error creando perfil:', profileError)
        }

        notify(data.session)
        return data
    },

    async signIn(email: string, password: string) {
        const { data, error } = await client.auth.signInWithPassword({
            email,
            password,
        })

        if (error) throw error

        notify(data.session)
        return data
    },

    async signOut() {
        const { error } = await client.auth.signOut()
        if (error) throw error
        notify(null)
    },

    async getCurrentUser() {
        // getSession no devuelve error cuando simplemente no hay sesión
        const { data, error } = await client.auth.getSession()
        if (error) throw error
        return data.session?.user ?? null
    },

    onAuthStateChange(callback: SessionListener) {
        listeners.add(callback)
        const { data } = client.auth.onAuthStateChange((_event, session) => callback(session))

        return {
            data: {
                subscription: {
                    unsubscribe: () => {
                        listeners.delete(callback)
                        data.subscription.unsubscribe()
                    }
                }
            }
        }
    }
}
