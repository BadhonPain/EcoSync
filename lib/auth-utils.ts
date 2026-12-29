export const USER_ROLES = ["customer", "operator", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

export const DASHBOARD_BY_ROLE: Record<UserRole, string> = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  operator: "Operator",
  admin: "Administrator",
};

export function getDashboardPath(role?: string | null): string {
  return isUserRole(role) ? DASHBOARD_BY_ROLE[role] : "/login";
}

export function getRoleLabel(role?: string | null): string {
  return isUserRole(role) ? ROLE_LABELS[role] : "User";
}

type AuthErrorLike = {
  code?: string;
  message?: string;
  status?: number;
};

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password. Please try again.",
  INVALID_EMAIL: "Please enter a valid email address.",
  INVALID_PASSWORD: "Incorrect password. Please try again.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists.",
  PASSWORD_TOO_SHORT: "Password is too short. Use at least 6 characters.",
  PASSWORD_TOO_LONG: "Password is too long.",
  INVALID_PHONE_NUMBER: "Please enter a valid phone number.",
  INVALID_NAME: "Please enter your full name.",
  BANNED_USER:
    "Your account has been deactivated. Please contact the EcoSync team.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait a moment and try again.",
  FAILED_TO_CREATE_USER: "We could not create your account. Please try again.",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
};

export function getAuthErrorMessage(error: AuthErrorLike | null | undefined) {
  if (!error) {
    return "Something went wrong. Please try again.";
  }
  if (error.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code];
  }
  if (error.message) {
    // Better Auth occasionally prefixes codes in the message.
    const byMessage = AUTH_ERROR_MESSAGES[error.message];
    if (byMessage) return byMessage;
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
