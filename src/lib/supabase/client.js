
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabaseInstance;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️ Supabase URL or Anon Key not found in .env file! Auth functionality will be disabled.');

    // Mock Supabase client to prevent app crash
    supabaseInstance = {
        auth: {
            getUser: async () => ({ data: { user: null }, error: null }),
            signInWithPassword: async () => ({ data: { user: null }, error: { message: 'Supabase not configured' } }),
            signUp: async () => ({ data: { user: null }, error: { message: 'Supabase not configured' } }),
            signOut: async () => ({ error: null }),
            updateUser: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
            resetPasswordForEmail: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
            onAuthStateChange: (callback) => {
                // Return a dummy subscription
                return { data: { subscription: { unsubscribe: () => { } } } };
            }
        },
        from: () => ({
            select: () => ({ data: [], error: null }),
            insert: () => ({ data: null, error: null }),
            update: () => ({ data: null, error: null }),
            delete: () => ({ data: null, error: null }),
        })
        // Add other properties as needed
    };
} else {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseInstance;
