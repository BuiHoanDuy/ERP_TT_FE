import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { FunctionMenuItem } from "@/types/menu";

interface MenuState {
  openLevel1Items: string[];
  openLevel2Items: string[];
  selectedLevel2: string | null;
  selectedLevel3: string | null;
  level3Items: FunctionMenuItem[];
}

const initialState: MenuState = {
  openLevel1Items: [],
  openLevel2Items: [],
  selectedLevel2: null,
  selectedLevel3: null,
  level3Items: [],
};

const menuSlice = createSlice({
  name: "menu",
  initialState,
  reducers: {
    setOpenLevel1Items(state, action: PayloadAction<string[]>) {
      state.openLevel1Items = action.payload;
    },
    setOpenLevel2Items(state, action: PayloadAction<string[]>) {
      state.openLevel2Items = action.payload;
    },
    setSelectedLevel2(state, action: PayloadAction<string | null>) {
      state.selectedLevel2 = action.payload;
    },
    setSelectedLevel3(state, action: PayloadAction<string | null>) {
      state.selectedLevel3 = action.payload;
    },
    setLevel3Items(state, action: PayloadAction<FunctionMenuItem[]>) {
      state.level3Items = action.payload;
    },
  },
});

export const {
  setOpenLevel1Items,
  setOpenLevel2Items,
  setSelectedLevel2,
  setSelectedLevel3,
  setLevel3Items,
} = menuSlice.actions;

export default menuSlice.reducer;
