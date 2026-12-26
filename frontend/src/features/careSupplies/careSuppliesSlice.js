import { createSlice } from "@reduxjs/toolkit";
import { authLoggedOut } from "../auth/authSlice.js";

const initialState = {
  items: [],
  patientId: "",
};

const careSuppliesSlice = createSlice({
  name: "careSupplies",
  initialState,
  reducers: {
    addSupply(state, action) {
      const existing = state.items.find(
        (item) => item.supplyId === action.payload.supplyId,
      );
      if (existing) existing.quantity += 1;
      else state.items.push({ supplyId: action.payload.supplyId, quantity: 1 });
    },
    removeSupply(state, action) {
      state.items = state.items.filter((item) => item.supplyId !== action.payload);
    },
    setSupplyQuantity(state, action) {
      const { supplyId, quantity } = action.payload;
      const item = state.items.find((entry) => entry.supplyId === supplyId);
      if (!item) return;
      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.supplyId !== supplyId);
      } else {
        item.quantity = quantity;
      }
    },
    setSupplyPatient(state, action) {
      state.patientId = action.payload;
    },
    clearSupplyBasket() {
      return initialState;
    },
  },
  extraReducers(builder) {
    builder.addCase(authLoggedOut, () => initialState);
  },
});

export const {
  addSupply,
  clearSupplyBasket,
  removeSupply,
  setSupplyPatient,
  setSupplyQuantity,
} = careSuppliesSlice.actions;

export const selectSupplyBasket = (state) => state.careSupplies;
export const selectSupplyItemCount = (state) =>
  state.careSupplies.items.reduce((total, item) => total + item.quantity, 0);

export default careSuppliesSlice.reducer;
