import { useState } from "react";
import { navigateTo } from "../../../app/hashRouter.js";
import { ROLE_OPTIONS } from "../../../shared/constants/roles.js";
import { ROUTES } from "../../../shared/constants/routes.js";
import { useAuth } from "../useAuth.js";

function SignupPage() {
  const { signup } = useAuth();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    name: "",
    password: "",
    role: ROLE_OPTIONS[0].value,
  });

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await signup(form);
      navigateTo(ROUTES.dashboard);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <p className="eyebrow">Registration</p>
        <h2>Signup</h2>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Full name
          <input
            autoComplete="name"
            name="name"
            onChange={updateField}
            required
            type="text"
            value={form.name}
          />
        </label>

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
            autoComplete="new-password"
            minLength={6}
            name="password"
            onChange={updateField}
            required
            type="password"
            value={form.password}
          />
        </label>

        <label>
          Role
          <select name="role" onChange={updateField} value={form.role}>
            {ROLE_OPTIONS.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button button--primary" type="submit">
          Create account
        </button>
      </form>

      <p className="auth-switch">
        Already registered? <a href={`#${ROUTES.login}`}>Login</a>
      </p>
    </div>
  );
}

export default SignupPage;
