import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { readLegacySession, signIn, signInError, type Session } from './auth'

type AuthState = {
  session: Session | null
  status: 'idle' | 'pending' | 'fulfilled' | 'rejected'
  error: string | null
}

type Credentials = { email: string; password: string }

export const requestSignIn = createAsyncThunk<
  Session,
  Credentials,
  { state: { auth: AuthState }; rejectValue: string }
>(
  'auth/signIn',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      return await signIn(email, password)
    } catch (error) {
      return rejectWithValue(signInError(error))
    }
  },
  {
    condition: (_, { getState }) => {
      const { session, status } = getState().auth
      return !session && status !== 'pending'
    },
  },
)

function initialState(): AuthState {
  return { session: readLegacySession(), status: 'idle', error: null }
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    registered: (_, action: PayloadAction<Session>): AuthState => ({ session: action.payload, status: 'fulfilled', error: null }),
    signedOut: (): AuthState => ({ session: null, status: 'idle', error: null }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(requestSignIn.pending, (state) => {
        state.status = 'pending'
        state.error = null
      })
      .addCase(requestSignIn.fulfilled, (state, action) => {
        state.status = 'fulfilled'
        state.session = action.payload
      })
      .addCase(requestSignIn.rejected, (state, action) => {
        state.status = 'rejected'
        state.error = action.payload ?? 'Sign-in failed. Please try again.'
      })
  },
})

export const { registered, signedOut } = authSlice.actions
export const authReducer = authSlice.reducer
