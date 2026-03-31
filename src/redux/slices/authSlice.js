import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import authService from '@services/authService';
import {saveTokens, clearTokens, saveUser} from '@utils/storage';

export const loginUser = createAsyncThunk('auth/login', async (credentials, {rejectWithValue}) => {
  try {
    const res = await authService.login(credentials);
    const {tokens, account} = res.data.data;
    await saveTokens(tokens.accessToken, tokens.refreshToken);
    await saveUser(account);
    return {tokens, user: account};
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Login failed');
  }
});

export const registerUser = createAsyncThunk('auth/register', async (data, {rejectWithValue}) => {
  try {
    const res = await authService.register(data);
    const {tokens, account} = res.data.data;
    await saveTokens(tokens.accessToken, tokens.refreshToken);
    await saveUser(account);
    return {tokens, user: account};
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Registration failed');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, {rejectWithValue}) => {
  try {
    await authService.logout();
  } catch {}
  await clearTokens();
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, {rejectWithValue}) => {
  try {
    const res = await authService.getMe();
    return res.data.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Failed to fetch profile');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    loading: false,
    error: null,
    initialized: false,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
    },
    setInitialized: (state) => {
      state.initialized = true;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action) => {
      state.user = {...state.user, ...action.payload};
    },
  },
  extraReducers: (builder) => {
    // Login
    builder.addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; });
    builder.addCase(loginUser.fulfilled, (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
      s.accessToken = a.payload.tokens.accessToken;
      s.isAuthenticated = true;
    });
    builder.addCase(loginUser.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    // Register
    builder.addCase(registerUser.pending, (s) => { s.loading = true; s.error = null; });
    builder.addCase(registerUser.fulfilled, (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
      s.accessToken = a.payload.tokens.accessToken;
      s.isAuthenticated = true;
    });
    builder.addCase(registerUser.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    // Logout
    builder.addCase(logoutUser.fulfilled, (s) => {
      s.user = null; s.accessToken = null; s.isAuthenticated = false;
    });

    // Fetch Me
    builder.addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload; });
  },
});

export const {setCredentials, clearCredentials, setInitialized, clearError, updateUser} = authSlice.actions;
export default authSlice.reducer;
