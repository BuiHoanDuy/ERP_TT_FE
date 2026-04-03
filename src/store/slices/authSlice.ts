import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User } from "@/types/user";
import type { MeEmployee, MeResponse } from "@/store/features/auth/authApi";

interface AuthState {
  user: User | null;
  employee?: MeEmployee | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: AuthState = {
  user: null,
  employee: null,
  isAuthenticated: false,
  isLoading: false,
};

type SetUserPayload =
  | User
  | null
  | (MeResponse | { user: User | null; employee?: MeEmployee | null });

function isEnvelope(
  payload: SetUserPayload
): payload is MeResponse | { user: User | null; employee?: MeEmployee | null } {
  return (
    typeof payload === "object" &&
    payload !== null &&
    ("user" in payload || "employee" in payload)
  );
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<SetUserPayload>) => {
      const payload = action.payload;
      if (isEnvelope(payload)) {
        state.user = payload.user ?? null;
        state.employee = payload.employee ?? null;
        state.isAuthenticated = !!payload.user;
      } else {
        state.user = payload as User | null;
        state.isAuthenticated = !!(payload as User | null);
      }
    },
    setEmployee: (state, action: PayloadAction<MeEmployee | null>) => {
      state.employee = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.employee = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setUser, setEmployee, setLoading, logout } = authSlice.actions;
export default authSlice.reducer;
