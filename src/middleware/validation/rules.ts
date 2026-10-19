import validator from 'validator';

import { ErrorValidation } from 'utils/response/custom-error/types';

type Errors = ErrorValidation[];
type Options = { required?: boolean };

const isPresent = (value: unknown) => value !== undefined && value !== null;

// Returns false when the field is absent: a missing optional field is fine, a missing required one is an error.
const presentOrRequired = (errors: Errors, field: string, value: unknown, required?: boolean) => {
  if (isPresent(value)) {
    return true;
  }
  if (required) {
    errors.push({ [field]: `${field} is required` });
  }
  return false;
};

export const checkString = (
  errors: Errors,
  field: string,
  value: unknown,
  { required, max }: Options & { max: number },
) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  if (typeof value !== 'string') {
    errors.push({ [field]: `${field} must be a string` });
  } else if (validator.isEmpty(value, { ignore_whitespace: true })) {
    errors.push({ [field]: `${field} must not be empty` });
  } else if (!validator.isLength(value, { max })) {
    errors.push({ [field]: `${field} must be at most ${max} characters` });
  }
};

export const checkLogin = (errors: Errors, field: string, value: unknown, { required }: Options = {}) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  if (typeof value !== 'string' || !validator.matches(value, /^[A-Za-z0-9_.-]{3,64}$/)) {
    errors.push({ [field]: `${field} must be 3-64 characters: letters, digits, _ . -` });
  }
};

export const checkEnum = (
  errors: Errors,
  field: string,
  value: unknown,
  values: Record<string, string>,
  { required }: Options = {},
) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  const allowed = Object.values(values);
  if (typeof value !== 'string' || !validator.isIn(value, allowed)) {
    errors.push({ [field]: `${field} must be one of: ${allowed.join(', ')}` });
  }
};

// Money: numeric(12, 2) in the database.
export const checkAmount = (
  errors: Errors,
  field: string,
  value: unknown,
  { required, allowZero }: Options & { allowZero?: boolean } = {},
) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  const text = String(value);
  const valid =
    (typeof value === 'number' || typeof value === 'string') &&
    validator.isDecimal(text, { decimal_digits: '0,2' }) &&
    validator.isFloat(text, allowZero ? { min: 0, lt: 1e10 } : { gt: 0, lt: 1e10 });
  if (!valid) {
    errors.push({ [field]: `${field} must be a number ${allowZero ? '>= 0' : '> 0'} with at most 2 decimals` });
  }
};

export const checkInt = (
  errors: Errors,
  field: string,
  value: unknown,
  { required, min, max }: Options & { min: number; max: number },
) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  if (!validator.isInt(String(value), { min, max }) || typeof value === 'boolean') {
    errors.push({ [field]: `${field} must be an integer from ${min} to ${max}` });
  }
};

export const checkDate = (errors: Errors, field: string, value: unknown, { required }: Options = {}) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  if (typeof value !== 'string' || value.length !== 10 || !validator.isISO8601(value, { strict: true })) {
    errors.push({ [field]: `${field} must be a date in YYYY-MM-DD format` });
  }
};

export const checkDateTime = (errors: Errors, field: string, value: unknown, { required }: Options = {}) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  if (typeof value !== 'string' || !validator.isISO8601(value, { strict: true })) {
    errors.push({ [field]: `${field} must be an ISO 8601 date-time, e.g. 2026-10-14T10:00:00` });
  }
};

export const checkUuid = (errors: Errors, field: string, value: unknown, { required }: Options = {}) => {
  if (!presentOrRequired(errors, field, value, required)) return;
  if (typeof value !== 'string' || !validator.isUUID(value)) {
    errors.push({ [field]: `${field} must be a UUID` });
  }
};

export const checkSkills = (errors: Errors, field: string, value: unknown) => {
  if (!isPresent(value)) return;
  const valid =
    Array.isArray(value) &&
    value.every((name) => typeof name === 'string' && validator.isLength(name.trim(), { min: 1, max: 64 })) &&
    new Set(value).size === value.length;
  if (!valid) {
    errors.push({ [field]: `${field} must be an array of unique skill names up to 64 characters` });
  }
};

export const checkDifferent = (errors: Errors, field: string, a: unknown, b: unknown, message: string) => {
  if (isPresent(a) && isPresent(b) && a === b) {
    errors.push({ [field]: message });
  }
};

export const checkKnownFields = (errors: Errors, body: Record<string, unknown>, allowed: string[]) => {
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) {
      errors.push({ [key]: `Unknown field. Allowed: ${allowed.join(', ')}` });
    }
  }
};

export const checkHasAnyField = (errors: Errors, body: Record<string, unknown>, allowed: string[]) => {
  if (!allowed.some((key) => body[key] !== undefined)) {
    errors.push({ body: `At least one field is required: ${allowed.join(', ')}` });
  }
};
