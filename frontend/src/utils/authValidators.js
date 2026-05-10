export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateLogin(values, t) {
  const errors = {};

  if (!values.email?.trim()) errors.email = t.requiredEmail;
  else if (!isValidEmail(values.email)) errors.email = t.invalidEmail;

  if (!values.password) errors.password = t.requiredPassword;
  else if (values.password.length < 6) errors.password = t.shortPassword;

  return errors;
}

export function validateRegister(values, t) {
  const errors = validateLogin(values, t);

  if (!values.nom?.trim()) errors.nom = "Le nom est obligatoire.";

  if (!values.prenom?.trim()) errors.prenom = "Le prénom est obligatoire.";

  if (!values.telephone?.trim()) {
    errors.telephone = "Le téléphone est obligatoire.";
  }

  if (!values.confirmPassword) errors.confirmPassword = t.requiredConfirm;
  else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = t.mismatchPassword;
  }

  if (!values.role) errors.role = t.requiredRole;

  return errors;
}