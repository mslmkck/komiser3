import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/supabase'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ltekwhxptqbxoxkbblwd.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0ZWt3aHhwdHFieG94a2JibHdkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MDM1MTEsImV4cCI6MjA3OTI3OTUxMX0.mPVVIg3ckD_VnPS7ViAUlk-TsgXOyaaSpcpwi9iNZQo'

console.log('🔑 Supabase URL:', supabaseUrl);
console.log('🔑 Supabase Key:', supabaseAnonKey ? '✅ Loaded' : '❌ Missing');

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

export default supabase