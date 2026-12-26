import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../features/auth/useAuth.js";
import { RoleBadge } from "../../shared/components/Badge.jsx";
import { NAV_ITEMS, ROUTES } from "../../shared/constants/routes.js";
import { useCareData } from "../../features/careLogs/useCareData.js";
import { navigateTo } from "../hashRouter.js";
import { useSelector } from "react-redux";
import { selectSupplyItemCount } from "../../features/careSupplies/careSuppliesSlice.js";

function DashboardLayout({ activeRoute, children }) {
  const { user, logout } = useAuth();
  const { error } = useCareData();
  const basketCount = useSelector(selectSupplyItemCount);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const closeOnOutsidePointer = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen]);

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
          <div className="topbar__actions">
            <div className="topbar__user">
              <span>{user.name}</span>
              <RoleBadge role={user.role} />
            </div>
            <a className="button button--secondary topbar__basket" href={`#${ROUTES.supplies}`}>
              Basket ({basketCount})
            </a>
            <button
              className="button button--ghost topbar__logout"
              onClick={handleLogout}
            >
              Log out
            </button>
            <div className="topbar__menu" ref={menuRef}>
              <button
                aria-controls="mobile-route-menu"
                aria-expanded={isMenuOpen}
                aria-label={isMenuOpen ? "Close page menu" : "Open page menu"}
                className="topbar__menu-button"
                onClick={() => setIsMenuOpen((open) => !open)}
                type="button"
              >
                &#8942;
              </button>
              {isMenuOpen && (
                <nav
                  aria-label="Mobile navigation"
                  className="mobile-nav"
                  id="mobile-route-menu"
                >
                  {visibleNavItems.map((item) => (
                    <a
                      aria-current={
                        activeRoute === item.path ? "page" : undefined
                      }
                      className="mobile-nav__link"
                      href={`#${item.path}`}
                      key={item.path}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="nav-link__icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </a>
                  ))}
                </nav>
              )}
            </div>
          </div>
        </header>
        <main className="content-shell">
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
