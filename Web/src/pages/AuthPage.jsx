import { useState } from "react";
import { useAuth } from "../context/useAuth.js";

export function AuthPage({ onSuccess, notice }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    phone: "",
  });

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login({
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        const payload = {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          password: form.password,
          ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
        };
        await register(payload);
      }

      onSuccess?.();
    } catch (err) {
      setError(err.message || "Ocurrió un error al autenticar");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-container">
      <div className="card auth-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Crear cuenta
          </button>
        </div>

        <h1 className="auth-title">
          {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Ingresa tu correo y contraseña para acceder a la tienda."
            : "Completa los datos para registrar tu cuenta (mínimo 12 caracteres de contraseña)."}
        </p>

        {notice && <div className="alert alert-info">{notice}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="form-row">
              <label className="field">
                <span>Nombre</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.first_name}
                  onChange={(e) => updateField("first_name", e.target.value)}
                  placeholder="Noel"
                />
              </label>

              <label className="field">
                <span>Apellido</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.last_name}
                  onChange={(e) => updateField("last_name", e.target.value)}
                  placeholder="Carcamo"
                />
              </label>
            </div>
          )}

          <label className="field">
            <span>Correo electrónico</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="usuario@correo.com"
            />
          </label>

          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              required
              minLength={mode === "register" ? 12 : 1}
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder={
                mode === "register"
                  ? "Mínimo 12 caracteres"
                  : "Tu contraseña"
              }
            />
          </label>

          {mode === "register" && (
            <label className="field">
              <span>Teléfono (opcional)</span>
              <input
                type="tel"
                maxLength={30}
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+504 9999-9999"
              />
            </label>
          )}

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? "Procesando..."
              : mode === "login"
                ? "Entrar"
                : "Registrarme"}
          </button>
        </form>
      </div>
    </section>
  );
}
