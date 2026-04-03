import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserNameState {
  userNames: Record<string, string>;
}

const initialState: UserNameState = {
  userNames: {},
};

const userNameSlice = createSlice({
  name: "userName",
  initialState,
  reducers: {
    setUserNames: (state, action: PayloadAction<Record<string, string>>) => {
      state.userNames = { ...state.userNames, ...action.payload };
    },
    setUserName: (
      state,
      action: PayloadAction<{ id: string; name: string }>
    ) => {
      const { id, name } = action.payload;
      state.userNames[id] = name;
    },
    clearUserNames: (state) => {
      state.userNames = {};
    },
  },
});

export const { setUserNames, setUserName, clearUserNames } =
  userNameSlice.actions;
export default userNameSlice.reducer;
