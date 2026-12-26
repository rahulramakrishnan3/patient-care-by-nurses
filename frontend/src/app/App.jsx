import { Provider } from "react-redux";
import AuthBootstrap from "../features/auth/AuthBootstrap.jsx";
import { CareDataProvider } from "../features/careLogs/CareDataContext.jsx";
import { AppRoutes } from "./routes.jsx";
import { store } from "./store.js";

function App() {
  return (
    <Provider store={store}>
      <AuthBootstrap>
        <CareDataProvider>
          <AppRoutes />
        </CareDataProvider>
      </AuthBootstrap>
    </Provider>
  );
}

export default App;
