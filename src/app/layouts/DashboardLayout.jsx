import { useAuth } from "../../features/auth/useAuth.js";
import { RoleBadge } from "../../shared/components/Badge.jsx";
import { NAV_ITEMS, ROUTES } from "../../shared/constants/routes.js";
import { navigateTo } from "../hashRouter.js";

function DashboardLayout({ activeRoute, children }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigateTo(ROUTES.login);
  };

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="sidebar__brand" href={`#${ROUTES.dashboard}`}>
          <span className="brand-mark__symbol">PC</span>
          <span>Patient Care</span>
        </a>

        <nav className="sidebar__nav" aria-label="Primary navigation">
          {visibleNavItems.map((item) => (
            <a
              aria-current={activeRoute === item.path ? "page" : undefined}
              className="nav-link"
              href={`#${item.path}`}
              key={item.path}
            >
              <span className="nav-link__icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="sidebar__profile">
          <RoleBadge role={user.role} />
          <strong>{user.name}</strong>
          <span>{user.email}</span>
          <button className="button button--ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <a className="topbar__brand" href={`#${ROUTES.dashboard}`}>
            Patient Care
          </a>
          <div className="topbar__user">
            <span>{user.name}</span>
            <RoleBadge role={user.role} />
          </div>
        </header>
        <main className="content-shell">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
