import Icon from "./Icon";

export function Notice({ type, message }) {
  if (!message) return null;

  return (
    <div className={`notice ${type}`}>
      <Icon name={type === "success" ? "check" : "alert"} />
      <span>{message}</span>
    </div>
  );
}

export function Field({ label, icon, error, children }) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span>{label}</span>

      <div className="input-wrap">
        <Icon name={icon} />
        {children}
      </div>

      {error && <small>{error}</small>}
    </label>
  );
}

export function PasswordInput({
  value,
  onChange,
  placeholder,
  visible,
  setVisible,
  t,
}) {
  return (
    <div className="password-inner">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="current-password"
      />

      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? t.hidePassword : t.showPassword}
      >
        <Icon name={visible ? "eyeOff" : "eye"} />
      </button>
    </div>
  );
}

export function AuthLayout({ children, mode, setMode, t }) {
  return (
    <div className="auth-shell">
      <main className="auth-main">
        <section className="auth-panel">
          <section className="form-card">
            <div className="auth-card-logo">
              <div className="brand-mark large">
                <Icon name="truck" size={30} />
              </div>

              <strong>{t.systemTitle}</strong>
            </div>

            <div className="tab-switch" role="tablist" aria-label="Authentication pages">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => setMode("login")}
              >
                {t.login}
              </button>

              <button
                type="button"
                className={mode === "register" ? "active" : ""}
                onClick={() => setMode("register")}
              >
                {t.register}
              </button>
            </div>

            {children}
          </section>
        </section>
      </main>
    </div>
  );
}