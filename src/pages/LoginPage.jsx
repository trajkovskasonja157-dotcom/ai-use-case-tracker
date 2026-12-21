import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import AuthCard from '../components/AuthCard.jsx'
import DemoLoginCard from '../components/DemoLoginCard.jsx'
import FormAlert from '../components/FormAlert.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/authContext.js'
import { describedBy } from '../lib/a11y.js'
import { demoManagerLogin } from '../lib/demo.js'
import { validateEmail } from '../lib/validation.js'

export default function LoginPage() {
  const { signIn } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitRef = useRef(null)

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value })
  }

  // Fills in the demo manager login. The user still presses Sign in.
  function fillDemoLogin() {
    setForm({ email: demoManagerLogin.email, password: demoManagerLogin.password })
    setErrors({})
    setFormError('')
    submitRef.current?.focus()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = {
      email: validateEmail(form.email),
      password: form.password === '' ? 'Enter your password.' : null,
    }
    setErrors(newErrors)
    setFormError('')
    if (Object.values(newErrors).some(Boolean)) return

    setIsSubmitting(true)
    const { error } = await signIn(form)
    setIsSubmitting(false)

    // On success the session changes and the app opens the requested page.
    if (error) {
      setFormError(
        error.code === 'invalid_credentials'
          ? 'Incorrect email or password.'
          : 'We could not sign you in. Please try again.',
      )
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Welcome back to AI Use-Case Tracker.">
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>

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

        <FormField id="password" label="Password" error={errors.password}>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={update('password')}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={describedBy('password', { error: errors.password })}
            className="input"
          />
        </FormField>

        <button
          ref={submitRef}
          type="submit"
          disabled={isSubmitting}
          className="button-primary w-full"
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      {demoManagerLogin && <DemoLoginCard login={demoManagerLogin} onUse={fillDemoLogin} />}

      <p className="mt-6 text-center text-slate-600">
        New here?{' '}
        <Link to="/signup" state={location.state} className="link">
          Create an account
        </Link>
      </p>
    </AuthCard>
  )
}
