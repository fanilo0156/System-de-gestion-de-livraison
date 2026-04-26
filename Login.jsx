import { useAuth } from "../../hooks/useAuth";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import translations from "../../i18n/auth.translations";
import { validateLogin } from "../../utils/authValidators";
import {
  AuthLayout,
  Field,
  Notice,
  PasswordInput,
} from "../../components/auth/AuthUI";

function Login() {
const { login } = useAuth();
  const navigate = useNavigate();
  const [language] = useState("fr");

  const [values, setValues] = useState({
    email: "",
    password: "",
    remember: true,
  });

  const [errors, setErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [notice, setNotice] = useState({ type: "", message: "" });

  const t = useMemo(() => translations[language], [language]);

  function submitLogin(event) {
    event.preventDefault();

    const nextErrors = validateLogin(values, t);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    setNotice({
      type: "success",
      message: t.loginSuccess,
    });
  }

  return (
    <AuthLayout
      t={t}
      mode="login"
      setMode={(nextMode) => {
        if (nextMode === "register") navigate("/register");
      }}
    >
      <form className="auth-form" onSubmit={submitLogin} noValidate>
        <div className="form-heading">
          <h2>{t.login}</h2>
          <p>{t.helperLogin}</p>
        </div>

        <Notice type={notice.type} message={notice.message} />

        <Field label={t.email} icon="mail" error={errors.email}>
          <input
            type="email"
            value={values.email}
            onChange={(e) =>
              setValues({ ...values, email: e.target.value })
            }
            placeholder={t.emailPlaceholder}
          />
        </Field>

        <Field label={t.password} icon="lock" error={errors.password}>
          <PasswordInput
            value={values.password}
            onChange={(e) =>
              setValues({ ...values, password: e.target.value })
            }
            placeholder={t.passwordPlaceholder}
            visible={passwordVisible}
            setVisible={setPasswordVisible}
            t={t}
          />
        </Field>

        <div className="form-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={values.remember}
              onChange={(e) =>
                setValues({ ...values, remember: e.target.checked })
              }
            />
            <span>{t.rememberMe}</span>
          </label>

          <button type="button" className="link-button">
            {t.forgotPassword}
          </button>
        </div>

        <button className="primary-button" type="submit">
          {t.signIn}
        </button>

        <p className="switch-text">
          {t.noAccount} <Link to="/register">{t.createAccount}</Link>
        </p>
      </form>
    </AuthLayout>
  );

  async function submitLogin(event) {
  event.preventDefault();

  const nextErrors = validateLogin(values, t);
  setErrors(nextErrors);

  if (Object.keys(nextErrors).length) return;

  try {
    const data = await login({
  email: values.email,
  motdepasse: values.password,
});

    setNotice({
      type: "success",
      message: t.loginSuccess,
    });

    if (data.user?.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/livreur/mes-livraisons");
    }
  } catch (error) {
  console.log("LOGIN ERROR:", error.response?.data || error.message);

  setNotice({
    type: "error",
    message:
      error.response?.data?.message ||
      error.response?.data?.error ||
      "Email ou mot de passe incorrect.",
  });

  }
}
}

export default Login;