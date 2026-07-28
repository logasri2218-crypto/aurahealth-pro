import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://awdtjegkrwymcslpsuhq.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_YfZhndlvgg-wcD1tk_32cQ_ibvZxf5O';

const isDummyKey =
  !SUPABASE_ANON_KEY ||
  SUPABASE_ANON_KEY.startsWith('sb_publishable_') ||
  SUPABASE_URL.includes('awdtjegkrwymcslpsuhq') ||
  SUPABASE_ANON_KEY.includes('YfZhndlvgg');

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  SUPABASE_ANON_KEY.length > 30 &&
  !isDummyKey
);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
