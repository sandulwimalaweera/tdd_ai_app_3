import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import {
  FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer, persistStore,
} from 'redux-persist'
import storageSession from 'redux-persist/lib/storage/session'
import { clearLegacySession } from './auth'
import { authReducer } from './authSlice'

export const store = configureStore({
  reducer: {
    auth: persistReducer({ key: 'auth', storage: storageSession, whitelist: ['session'] }, authReducer),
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
  void persistor.flush().then(clearLegacySession)
})

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>()
