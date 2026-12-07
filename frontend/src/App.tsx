import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { DashboardPage } from './DashboardPage'
import { SignInPage } from './SignInPage'
import { signedOut } from './authSlice'
import { persistor, useAppDispatch, useAppSelector } from './store'

function App() {
  const session = useAppSelector((state) => state.auth.session)
  const dispatch = useAppDispatch()

  function signOut() {
    dispatch(signedOut())
    void persistor.flush()
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/sign-in"
          element={session ? <Navigate to="/dashboard" replace /> : <SignInPage />}
        />
        <Route
          path="/dashboard"
          element={session
            ? <DashboardPage user={session.user} onSignOut={signOut} />
            : <Navigate to="/sign-in" replace />
          }
        />
        <Route path="*" element={<Navigate to={session ? '/dashboard' : '/sign-in'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
