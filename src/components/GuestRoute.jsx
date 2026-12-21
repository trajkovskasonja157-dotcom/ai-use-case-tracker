import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/authContext.js'
import LoadingScreen from './LoadingScreen.jsx'

// Login and sign-up pages. Logged-in users go to the page they asked for,
// or to their account.
export default function GuestRoute() {
  const { session, isLoading } = useAuth()
  const location = useLocation()

  if (session === null) return <Outlet />
  if (isLoading) return <LoadingScreen />

  const from = location.state?.from
  const target = from ? from.pathname + from.search + from.hash : '/app'
  return <Navigate to={target} replace />
}
