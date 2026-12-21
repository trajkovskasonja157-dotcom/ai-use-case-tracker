// Public demo manager login for evaluators. The values come from the
// VITE_DEMO_MANAGER_EMAIL and VITE_DEMO_MANAGER_PASSWORD variables (.env and
// Netlify), never from the code. Without both values, no demo login is shown.
const email = import.meta.env.VITE_DEMO_MANAGER_EMAIL?.trim() ?? ''
const password = import.meta.env.VITE_DEMO_MANAGER_PASSWORD ?? ''

export const demoManagerLogin = email && password ? { email, password } : null
