import { useEffect, useState } from 'react'
import BarList from '../components/charts/BarList.jsx'
import StatusDonut from '../components/charts/StatusDonut.jsx'
import DashboardCard from '../components/DashboardCard.jsx'
import FormAlert from '../components/FormAlert.jsx'
import { BarChartIcon, BuildingIcon, ClipboardCheckIcon, ClockIcon } from '../components/icons.jsx'
import KpiCard from '../components/KpiCard.jsx'
import { fetchDashboardData } from '../lib/dashboard.js'
import { buildDashboard } from '../lib/dashboardMetrics.js'
import { pluralize } from '../lib/format.js'

const hoursFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const shortHours = (hours) => `${hoursFormat.format(hours)} h`

// Manager analytics. ManagerRoute keeps employees out, and the database returns
// every use case only to managers. All numbers are calculated from Supabase data.
export default function DashboardPage() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ attempt: -1, data: null, error: null })

  useEffect(() => {
    let ignore = false
    fetchDashboardData().then(({ data, error }) => {
      if (ignore) return
      setResult({
        attempt,
        data: data ? buildDashboard(data.useCases, data.departments) : null,
        error,
      })
    })
    return () => {
      ignore = true
    }
  }, [attempt])

  const isLoading = result.attempt !== attempt

  let content
  if (isLoading) {
    content = (
      <div role="status" className="space-y-6">
        <span className="sr-only">Loading the dashboard…</span>
        <div aria-hidden="true" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
        <div aria-hidden="true" className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="h-96 animate-pulse rounded-2xl border border-line bg-white" />
          <div className="h-96 animate-pulse rounded-2xl border border-line bg-white" />
        </div>
      </div>
    )
  } else if (result.error) {
    content = (
      <div className="space-y-4">
        <FormAlert>We could not load the dashboard. Check your connection and try again.</FormAlert>
        <button type="button" onClick={() => setAttempt(attempt + 1)} className="button-secondary">
          Try again
        </button>
      </div>
    )
  } else {
    content = <DashboardContent dashboard={result.data} />
  }

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">Dashboard</h1>
        <p className="mt-1 text-slate-600">Benefits of AI adoption across the company.</p>
        <div className="mt-6">{content}</div>
      </div>
    </main>
  )
}

function EmptyNote({ children }) {
  return <p className="rounded-lg bg-ice px-4 py-6 text-center text-slate-600">{children}</p>
}

function DashboardContent({ dashboard }) {
  const hasUseCases = dashboard.totalUseCases > 0
  const hasInUse = dashboard.inUseCount > 0
  const noInUse = hasUseCases ? 'No use cases are in use yet.' : 'No use cases yet.'

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          icon={ClockIcon}
          label="Hours saved per week"
          value={shortHours(dashboard.totalHours)}
          note="Status In use only"
        />
        <KpiCard
          icon={ClipboardCheckIcon}
          label="Use cases in use"
          value={dashboard.inUseCount}
          note={`of ${pluralize(dashboard.totalUseCases, 'use case')} logged`}
        />
        <KpiCard
          icon={BarChartIcon}
          label="All use cases"
          value={dashboard.totalUseCases}
          note="Every status"
        />
        <KpiCard
          icon={BuildingIcon}
          label="Departments using AI"
          value={`${dashboard.departmentsUsingAi} of ${dashboard.departmentCount}`}
          note="With at least one use case in use"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <DashboardCard
          id="department-hours"
          title="Weekly hours saved by department"
          description="Status In use only, by the department stored on each use case."
        >
          {hasInUse ? (
            <BarList
              caption="Weekly hours saved by department"
              labelHeader="Department"
              valueHeader="Hours saved per week"
              items={dashboard.departmentHours.map((row) => ({
                key: row.id,
                label: row.name,
                value: row.hours,
                valueLabel: shortHours(row.hours),
              }))}
            />
          ) : (
            <EmptyNote>{noInUse}</EmptyNote>
          )}
        </DashboardCard>

        <DashboardCard
          id="status-counts"
          title="Use cases by status"
          description="Every use case, whatever its status."
        >
          {hasUseCases ? (
            <StatusDonut items={dashboard.statusCounts} />
          ) : (
            <EmptyNote>No use cases yet.</EmptyNote>
          )}
        </DashboardCard>
      </div>

      <DashboardCard
        id="ai-tools"
        title="Most used AI tools"
        description="Status In use only, ranked by number of use cases, with their weekly hours saved. Ideas, tests, and rejected proposals are not counted."
      >
        {hasInUse ? (
          <BarList
            caption="Most used AI tools"
            columns="sm:grid-cols-[minmax(8rem,11rem)_1fr_9.5rem]"
            labelHeader="AI tool"
            valueHeader="In use use cases and hours saved per week"
            items={dashboard.tools.map((tool) => ({
              key: tool.tool,
              prefix: tool.rank,
              label: tool.tool,
              value: tool.count,
              valueLabel:
                tool.count > 0
                  ? `${pluralize(tool.count, 'use case')} · ${shortHours(tool.hours)}`
                  : '0 use cases',
            }))}
          />
        ) : (
          <EmptyNote>{noInUse}</EmptyNote>
        )}
      </DashboardCard>
    </div>
  )
}
