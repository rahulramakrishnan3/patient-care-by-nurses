import { useState } from "react";
import { navigateTo } from "../../../app/hashRouter.js";
import { ROUTES } from "../../../shared/constants/routes.js";
import { useAuth } from "../useAuth.js";

const demoAccounts = [
  {
    label: "Doctor demo",
    email: "doctor@care.local",
    password: "Doctor@123",
  },
  {
    label: "Nurse demo",
    email: "nurse@care.local",
    password: "Nurse@123",
  },
];

function LoginPage() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "doctor@care.local",
    password: "Doctor@123",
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

      <div className="quick-login">
        {demoAccounts.map((account) => (
          <button
            className="button button--ghost"
            key={account.email}
            onClick={() => setForm(account)}
            type="button"
          >
            {account.label}
          </button>
        ))}
      </div>

      <p className="auth-switch">
        New account? <a href={`#${ROUTES.signup}`}>Create one</a>
      </p>
    </div>
  );
}

export default LoginPage;
