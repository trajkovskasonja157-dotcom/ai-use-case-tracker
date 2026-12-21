import { supabase } from './supabase.js'

export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']
export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']

const COLUMNS =
  'id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, ' +
  'status, manager_comment, created_at, updated_at, department:departments(name)'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Managers can read every use case, so always filter by the owner here.
export function listMyUseCases(userId) {
  return supabase
    .from('use_cases')
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
}

export async function getMyUseCase(id, userId) {
  if (!UUID_PATTERN.test(id)) return { data: null, error: null }
  return supabase.from('use_cases').select(COLUMNS).eq('id', id).eq('user_id', userId).maybeSingle()
}

// The status and manager comment are never sent: the database starts every
// use case as Idea, and only managers can change these fields.
export function createUseCase(values) {
  return supabase.from('use_cases').insert(values)
}

export async function updateUseCase(id, values) {
  const { data, error } = await supabase.from('use_cases').update(values).eq('id', id).select('id')
  return { error: error ?? notFoundIfEmpty(data) }
}

export async function deleteUseCase(id) {
  const { data, error } = await supabase.from('use_cases').delete().eq('id', id).select('id')
  return { error: error ?? notFoundIfEmpty(data) }
}

// The database hides rows that a user may not change, so nothing is changed.
function notFoundIfEmpty(rows) {
  return rows?.length ? null : { code: 'not_found' }
}

export function errorMessageForUseCase(error) {
  switch (error?.code) {
    case 'not_found':
      return 'This use case no longer exists, or you do not have access to it.'
    case '42501':
      return 'You do not have permission to make this change.'
    case '23502':
    case '23503':
    case '23514':
      return 'Some values are not valid. Check the form and try again.'
    default:
      return 'Something went wrong. Check your connection and try again.'
  }
}
