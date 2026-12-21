import { fetchDepartments } from './departments.js'
import { supabase } from './supabase.js'

// Everything the dashboard needs, in two requests. There is no user filter:
// the database returns every use case only to managers.
export async function fetchDashboardData() {
  const [useCases, departments] = await Promise.all([
    supabase.from('use_cases').select('status, ai_tool, hours_saved_per_week, department_id'),
    fetchDepartments(),
  ])
  const error = useCases.error ?? departments.error
  if (error) return { data: null, error }
  return { data: { useCases: useCases.data, departments: departments.data }, error: null }
}
