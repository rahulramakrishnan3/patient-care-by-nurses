import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { store } from "../../app/store.js";
import { initializeAuth, logoutUser } from "./authSlice.js";

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeAuth());

    const handleUnauthorized = (event) => {
      const expiredToken = event.detail?.token;
      if (expiredToken && store.getState().auth.session?.token === expiredToken) {
        dispatch(logoutUser());
      }
    };

    window.addEventListener("patient-care:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("patient-care:unauthorized", handleUnauthorized);
    };
  }, [dispatch]);

  return children;
}

export default AuthBootstrap;
