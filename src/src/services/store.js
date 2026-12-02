// Application data access is intentionally performed with the public Supabase client and RLS.
export { supabase, isSupabaseConfigured } from '../lib/supabase';
export const money = cents => new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format((Number(cents)||0)/100);
