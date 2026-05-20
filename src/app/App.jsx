import { AuthProvider } from "../features/auth/AuthContext.jsx";
import { CareDataProvider } from "../features/careLogs/CareDataContext.jsx";
import { AppRoutes } from "./routes.jsx";

function App() {
  return (
    <AuthProvider>
      <CareDataProvider>
        <AppRoutes />
      </CareDataProvider>
    </AuthProvider>
  );
}

export default App;
