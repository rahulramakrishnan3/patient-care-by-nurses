import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../../shared/services/api.js";
import { authService } from "./authService.js";

async function loadDoctorUsers(user) {
  if (user.role !== "Doctor") return [];
  try {
    return (await apiRequest("/users")).users;
  } catch (error) {
    if (error.status === 401) throw error;
    return [];
  }
}

export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    const savedSession = authService.getSession();
    if (!savedSession?.token) return { session: null, users: [] };

    try {
      const { user } = await apiRequest("/auth/me");
      const users = await loadDoctorUsers(user);
      const session = { ...savedSession, user };
      authService.saveSession(session);
      return { session, users };
    } catch (error) {
      if (error.status === 401) {
        authService.logout();
        return { session: null, users: [] };
      }
      return rejectWithValue(error.message);
    }
  },
  {
    condition: (_, { getState }) =>
      !getState().auth.initialized && !getState().auth.isInitializing,
  },
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const session = await authService.login(credentials);
      return { session, users: await loadDoctorUsers(session.user) };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const signupUser = createAsyncThunk(
  "auth/signup",
  async (payload, { rejectWithValue }) => {
    try {
      const session = await authService.signup(payload);
      return { session, users: await loadDoctorUsers(session.user) };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    error: "",
    initialized: false,
    initializationError: "",
    isInitializing: false,
    isLoading: false,
    session: authService.getSession(),
    users: [],
  },
  reducers: {
    authLoggedOut(state) {
      state.session = null;
      state.users = [];
      state.error = "";
    },
    clearAuthError(state) {
      state.error = "";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isInitializing = false;
        state.initialized = true;
        state.initializationError = "";
        state.session = action.payload.session;
        state.users = action.payload.users;
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.isInitializing = false;
        state.initialized = true;
        state.initializationError = action.payload || action.error.message;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.session = action.payload.session;
        state.users = action.payload.users;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(signupUser.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.session = action.payload.session;
        state.users = action.payload.users;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { authLoggedOut, clearAuthError } = authSlice.actions;

export function logoutUser() {
  return (dispatch) => {
    authService.logout();
    dispatch(authLoggedOut());
  };
}

export default authSlice.reducer;
