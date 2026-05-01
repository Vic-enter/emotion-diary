import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useStore = create((set, get) => ({
  // Auth
  user: null,
  loading: true,
  setUser: (user) => set({ user, loading: false }),
  setLoading: (loading) => set({ loading }),

  // Entries
  entries: [],
  entriesLoading: false,

  fetchEntries: async () => {
    const { user } = get()
    if (!user) return
    set({ entriesLoading: true })
    const { data, error } = await supabase
      .from('entries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100)
    if (!error) set({ entries: data || [] })
    set({ entriesLoading: false })
  },

  addEntry: async (entryData) => {
    const { user } = get()
    if (!user) return { error: 'No autenticado' }
    const { data, error } = await supabase
      .from('entries')
      .insert([{ ...entryData, user_id: user.id }])
      .select()
      .single()
    if (!error && data) {
      set(state => ({ entries: [data, ...state.entries] }))
    }
    return { data, error }
  },

  deleteEntry: async (id) => {
    const { error } = await supabase.from('entries').delete().eq('id', id)
    if (!error) {
      set(state => ({ entries: state.entries.filter(e => e.id !== id) }))
    }
    return { error }
  },

  // Notification settings
  notifSettings: null,

  fetchNotifSettings: async () => {
    const { user } = get()
    if (!user) return
    const { data } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()
    set({ notifSettings: data })
  },

  saveNotifSettings: async (settings) => {
    const { user } = get()
    if (!user) return
    const { data, error } = await supabase
      .from('notification_settings')
      .upsert({ ...settings, user_id: user.id, updated_at: new Date().toISOString() })
      .select()
      .single()
    if (!error) set({ notifSettings: data })
    return { data, error }
  },
}))
