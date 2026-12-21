import { supabase } from './supabase.js'

// Visitors and users may read department IDs and names, and nothing else.
export function fetchDepartments() {
  return supabase.from('departments').select('id, name').order('name')
}
