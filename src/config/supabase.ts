import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://awdtjegkrwymcslpsuhq.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3ZHRqZWdrcnd5bWNzbHBzdWhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzg5MjYwMDAsImV4cCI6MjA1NDUwMjAwMH0.dummy_anon_key_aura_health';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  SUPABASE_ANON_KEY.length > 20
);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
