import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { AuthContext } from './authContext.js'

// Keeps the logged-in user and their profile (name, department, role).
// The role is always read from the database, never from the browser.
// Checking the role here only adjusts the interface: the database enforces
// every permission.
export default function AuthProvider({ children }) {
  // undefined: still checking whether someone is logged in.
  const [session, setSession] = useState(undefined)
  const [profileResult, setProfileResult] = useState({ userId: null })

  useEffect(() => {
    // Supabase remembers the session in the browser and refreshes it.
    // The first event reports the current session.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id ?? null

  useEffect(() => {
    if (!userId) return

    let ignore = false
    supabase
      .from('profiles')
      .select('id, full_name, role, department_id, department:departments(name)')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (ignore) return
        setProfileResult({ userId, profile: error ? null : data, error })
      })

    return () => {
      ignore = true
    }
  }, [userId])

  const profileLoaded = profileResult.userId === userId
  const profile = userId && profileLoaded ? profileResult.profile : null
  const profileError = userId && profileLoaded ? profileResult.error : null
  const isLoading = session === undefined || (userId !== null && !profileLoaded)

  const signIn = useCallback(
    ({ email, password }) =>
      supabase.auth.signInWithPassword({ email: email.trim(), password }),
    [],
  )

  // The database creates the employee profile from the name and department.
  const signUp = useCallback(
    ({ fullName, departmentId, email, password }) =>
      supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim(), department_id: departmentId },
        },
      }),
    [],
  )

  // Signs out only this browser. Evaluators share the demo manager account,
  // so a global sign-out would end everyone else's session too.
  const signOut = useCallback(() => supabase.auth.signOut({ scope: 'local' }), [])

  const value = useMemo(
    () => ({
      session: session ?? null,
      user: session?.user ?? null,
      profile,
      profileError,
      isLoading,
      isManager: profile?.role === 'manager',
      signIn,
      signUp,
      signOut,
    }),
    [session, profile, profileError, isLoading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
