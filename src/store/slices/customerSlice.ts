import { Customer } from "@/types/customer";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CustomerState {
  customer: Customer[];
  rankListTitle: string;
}

const initialState: CustomerState = {
  customer: [],
  rankListTitle: "",
};

const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    setCustomers: (state, action: PayloadAction<Customer[]>) => {
      state.customer = action.payload;
    },
  },
});

export const { setCustomers } = customerSlice.actions;
export default customerSlice.reducer;
