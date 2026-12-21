// Tests for the dashboard calculations. Run with `npm run test`.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  buildDashboard,
  countByStatus,
  departmentsUsingAi,
  hoursByDepartment,
  rankAiTools,
  totalHoursSaved,
  wholePercentages,
} from './dashboardMetrics.js'

const departments = [
  'B2B Sales', 'B2C Sales', 'Customer Support', 'Finance', 'Human Resources', 'IT', 'Legal', 'Marketing',
].map((name) => ({ id: `dept-${name}`, name }))
const dept = (name) => `dept-${name}`

function makeUseCase(status, department, hours, aiTool = 'Claude') {
  return { status, department_id: dept(department), hours_saved_per_week: hours, ai_tool: aiTool }
}

// Shaped like the demo data: 10 use cases, 5 In use, 2 Testing, 2 Idea, 1 Rejected.
const demo = [
  makeUseCase('In use', 'B2B Sales', 5, 'ChatGPT'),
  makeUseCase('In use', 'B2B Sales', 4, 'Claude'),
  makeUseCase('In use', 'Marketing', 6, 'ChatGPT'),
  makeUseCase('In use', 'IT', 4.5, 'Copilot'),
  makeUseCase('In use', 'Customer Support', 5, 'Claude'),
  makeUseCase('Testing', 'Finance', 3, 'Gemini'),
  makeUseCase('Testing', 'IT', 2, 'Copilot'),
  makeUseCase('Idea', 'Legal', 1.5, 'Other'),
  makeUseCase('Idea', 'Human Resources', 2, 'Gemini'),
  makeUseCase('Rejected', 'B2C Sales', 8, 'Gemini'),
]

describe('totalHoursSaved', () => {
  test('counts only In use use cases', () => {
    assert.equal(totalHoursSaved(demo), 24.5)
  })

  test('adds decimals exactly', () => {
    assert.equal(totalHoursSaved([makeUseCase('In use', 'IT', 0.1), makeUseCase('In use', 'IT', 0.2)]), 0.3)
    assert.equal(totalHoursSaved([makeUseCase('In use', 'IT', '2.5'), makeUseCase('In use', 'IT', '1.25')]), 3.75)
  })

  test('is zero with no rows, zero hours, or nothing in use', () => {
    assert.equal(totalHoursSaved([]), 0)
    assert.equal(totalHoursSaved([makeUseCase('In use', 'IT', 0)]), 0)
    assert.equal(totalHoursSaved([makeUseCase('Testing', 'IT', 9)]), 0)
  })
})

describe('countByStatus', () => {
  test('counts every use case in the fixed status order', () => {
    assert.deepEqual(countByStatus(demo), [
      { status: 'Idea', count: 2, share: 20 },
      { status: 'Testing', count: 2, share: 20 },
      { status: 'In use', count: 5, share: 50 },
      { status: 'Rejected', count: 1, share: 10 },
    ])
  })

  test('keeps statuses with no use cases', () => {
    const result = countByStatus([makeUseCase('Idea', 'IT', 1)])
    assert.deepEqual(result.map((item) => item.count), [1, 0, 0, 0])
    assert.deepEqual(result.map((item) => item.share), [100, 0, 0, 0])
  })

  test('returns zeros with no rows', () => {
    assert.deepEqual(countByStatus([]).map((item) => [item.count, item.share]), [[0, 0], [0, 0], [0, 0], [0, 0]])
  })
})

describe('wholePercentages', () => {
  test('always adds up to 100', () => {
    assert.deepEqual(wholePercentages([1, 1, 1]), [34, 33, 33])
    assert.deepEqual(wholePercentages([2, 1, 0, 0]), [67, 33, 0, 0])
    assert.equal(wholePercentages([3, 3, 1, 7, 9]).reduce((a, b) => a + b), 100)
  })
})

describe('hoursByDepartment', () => {
  test('matches the demo department totals, largest first', () => {
    const result = hoursByDepartment(demo, departments)
    assert.deepEqual(result.slice(0, 4).map((row) => [row.name, row.hours, row.count]), [
      ['B2B Sales', 9, 2],
      ['Marketing', 6, 1],
      ['Customer Support', 5, 1],
      ['IT', 4.5, 1],
    ])
  })

  test('lists every department, with zero hours sorted by name', () => {
    const result = hoursByDepartment(demo, departments)
    assert.equal(result.length, 8)
    assert.deepEqual(result.slice(4).map((row) => [row.name, row.hours]), [
      ['B2C Sales', 0],
      ['Finance', 0],
      ['Human Resources', 0],
      ['Legal', 0],
    ])
  })

  test('breaks ties by name', () => {
    const result = hoursByDepartment([makeUseCase('In use', 'Legal', 2), makeUseCase('In use', 'Finance', 2)], departments)
    assert.deepEqual(result.slice(0, 2).map((row) => row.name), ['Finance', 'Legal'])
  })

  test('uses the department stored on the use case, not the author profile', () => {
    const row = { ...makeUseCase('In use', 'Legal', 3), author: { department_id: dept('IT') } }
    const result = hoursByDepartment([row], departments)
    assert.equal(result.find((item) => item.name === 'Legal').hours, 3)
    assert.equal(result.find((item) => item.name === 'IT').hours, 0)
  })

  test('keeps hours of an unknown department', () => {
    const result = hoursByDepartment([{ ...makeUseCase('In use', 'IT', 2), department_id: 'missing' }], departments)
    assert.deepEqual(result[0], { id: 'unknown', name: 'Unknown department', hours: 2, count: 1 })
  })
})

describe('departmentsUsingAi', () => {
  test('counts departments with at least one In use use case', () => {
    assert.equal(departmentsUsingAi(demo, departments), 4)
    assert.equal(departmentsUsingAi([makeUseCase('In use', 'IT', 0)], departments), 1)
    assert.equal(departmentsUsingAi([makeUseCase('Testing', 'IT', 5)], departments), 0)
  })
})

describe('rankAiTools', () => {
  test('ranks In use use cases by count, then hours, and lists every tool', () => {
    assert.deepEqual(rankAiTools(demo), [
      { tool: 'ChatGPT', count: 2, hours: 11, rank: 1 },
      { tool: 'Claude', count: 2, hours: 9, rank: 2 },
      { tool: 'Copilot', count: 1, hours: 4.5, rank: 3 },
      { tool: 'Gemini', count: 0, hours: 0, rank: 4 },
      { tool: 'Other', count: 0, hours: 0, rank: 5 },
    ])
  })

  test('ignores Idea, Testing, and Rejected use cases', () => {
    const result = rankAiTools([makeUseCase('Rejected', 'IT', 8, 'Gemini'), makeUseCase('Testing', 'IT', 3, 'Gemini')])
    assert.equal(result.find((item) => item.tool === 'Gemini').count, 0)
  })

  test('keeps the fixed tool order when count and hours are equal', () => {
    const result = rankAiTools([makeUseCase('In use', 'IT', 1, 'Other'), makeUseCase('In use', 'IT', 1, 'Claude')])
    assert.deepEqual(result.map((item) => item.tool), ['Claude', 'Other', 'ChatGPT', 'Copilot', 'Gemini'])
  })
})

describe('buildDashboard', () => {
  test('combines every metric for the demo data', () => {
    const result = buildDashboard(demo, departments)
    assert.equal(result.totalUseCases, 10)
    assert.equal(result.inUseCount, 5)
    assert.equal(result.totalHours, 24.5)
    assert.equal(result.departmentsUsingAi, 4)
    assert.equal(result.departmentCount, 8)
  })

  test('works with no use cases', () => {
    const result = buildDashboard([], departments)
    assert.equal(result.totalUseCases, 0)
    assert.equal(result.totalHours, 0)
    assert.equal(result.departmentHours.length, 8)
    assert.ok(result.tools.every((item) => item.count === 0))
  })
})
