import { Request, Response, NextFunction } from "express";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

type ValidationRule = {
  field: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  type?: "email" | "password" | "rating" | "role";
};

const validateField = (
  value: unknown,
  rule: ValidationRule
): string | null => {
  const strValue = typeof value === "string" ? value.trim() : "";

  if (rule.required && !strValue && rule.type !== "rating") {
    return `${rule.field} is required`;
  }

  if (!strValue && !rule.required && rule.type !== "rating") return null;

  if (rule.minLength && strValue.length < rule.minLength) {
    return `${rule.field} must be at least ${rule.minLength} characters`;
  }

  if (rule.maxLength && strValue.length > rule.maxLength) {
    return `${rule.field} must be at most ${rule.maxLength} characters`;
  }

  if (rule.type === "email" && !EMAIL_REGEX.test(strValue)) {
    return `${rule.field} must be a valid email address`;
  }

  if (rule.type === "password" && !PASSWORD_REGEX.test(strValue)) {
    return `${rule.field} must be 8-16 characters with at least one uppercase letter and one special character`;
  }

  if (rule.type === "rating") {
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      return `${rule.field} must be an integer between 1 and 5`;
    }
  }

  if (rule.type === "role") {
    if (!["admin", "user", "store_owner"].includes(strValue)) {
      return `${rule.field} must be one of: admin, user, store_owner`;
    }
  }

  return null;
};

export const validate = (rules: ValidationRule[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field];
      const error = validateField(value, rule);
      if (error) errors.push(error);
    }

    if (errors.length > 0) {
      res.status(400).json({ errors });
      return;
    }

    next();
  };
};

export const signupRules: ValidationRule[] = [
  { field: "name", required: true, minLength: 20, maxLength: 60 },
  { field: "email", required: true, type: "email" },
  { field: "password", required: true, type: "password" },
  { field: "address", required: true, maxLength: 400 },
];

export const loginRules: ValidationRule[] = [
  { field: "email", required: true, type: "email" },
  { field: "password", required: true },
];

export const createUserRules: ValidationRule[] = [
  { field: "name", required: true, minLength: 20, maxLength: 60 },
  { field: "email", required: true, type: "email" },
  { field: "password", required: true, type: "password" },
  { field: "address", required: true, maxLength: 400 },
  { field: "role", required: true, type: "role" },
];

export const createStoreRules: ValidationRule[] = [
  { field: "name", required: true, minLength: 20, maxLength: 60 },
  { field: "email", required: true, type: "email" },
  { field: "address", required: true, maxLength: 400 },
];

export const ratingRules: ValidationRule[] = [
  { field: "rating", required: true, type: "rating" },
];

export const passwordUpdateRules: ValidationRule[] = [
  { field: "currentPassword", required: true },
  { field: "newPassword", required: true, type: "password" },
];
