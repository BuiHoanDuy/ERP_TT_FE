import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CustomerGroupDetailData {
  displayAs: Record<string, string>;
}

const initialCustomerGroupDetailData: CustomerGroupDetailData = {
  displayAs: {},
};

const customerGroupFormSlice = createSlice({
  name: "customerGroupForm",
  initialState: initialCustomerGroupDetailData,
  reducers: {
    setDisplayAs: (state, action: PayloadAction<Record<string, string>>) => {
      state.displayAs = { ...state.displayAs, ...action.payload };
    },
    setDisplayAsById: (
      state,
      action: PayloadAction<{ id: string; name: string }>
    ) => {
      const { id, name } = action.payload;
      if (id && name) {
        state.displayAs[id] = name;
      }
    },
    clearDisplayAs: (state) => {
      state.displayAs = {};
    },
  },
});

export const { setDisplayAs, setDisplayAsById, clearDisplayAs } =
  customerGroupFormSlice.actions;
export default customerGroupFormSlice.reducer;
