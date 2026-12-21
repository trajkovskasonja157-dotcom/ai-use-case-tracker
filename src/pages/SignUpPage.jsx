import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import AuthCard from '../components/AuthCard.jsx'
import FormAlert from '../components/FormAlert.jsx'
import FormField from '../components/FormField.jsx'
import { AlertCircleIcon } from '../components/icons.jsx'
import { useAuth } from '../context/authContext.js'
import { describedBy } from '../lib/a11y.js'
import { fetchDepartments } from '../lib/departments.js'
import {
  MIN_PASSWORD_LENGTH,
  isBlank,
  validateEmail,
  validateNewPassword,
} from '../lib/validation.js'

const PASSWORD_HINT = `At least ${MIN_PASSWORD_LENGTH} characters.`

function signUpErrorMessage(error) {
  switch (error.code) {
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Sign in instead.'
    case 'weak_password':
      return 'Choose a stronger password.'
    case 'email_address_invalid':
      return 'Enter a valid email address.'
    default:
      return 'We could not create your account. Check your details and try again.'
  }
}

export default function SignUpPage() {
  const { signUp } = useAuth()
  const location = useLocation()
  const [departments, setDepartments] = useState({ status: 'loading', list: [] })
  const [form, setForm] = useState({ fullName: '', departmentId: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Visitors may read department IDs and names, and nothing else.
  useEffect(() => {
    let ignore = false
    fetchDepartments().then(({ data, error }) => {
      if (ignore) return
      setDepartments(error ? { status: 'error', list: [] } : { status: 'ready', list: data })
    })
    return () => {
      ignore = true
    }
  }, [])

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = {
      fullName: isBlank(form.fullName) ? 'Enter your full name.' : null,
      departmentId: form.departmentId === '' ? 'Select your department.' : null,
      email: validateEmail(form.email),
      password: validateNewPassword(form.password),
    }
    setErrors(newErrors)
    setFormError('')
    if (Object.values(newErrors).some(Boolean)) return

    setIsSubmitting(true)
    const { data, error } = await signUp(form)
    setIsSubmitting(false)

    // On success the user is logged in and the app opens their account.
    if (error) {
      setFormError(signUpErrorMessage(error))
    } else if (!data.session) {
      setFormError('Your account was created, but you could not be signed in. Try signing in.')
    }
  }

  return (
    <AuthCard title="Create your account" subtitle="Track how AI saves you time.">
      <p
        role="note"
        className="mb-6 flex items-start gap-2 rounded-lg border border-line bg-sky-soft px-4 py-3 text-sm font-medium"
      >
        <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-royal" />
        <span>
          This is a public demo. Use fictional information only. Do not enter personal or
          confidential data.
        </span>
      </p>

      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>

        <FormField id="full-name" label="Full name" error={errors.fullName}>
          <input
            id="full-name"
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={update('fullName')}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={describedBy('full-name', { error: errors.fullName })}
            className="input"
          />
        </FormField>

        <FormField
          id="department"
          label="Department"
          error={
            errors.departmentId ??
            (departments.status === 'error'
              ? 'We could not load the departments. Refresh the page to try again.'
              : null)
          }
        >
          <select
            id="department"
            value={form.departmentId}
            onChange={update('departmentId')}
            disabled={departments.status !== 'ready'}
            aria-invalid={Boolean(errors.departmentId)}
            aria-describedby={describedBy('department', {
              error: errors.departmentId || departments.status === 'error',
            })}
            className="input"
          >
            <option value="">
              {departments.status === 'loading' ? 'Loading departments…' : 'Select your department'}
            </option>
            {departments.list.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="email" label="Email" error={errors.email}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email', { error: errors.email })}
            className="input"
          />
        </FormField>

        <FormField id="password" label="Password" hint={PASSWORD_HINT} error={errors.password}>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={update('password')}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={describedBy('password', { hint: true, error: errors.password })}
            className="input"
          />
        </FormField>

        <button type="submit" disabled={isSubmitting} className="button-primary w-full">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-slate-600">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="link">
          Sign in
        </Link>
      </p>
    </AuthCard>
  )
}
