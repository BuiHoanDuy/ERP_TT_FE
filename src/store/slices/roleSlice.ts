import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface RoleNameState {
  roleNames: Record<string, string>;
}

const initialState: RoleNameState = {
  roleNames: {},
};

const roleNameSlice = createSlice({
  name: "roleName",
  initialState,
  reducers: {
    setRoleNames: (state, action: PayloadAction<Record<string, string>>) => {
      state.roleNames = { ...state.roleNames, ...action.payload };
    },
    setRoleName: (
      state,
      action: PayloadAction<{ id: string; name: string }>
    ) => {
      const { id, name } = action.payload;
      state.roleNames[id] = name;
    },
    clearRoleNames: (state) => {
      state.roleNames = {};
    },
  },
});

export const { setRoleNames, setRoleName, clearRoleNames } =
  roleNameSlice.actions;
export default roleNameSlice.reducer;
