import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import FormAlert from '../components/FormAlert.jsx'
import FormField from '../components/FormField.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/authContext.js'
import { describedBy } from '../lib/a11y.js'
import { fetchDepartments } from '../lib/departments.js'
import {
  AI_TOOLS,
  createUseCase,
  getMyUseCase,
  updateUseCase,
  errorMessageForUseCase,
} from '../lib/useCases.js'
import { isBlank, parseHours } from '../lib/validation.js'

// One page for creating (/app/new) and editing (/app/:id/edit) a use case.
// It loads the departments and, when editing, the use case, then shows the form.
export default function UseCaseFormPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState({ key: null })
  const key = `${id ?? 'new'}:${attempt}`

  useEffect(() => {
    let ignore = false
    Promise.all([fetchDepartments(), id ? getMyUseCase(id, user.id) : null]).then(
      ([departments, useCase]) => {
        if (ignore) return
        setLoaded({
          key,
          departments: departments.data ?? [],
          useCase: useCase?.data ?? null,
          error: departments.error ?? useCase?.error ?? null,
        })
      },
    )
    return () => {
      ignore = true
    }
  }, [id, user.id, key])

  if (loaded.key !== key) return <LoadingScreen />

  if (loaded.error) {
    return (
      <PageShell title={id ? 'Edit use case' : 'Log a use case'}>
        <FormAlert>We could not load the form. Check your connection and try again.</FormAlert>
        <button
          type="button"
          onClick={() => setAttempt(attempt + 1)}
          className="button-secondary mt-4"
        >
          Try again
        </button>
      </PageShell>
    )
  }

  if (id && !loaded.useCase) {
    return (
      <PageShell title="Use case not found">
        <p>This use case does not exist, or it belongs to someone else.</p>
      </PageShell>
    )
  }

  return <UseCaseForm key={key} useCase={loaded.useCase} departments={loaded.departments} />
}

function PageShell({ title, subtitle, children }) {
  return (
    <main className="flex-1">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-10">
        <Link to="/app" className="link">
          ← Back to my use cases
        </Link>
        <div className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  )
}

function UseCaseForm({ useCase, departments }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const isEdit = useCase !== null

  // New use cases start with the profile's department; edits keep the saved one (DEC-002).
  const [form, setForm] = useState({
    title: useCase?.title ?? '',
    problem: useCase?.problem ?? '',
    aiTool: useCase?.ai_tool ?? '',
    departmentId: useCase?.department_id ?? profile.department_id ?? '',
    hours: useCase ? String(useCase.hours_saved_per_week) : '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function control(field, id, hint) {
    return {
      id,
      value: form[field],
      onChange: (event) => setForm({ ...form, [field]: event.target.value }),
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': describedBy(id, { hint, error: errors[field] }),
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const hours = parseHours(form.hours)
    const newErrors = {
      title: isBlank(form.title) ? 'Enter a title.' : null,
      problem: isBlank(form.problem) ? 'Describe the problem it solves.' : null,
      aiTool: form.aiTool === '' ? 'Select the AI tool.' : null,
      departmentId: form.departmentId === '' ? 'Select a department.' : null,
      hours: hours.error ?? null,
    }
    setErrors(newErrors)
    setFormError('')

    const firstInvalid = ['title', 'problem', 'ai-tool', 'department', 'hours'].find(
      (_id, index) => Object.values(newErrors)[index],
    )
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    const values = {
      title: form.title.trim(),
      problem: form.problem.trim(),
      ai_tool: form.aiTool,
      department_id: form.departmentId,
      hours_saved_per_week: hours.hours,
    }

    setIsSubmitting(true)
    const { error } = isEdit
      ? await updateUseCase(useCase.id, values)
      : await createUseCase(values)
    if (error) {
      setIsSubmitting(false)
      setFormError(errorMessageForUseCase(error))
      return
    }
    navigate('/app', { state: { notice: isEdit ? 'Changes saved.' : 'Use case saved.' } })
  }

  return (
    <PageShell
      title={isEdit ? 'Edit use case' : 'Log a use case'}
      subtitle={
        isEdit
          ? 'Editing does not change the status.'
          : 'New use cases start with the status Idea.'
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>

        <FormField id="title" label="Title" error={errors.title}>
          <input type="text" className="input" {...control('title', 'title')} />
        </FormField>

        <FormField id="problem" label="Problem it solves" error={errors.problem}>
          <textarea rows={5} className="input" {...control('problem', 'problem')} />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="ai-tool" label="AI tool" error={errors.aiTool}>
            <select className="input" {...control('aiTool', 'ai-tool')}>
              <option value="">Select a tool</option>
              {AI_TOOLS.map((tool) => (
                <option key={tool} value={tool}>
                  {tool}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="department" label="Department" error={errors.departmentId}>
            <select className="input" {...control('departmentId', 'department')}>
              <option value="">Select a department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          id="hours"
          label="Hours saved per week"
          hint="Zero or more. Decimals are allowed, for example 2.5."
          error={errors.hours}
        >
          <input
            type="text"
            inputMode="decimal"
            className="input sm:max-w-48"
            {...control('hours', 'hours', true)}
          />
        </FormField>

        {isEdit && (
          <section
            aria-labelledby="review-heading"
            className="rounded-lg border border-line bg-ice px-4 py-4"
          >
            <h2 id="review-heading" className="font-semibold">
              Manager review
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">Only managers can change these.</p>
            <dl className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <dt className="font-medium">Status:</dt>
                <dd>
                  <StatusBadge status={useCase.status} />
                </dd>
              </div>
              <div>
                <dt className="font-medium">Manager comment:</dt>
                <dd className="break-words whitespace-pre-line text-slate-700">
                  {useCase.manager_comment ?? 'No manager comment yet.'}
                </dd>
              </div>
            </dl>
          </section>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link to="/app" className="button-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={isSubmitting} className="button-primary">
            {isSubmitting ? 'Saving…' : 'Save use case'}
          </button>
        </div>
      </form>
    </PageShell>
  )
}
