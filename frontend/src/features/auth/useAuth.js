import { useDispatch, useSelector } from "react-redux";
import { loginUser, logoutUser, signupUser } from "./authSlice.js";

async function unwrapRequest(action) {
  try {
    return await action.unwrap();
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error(typeof error === "string" ? error : "The request failed.");
  }
}

export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  return {
    ...auth,
    token: auth.session?.token ?? null,
    user: auth.session?.user ?? null,
    login: (credentials) => unwrapRequest(dispatch(loginUser(credentials))),
    logout: () => dispatch(logoutUser()),
    signup: (payload) => unwrapRequest(dispatch(signupUser(payload))),
  };
}
