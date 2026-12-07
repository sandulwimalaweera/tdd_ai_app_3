import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import {
  FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer, persistStore,
} from 'redux-persist'
import { clearLegacySession } from './auth'
import { authReducer } from './authSlice'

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

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>()
