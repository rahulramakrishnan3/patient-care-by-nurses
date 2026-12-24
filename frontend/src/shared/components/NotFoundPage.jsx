import PageHeader from "./PageHeader.jsx";
import { ROUTES } from "../constants/routes.js";

function NotFoundPage() {
  return (
    <div className="page-stack">
      <PageHeader
        description="The page you requested does not exist or may have moved."
        eyebrow="404"
        title="Page not found"
      />
      <a className="button button--secondary" href={`#${ROUTES.dashboard}`}>
        Return to dashboard
      </a>
    </div>
  );
}

export default NotFoundPage;
