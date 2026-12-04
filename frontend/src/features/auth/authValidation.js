const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The translator is passed in by the caller (the auth screens
// are not always inside FinanceProvider — the landing dialog
// is not), defaulting to the English strings.
const EN = {
  'auth.firstNameRequired': 'First name is required',
  'auth.lastNameRequired': 'Last name is required',
  'auth.displayNameTooLong': 'Name must be 100 characters or fewer',
  'auth.emailRequired': 'Email address is required',
  'auth.emailInvalid': 'Enter a valid email address',
  'auth.passwordRequired': 'Password is required',
  'auth.passwordTooShort': 'Password must be at least 10 characters',
  'auth.passwordTooLong': 'Password must be 128 characters or fewer',
  'auth.passwordLetterDigit': 'Password must contain at least one letter and one digit',
  'auth.pwMismatch': 'Your passwords do not match.',
  'auth.serverUnreachable': 'Could not reach the ProMoney server. Check that the backend is running, then try again.',
};
const enT = (key) => EN[key] || key;

export function readAuthForm(form, signup, t = enT) {
  const fields = form.elements;
  const email = fields.email.value.trim();
  const password = fields.password.value;
  const errors = {};
  let display_name = '';

  if (signup) {
    const first = fields.first_name.value.trim();
    const last = fields.last_name.value.trim();
    display_name = first + ' ' + last;
    if (!first) errors.first_name = t('auth.firstNameRequired');
    if (!last) errors.last_name = t('auth.lastNameRequired');
    if (first && last && display_name.length > 100) errors.last_name = t('auth.displayNameTooLong');
  }

  if (!email) errors.email = t('auth.emailRequired');
  else if (email.length > 255 || (signup ? !EMAIL_PATTERN.test(email) : fields.email.validity.typeMismatch)) {
    errors.email = t('auth.emailInvalid');
  }

  if (!password) errors.password = t('auth.passwordRequired');
  else if (signup) {
    if (password.length < 10) errors.password = t('auth.passwordTooShort');
    else if (password.length > 128) errors.password = t('auth.passwordTooLong');
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errors.password = t('auth.passwordLetterDigit');
    }
  }
  if (signup && password !== fields.confirm_password.value) errors.confirm_password = t('auth.pwMismatch');
  return { errors, credentials: { email, password }, display_name };
}

export function authFailure(error, t = enT) {
  return error.status ? error.message : t('auth.serverUnreachable');
}
