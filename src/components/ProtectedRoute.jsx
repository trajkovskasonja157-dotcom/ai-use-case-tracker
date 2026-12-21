import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/authContext.js'
import AuthCard from './AuthCard.jsx'
import LoadingScreen from './LoadingScreen.jsx'

// Pages for logged-in users. Visitors go to the login page and return here
// after they sign in.
export default function ProtectedRoute() {
  const { session, profile, isLoading, signOut } = useAuth()
  const location = useLocation()

  if (isLoading) return <LoadingScreen />

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!profile) {
    return (
      <AuthCard
        title="We could not load your profile"
        subtitle="Please sign in again. If the problem continues, contact your administrator."
      >
        <button type="button" onClick={signOut} className="button-primary w-full">
          Sign out
        </button>
      </AuthCard>
    )
  }

  return <Outlet />
}
