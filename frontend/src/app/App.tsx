import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AccountPage } from '../features/dashboard/AccountPage'
import { TaskList } from '../features/tasks/TaskList'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { SignInPage } from '../features/auth/SignInPage'
import { authenticatedApi, bearerToken, revokeSession } from '../features/auth/auth'
import { signedOut } from '../features/auth/authSlice'
import { persistor, store, useAppDispatch, useAppSelector } from './store'

function App() {
  const session = useAppSelector((state) => state.auth.session)
  const dispatch = useAppDispatch()
  const token = session?.access_token

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()
    void authenticatedApi.get('/user', {
      headers: { Authorization: bearerToken(token) },
      signal: controller.signal,
    }).catch(() => {
      // The API interceptor handles unauthorized responses. Transient failures preserve the session.
    })

    return () => controller.abort()
  }, [token])

  async function signOut() {
    if (!token) return

    await revokeSession(token)

    if (store.getState().auth.session?.access_token === token) {
      dispatch(signedOut())
      await persistor.flush()
    }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={session ? <Navigate to="/dashboard" replace /> : <SignInPage key="register" registering />} />
        <Route
          path="/sign-in"
          element={session ? <Navigate to="/dashboard" replace /> : <SignInPage />}
        />
        <Route
          path="/dashboard"
          element={session
            ? <DashboardPage user={session.user} />
            : <Navigate to="/sign-in" replace />
          }
        >
          <Route index element={session && <TaskList key={session.access_token} token={session.access_token} />} />
          <Route path="account" element={session && <AccountPage user={session.user} onSignOut={signOut} />} />
        </Route>
        <Route path="*" element={<Navigate to={session ? '/dashboard' : '/sign-in'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
