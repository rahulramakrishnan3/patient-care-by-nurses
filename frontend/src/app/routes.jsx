import { useEffect, useState } from "react";
import LoginPage from "../features/auth/pages/LoginPage.jsx";
import SignupPage from "../features/auth/pages/SignupPage.jsx";
import { useAuth } from "../features/auth/useAuth.js";
import CareLogEntryPage from "../features/careLogs/pages/CareLogEntryPage.jsx";
import HistoryPage from "../features/careLogs/pages/HistoryPage.jsx";
import PatientDashboard from "../features/patients/pages/PatientDashboard.jsx";
import PatientDetailPage from "../features/patients/pages/PatientDetailPage.jsx";
import PatientManagementPage from "../features/patients/pages/PatientManagementPage.jsx";
import CareSuppliesPage from "../features/careSupplies/pages/CareSuppliesPage.jsx";
import AccessDenied from "../shared/components/AccessDenied.jsx";
import RoleGate from "../shared/components/RoleGate.jsx";
import { ROLES } from "../shared/constants/roles.js";
import { ROUTES } from "../shared/constants/routes.js";
import NotFoundPage from "../shared/components/NotFoundPage.jsx";
import { getCurrentRoute, navigateTo } from "./hashRouter.js";
import AuthLayout from "./layouts/AuthLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";

const authRoutes = [ROUTES.login, ROUTES.signup];

function getPageTitle(route) {
  const titles = {
    [ROUTES.login]: "Log in",
    [ROUTES.signup]: "Sign up",
    [ROUTES.dashboard]: "Patient dashboard",
    [ROUTES.patients]: "Patient management",
    [ROUTES.logEntry]: "Care log entry",
    [ROUTES.history]: "Care history",
    [ROUTES.supplies]: "Care supplies",
  };

  if (matchPatientDetailRoute(route) !== null) return "Patient details";
  if (!route) return "Patient Care";
  return titles[route] ?? "Page not found";
}

function matchPatientDetailRoute(route) {
  const match = route.match(/^\/patients\/([^/]+)$/);
  if (!match) return null;

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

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
  const pageTitle = getPageTitle(route);

  useEffect(() => {
    document.title = `${pageTitle} | Patient Care`;
  }, [pageTitle]);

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
    [ROUTES.supplies]: <CareSuppliesPage />,
  };

  const patientId = matchPatientDetailRoute(route);
  if (patientId !== null) {
    return (
      <DashboardLayout activeRoute={ROUTES.patients}>
        <PatientDetailPage patientId={patientId} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeRoute={route}>
      {routes[route] || <NotFoundPage />}
    </DashboardLayout>
  );
}
