import { configureStore } from '@reduxjs/toolkit'
import { isAxiosError } from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import {
  FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer, persistStore,
} from 'redux-persist'
import { authenticatedApi, bearerToken, clearLegacySession } from '../features/auth/auth'
import { authReducer, signedOut } from '../features/auth/authSlice'

const sessionStorageAdapter = {
  async getItem(key: string) {
    return sessionStorage.getItem(key)
  },
  async setItem(key: string, value: string) {
    sessionStorage.setItem(key, value)
  },
  async removeItem(key: string) {
    sessionStorage.removeItem(key)
  },
}

export const store = configureStore({
  reducer: {
    auth: persistReducer({
      key: 'auth',
      storage: sessionStorageAdapter,
      whitelist: ['session'],
    }, authReducer),
  },
  // Sign-in actions carry credentials in thunk metadata and the token in the response.
  devTools: false,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    serializableCheck: {
      ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
    },
  }),
})

export const persistor = persistStore(store, undefined, () => {
  queueMicrotask(() => {
    void persistor.flush().then(clearLegacySession)
  })
})

authenticatedApi.interceptors.response.use(undefined, (error: unknown) => {
  const session = store.getState().auth.session

  if (session && isAxiosError(error) && error.response?.status === 401 &&
    error.config?.headers.get('Authorization') === bearerToken(session.access_token)) {
    store.dispatch(signedOut())
    void persistor.flush()
  }

  return Promise.reject(error)
})

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>()
