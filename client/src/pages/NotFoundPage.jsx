import { Link } from "react-router-dom";

import EmptyState from "../components/EmptyState.jsx";

const NotFoundPage = () => (
  <section className="section">
    <EmptyState
      title="Page not found"
      description="The page you requested does not exist."
      action={
        <Link className="primary-button" to="/">
          Go home
        </Link>
      }
    />
  </section>
);

export default NotFoundPage;
