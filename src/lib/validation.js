export const MIN_PASSWORD_LENGTH = 8

// Supabase Auth ignores password characters after 72 bytes.
const MAX_PASSWORD_BYTES = 72

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isBlank(value) {
  return value.trim() === ''
}

export function validateEmail(email) {
  if (isBlank(email)) return 'Enter your email address.'
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.'
  return null
}

export function validateNewPassword(password) {
  if (password === '') return 'Enter a password.'
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return 'Use a shorter password.'
  }
  return null
}
