/**
 * 認証フォームのバリデーション
 */

export const AUTH_VALIDATION = {
  PASSWORD_MIN_LENGTH: 6,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

export const AUTH_ERROR_MESSAGES = {
  EMAIL_REQUIRED: 'メールアドレスを入力してください',
  EMAIL_INVALID: '有効なメールアドレスを入力してください',
  PASSWORD_REQUIRED: 'パスワードを入力してください',
  PASSWORD_TOO_SHORT: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
  PASSWORD_MISMATCH: 'パスワードが一致しません',
  SIGN_IN_FAILED: 'サインインに失敗しました',
  SIGN_UP_FAILED: 'サインアップに失敗しました',
} as const;

/**
 * メールアドレスのバリデーション
 */
export function validateEmail(email: string): string | null {
  if (!email) {
    return AUTH_ERROR_MESSAGES.EMAIL_REQUIRED;
  }
  if (!AUTH_VALIDATION.EMAIL_REGEX.test(email)) {
    return AUTH_ERROR_MESSAGES.EMAIL_INVALID;
  }
  return null;
}

/**
 * パスワードのバリデーション
 */
export function validatePassword(password: string): string | null {
  if (!password) {
    return AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED;
  }
  if (password.length < AUTH_VALIDATION.PASSWORD_MIN_LENGTH) {
    return AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT;
  }
  return null;
}

/**
 * パスワード確認のバリデーション
 */
export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string
): string | null {
  const passwordError = validatePassword(password);
  if (passwordError) return passwordError;

  const confirmError = validatePassword(confirmPassword);
  if (confirmError) return confirmError;

  if (password !== confirmPassword) {
    return AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH;
  }

  return null;
}