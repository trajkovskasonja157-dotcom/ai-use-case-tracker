import { AI_TOOLS, IN_USE, STATUSES } from './useCaseOptions.js'

// Dashboard calculations. Pure functions: rows in, plain values out.
// Hours are added in hundredths so that 0.1 + 0.2 is exactly 0.3.

const UNKNOWN_DEPARTMENT = 'Unknown department'

function hundredths(hours) {
  const value = Number(hours)
  return Number.isFinite(value) ? Math.round(value * 100) : 0
}

function inUse(useCases) {
  return useCases.filter((useCase) => useCase.status === IN_USE)
}

const byName = (a, b) => a.name.localeCompare(b.name, 'en')

// Metric 1: weekly hours saved, counting only In use use cases.
export function totalHoursSaved(useCases) {
  return inUse(useCases).reduce((sum, useCase) => sum + hundredths(useCase.hours_saved_per_week), 0) / 100
}

// Metric 2: number of use cases per status, counting every use case. All four
// statuses are returned in their fixed order, also when the count is zero.
// The shares are whole percentages that always add up to 100.
export function countByStatus(useCases) {
  const counts = STATUSES.map((status) => ({
    status,
    count: useCases.filter((useCase) => useCase.status === status).length,
  }))
  const shares = wholePercentages(counts.map((item) => item.count))
  return counts.map((item, index) => ({ ...item, share: shares[index] }))
}

// Largest remainder method: round down, then give the remaining points to the
// largest remainders, earlier items first when remainders are equal.
export function wholePercentages(values) {
  const total = values.reduce((sum, value) => sum + value, 0)
  if (total === 0) return values.map(() => 0)
  const exact = values.map((value) => (value * 100) / total)
  const result = exact.map(Math.floor)
  let missing = 100 - result.reduce((sum, value) => sum + value, 0)
  const order = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
  for (const { index } of order) {
    if (missing === 0) break
    result[index] += 1
    missing -= 1
  }
  return result
}

// Metric 3: weekly hours saved by department, counting only In use use cases.
// Uses the department stored on the use case (DEC-002). Every department is
// listed, also with 0 hours. Sorted by hours, then by name.
export function hoursByDepartment(useCases, departments) {
  const totals = new Map(departments.map((department) => [department.id, { hours: 0, count: 0 }]))
  const unknown = { hours: 0, count: 0 }
  for (const useCase of inUse(useCases)) {
    const entry = totals.get(useCase.department_id) ?? unknown
    entry.hours += hundredths(useCase.hours_saved_per_week)
    entry.count += 1
  }

  const rows = departments.map((department) => ({
    id: department.id,
    name: department.name,
    hours: totals.get(department.id).hours / 100,
    count: totals.get(department.id).count,
  }))
  if (unknown.count > 0) {
    rows.push({ id: 'unknown', name: UNKNOWN_DEPARTMENT, hours: unknown.hours / 100, count: unknown.count })
  }
  return rows.sort((a, b) => b.hours - a.hours || byName(a, b))
}

// Number of departments with at least one In use use case.
export function departmentsUsingAi(useCases, departments) {
  const known = new Set(departments.map((department) => department.id))
  return new Set(inUse(useCases).map((useCase) => useCase.department_id).filter((id) => known.has(id))).size
}

// Metric 4: most used AI tools, counting only In use use cases. Every tool is
// listed, also with zero. Ranked by number of use cases, then by hours, then
// in the fixed tool order.
export function rankAiTools(useCases) {
  const active = inUse(useCases)
  return AI_TOOLS.map((tool, order) => {
    const matching = active.filter((useCase) => useCase.ai_tool === tool)
    return {
      tool,
      order,
      count: matching.length,
      hours: matching.reduce((sum, useCase) => sum + hundredths(useCase.hours_saved_per_week), 0) / 100,
    }
  })
    .sort((a, b) => b.count - a.count || b.hours - a.hours || a.order - b.order)
    .map((item, index) => ({ tool: item.tool, count: item.count, hours: item.hours, rank: index + 1 }))
}

// Everything the dashboard shows, from the rows returned by Supabase.
export function buildDashboard(useCases, departments) {
  return {
    totalUseCases: useCases.length,
    inUseCount: inUse(useCases).length,
    totalHours: totalHoursSaved(useCases),
    statusCounts: countByStatus(useCases),
    departmentHours: hoursByDepartment(useCases, departments),
    departmentsUsingAi: departmentsUsingAi(useCases, departments),
    departmentCount: departments.length,
    tools: rankAiTools(useCases),
  }
}
