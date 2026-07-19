export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateEmail(email: string): string | null {
  if (!email) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Invalid email address';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  if (password.length > 100) return 'Password is too long';
  return null;
}

export function validateName(name: string, field = 'Name'): string | null {
  if (!name.trim()) return `${field} is required`;
  if (name.trim().length < 2) return `${field} must be at least 2 characters`;
  if (name.trim().length > 50) return `${field} is too long`;
  return null;
}

export function validatePhone(phone: string): string | null {
  if (!phone) return 'Phone number is required';
  const phoneRegex = /^[\d\s\-+()]{7,20}$/;
  if (!phoneRegex.test(phone)) return 'Invalid phone number';
  return null;
}

export function validateRequired(value: string, field: string): string | null {
  if (!value || !value.trim()) return `${field} is required`;
  return null;
}

export function validateNumber(value: string, field: string): string | null {
  if (!value) return `${field} is required`;
  if (isNaN(Number(value))) return `${field} must be a number`;
  if (Number(value) < 0) return `${field} must be positive`;
  return null;
}

export function validatePin(pin: string): string | null {
  if (!pin) return 'PIN is required';
  if (!/^\d{4}$/.test(pin)) return 'PIN must be exactly 4 digits';
  return null;
}

export function validateLoginForm(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};
  const emailError = validateEmail(email);
  const pinError = validatePin(password);
  if (emailError) errors.email = emailError;
  if (pinError) errors.password = pinError;
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  confirmPassword: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const nameError = validateName(name);
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateSignupForm(
  name: string,
  email: string,
  pin: string,
  confirmPin: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const nameError = validateName(name);
  const emailError = validateEmail(email);
  const pinError = validatePin(pin);
  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (pinError) errors.password = pinError;
  if (pin !== confirmPin) errors.confirmPassword = 'PINs do not match';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResetPinForm(
  email: string,
  newPin: string,
  confirmPin: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const emailError = validateEmail(email);
  const pinError = validatePin(newPin);
  if (emailError) errors.email = emailError;
  if (pinError) errors.password = pinError;
  if (newPin !== confirmPin) errors.confirmPassword = 'PINs do not match';
  return { valid: Object.keys(errors).length === 0, errors };
}
