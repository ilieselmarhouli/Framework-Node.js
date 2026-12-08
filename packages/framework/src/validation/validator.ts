
import type { Schema } from "./types.js";
import { ValidationError } from "./errors.js";

/**
 * Valide une donnée et retourne son type final.
 * Lève une erreur 422 si la donnée est invalide.
 */
export function validate<T>(
  schema: Schema<T>,
  value: unknown
): T {
  const result = schema.validate(value);

  if (!result.success) {
    throw new ValidationError(result.errors);
  }

  return result.data;
}
