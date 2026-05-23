import { useState } from "react";
import { navigateTo } from "../../../app/hashRouter.js";
import DemoDataHelper from "../../../shared/components/DemoDataHelper.jsx";
import { ROUTES } from "../../../shared/constants/routes.js";
import { useAuth } from "../useAuth.js";

function LoginPage() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    try {
      login(form);
      navigateTo(ROUTES.dashboard);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <p className="eyebrow">Welcome back</p>
        <h2>Login</h2>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            autoComplete="email"
            name="email"
            onChange={updateField}
            required
            type="email"
            value={form.email}
          />
        </label>

        <label>
          Password
          <input
            autoComplete="current-password"
            name="password"
            onChange={updateField}
            required
            type="password"
            value={form.password}
          />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button button--primary" type="submit">
          Log in
        </button>
      </form>

      <p className="auth-switch">
        New account? <a href={`#${ROUTES.signup}`}>Create one</a>
      </p>

      <DemoDataHelper />
    </div>
  );
}

export default LoginPage;
