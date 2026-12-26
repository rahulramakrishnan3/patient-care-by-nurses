import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import careSuppliesReducer from "../features/careSupplies/careSuppliesSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    careSupplies: careSuppliesReducer,
  },
});
