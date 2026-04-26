import { useAuth } from "../../hooks/useAuth";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import translations from "../../i18n/auth.translations";
import { validateRegister } from "../../utils/authValidators";
import {
  AuthLayout,
  Field,
  Notice,
  PasswordInput,
} from "../../components/auth/AuthUI";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [language] = useState("fr");

  const [values, setValues] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    password: "",
    confirmPassword: "",
    role: "livreur",
  });

  const [errors, setErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [notice, setNotice] = useState({ type: "", message: "" });

  const t = useMemo(() => translations[language], [language]);

  async function submitRegister(event) {
    event.preventDefault();

    const nextErrors = validateRegister(values, t);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    try {
      await register({
        nom: values.nom,
        prenom: values.prenom,
        email: values.email,
        motdepasse: values.password,
        role: values.role,
        telephone: values.telephone,
      });

      setNotice({
        type: "success",
        message: t.registerSuccess,
      });

      navigate("/login");
    } catch (error) {
      console.log("REGISTER ERROR:", error.response?.data || error.message);

      setNotice({
        type: "error",
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Erreur lors de la création du compte.",
      });
    }
  }

  return (
    <AuthLayout
      t={t}
      mode="register"
      setMode={(nextMode) => {
        if (nextMode === "login") navigate("/login");
      }}
    >
      <form className="auth-form" onSubmit={submitRegister} noValidate>
        <div className="form-heading">
          <h2>{t.register}</h2>
          <p>{t.helperRegister}</p>
        </div>

        <Notice type={notice.type} message={notice.message} />

        <Field label="Nom" icon="user" error={errors.nom}>
          <input
            value={values.nom}
            onChange={(e) => setValues({ ...values, nom: e.target.value })}
            placeholder="Votre nom"
          />
        </Field>

        <Field label="Prénom" icon="user" error={errors.prenom}>
          <input
            value={values.prenom}
            onChange={(e) => setValues({ ...values, prenom: e.target.value })}
            placeholder="Votre prénom"
          />
        </Field>

        <Field label={t.email} icon="mail" error={errors.email}>
          <input
            type="email"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            placeholder={t.emailPlaceholder}
          />
        </Field>

        <Field label="Téléphone" icon="phone" error={errors.telephone}>
          <input
            value={values.telephone}
            onChange={(e) => setValues({ ...values, telephone: e.target.value })}
            placeholder="0340000000"
          />
        </Field>

        <Field label={t.password} icon="lock" error={errors.password}>
          <PasswordInput
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            placeholder={t.passwordPlaceholder}
            visible={passwordVisible}
            setVisible={setPasswordVisible}
            t={t}
          />
        </Field>

        <Field
          label={t.confirmPassword}
          icon="lock"
          error={errors.confirmPassword}
        >
          <PasswordInput
            value={values.confirmPassword}
            onChange={(e) =>
              setValues({ ...values, confirmPassword: e.target.value })
            }
            placeholder={t.confirmPassword}
            visible={confirmVisible}
            setVisible={setConfirmVisible}
            t={t}
          />
        </Field>

        <Field label={t.role} icon="role" error={errors.role}>
          <select
            value={values.role}
            onChange={(e) => setValues({ ...values, role: e.target.value })}
          >
            <option value="admin">{t.admin}</option>
            <option value="livreur">{t.livreur}</option>
          </select>
        </Field>

        <button className="primary-button" type="submit">
          {t.signUp}
        </button>

        <p className="switch-text">
          {t.alreadyAccount} <Link to="/login">{t.login}</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Register;