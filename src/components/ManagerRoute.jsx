import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/authContext.js'

// Manager pages. Place it inside ProtectedRoute, which loads the profile first.
// The database enforces the same rule, so this only keeps employees away from
// pages that would show them nothing.
export default function ManagerRoute() {
  const { isManager } = useAuth()
  return isManager ? <Outlet /> : <Navigate to="/app" replace />
}
