import {
  checkSignUpField,
  type FieldErrors,
  isTextSignUpField,
  type SignUpDetails,
  type SignUpField,
} from "./signUpChecks";

export type SignUpFormErrors = { fieldErrors: FieldErrors; formError?: string };

export const NO_ERRORS: SignUpFormErrors = { fieldErrors: {} };

export function errorsAfterEdit(
  errors: SignUpFormErrors,
  field: SignUpField | undefined,
  details: SignUpDetails,
): SignUpFormErrors {
  if (!field || !errors.fieldErrors[field]) return { fieldErrors: errors.fieldErrors };
  return { fieldErrors: { ...errors.fieldErrors, [field]: recheck(field, details) } };
}

function recheck(field: SignUpField, details: SignUpDetails): string | undefined {
  if (!isTextSignUpField(field)) return undefined;
  return checkSignUpField(field, details[field]);
}

export function withFieldError(
  errors: SignUpFormErrors,
  field: SignUpField,
  error: string,
): SignUpFormErrors {
  return { ...errors, fieldErrors: { ...errors.fieldErrors, [field]: error } };
}
