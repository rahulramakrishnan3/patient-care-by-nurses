import { useEffect, useState } from "react";
import LoginPage from "../features/auth/pages/LoginPage.jsx";
import SignupPage from "../features/auth/pages/SignupPage.jsx";
import { useAuth } from "../features/auth/useAuth.js";
import CareLogEntryPage from "../features/careLogs/pages/CareLogEntryPage.jsx";
import HistoryPage from "../features/careLogs/pages/HistoryPage.jsx";
import PatientDashboard from "../features/patients/pages/PatientDashboard.jsx";
import PatientDetailPage from "../features/patients/pages/PatientDetailPage.jsx";
import PatientManagementPage from "../features/patients/pages/PatientManagementPage.jsx";
import AccessDenied from "../shared/components/AccessDenied.jsx";
import RoleGate from "../shared/components/RoleGate.jsx";
import { ROLES } from "../shared/constants/roles.js";
import { ROUTES } from "../shared/constants/routes.js";
import { getCurrentRoute, navigateTo } from "./hashRouter.js";
import AuthLayout from "./layouts/AuthLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";

const authRoutes = [ROUTES.login, ROUTES.signup];

function useHashRoute() {
  const [route, setRoute] = useState(getCurrentRoute);

  useEffect(() => {
    const handleHashChange = () => setRoute(getCurrentRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return route;
}

function Redirect({ to }) {
  useEffect(() => {
    navigateTo(to);
  }, [to]);

  return null;
}

export function AppRoutes() {
  const route = useHashRoute();
  const { user } = useAuth();

  if (!route) {
    return <Redirect to={user ? ROUTES.dashboard : ROUTES.login} />;
  }

  if (authRoutes.includes(route)) {
    if (user) {
      return <Redirect to={ROUTES.dashboard} />;
    }

    return (
      <AuthLayout>
        {route === ROUTES.signup ? <SignupPage /> : <LoginPage />}
      </AuthLayout>
    );
  }

  if (!user) {
    return <Redirect to={ROUTES.login} />;
  }

  const routes = {
    [ROUTES.dashboard]: <PatientDashboard />,
    [ROUTES.patients]: (
      <RoleGate
        allowedRoles={[ROLES.DOCTOR]}
        fallback={<AccessDenied allowedRole="Doctor" />}
      >
        <PatientManagementPage />
      </RoleGate>
    ),
    [ROUTES.logEntry]: <CareLogEntryPage />,
    [ROUTES.history]: <HistoryPage />,
  };

  const patientDetailMatch = route.match(/^\/patients\/([^/]+)$/);
  if (patientDetailMatch) {
    return (
      <DashboardLayout activeRoute={ROUTES.patients}>
        <PatientDetailPage
          patientId={decodeURIComponent(patientDetailMatch[1])}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeRoute={route}>
      {routes[route] || <Redirect to={ROUTES.dashboard} />}
    </DashboardLayout>
  );
}
