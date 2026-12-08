
import type {
  Schema,
  ValidationIssue,
  ValidationResult
} from "./types.js";

/**
 * Options de validation d'une chaîne.
 */
export interface StringOptions {
  min?: number;
  max?: number;
  regex?: RegExp;
}

/**
 * Création d'un schéma de type string.
 */
export function string(
  options: StringOptions = {}
): Schema<string> {
  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<string> {

      const errors: ValidationIssue[] = [];

      // Vérification du type
      if (typeof value !== "string") {
        return {
          success: false,
          errors: [
            {
              path,
              message: "Une chaîne de caractères est attendue."
            }
          ]
        };
      }

      // Vérification de la longueur minimale
      if (
        options.min !== undefined &&
        value.length < options.min
      ) {
        errors.push({
          path,
          message: `Minimum ${options.min} caractères requis.`
        });
      }

      // Vérification de la longueur maximale
      if (
        options.max !== undefined &&
        value.length > options.max
      ) {
        errors.push({
          path,
          message: `Maximum ${options.max} caractères autorisés.`
        });
      }

      // Vérification du format
      if (options.regex !== undefined) {
        const regex = new RegExp(
          options.regex.source,
          options.regex.flags
        );

        if (!regex.test(value)) {
          errors.push({
            path,
            message: "Le format est invalide."
          });
        }
      }

      // Retour des erreurs
      if (errors.length > 0) {
        return {
          success: false,
          errors
        };
      }

      // Validation réussie
      return {
        success: true,
        data: value
      };
    }
  };
}
