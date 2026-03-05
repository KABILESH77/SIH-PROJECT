import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. History feature will be disabled.');
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = () => {
  return supabase !== null;
};

// Database Types
export interface KolamRecord {
  id: string;
  created_at: string;
  kolam_type: string;
  field_values: Record<string, any>;
  source_image_url?: string;
  result_image_url: string;
  ai_engine: 'mistral' | 'gemini' | 'python';
  analysis_result?: any;
}
