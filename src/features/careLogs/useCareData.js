import { useContext } from "react";
import { CareDataContext } from "./careDataContext.js";

export function useCareData() {
  const context = useContext(CareDataContext);

  if (!context) {
    throw new Error("useCareData must be used inside CareDataProvider.");
  }

  return context;
}
