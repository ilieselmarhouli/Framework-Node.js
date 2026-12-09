
import type { ValidationIssue } from "./types.js";

/**
 * Erreur levée lorsque les données
 * ne respectent pas le schéma.
 */
export class ValidationError extends Error {
  public readonly statusCode = 422;
  public readonly code = "VALIDATION_ERROR";

  constructor(
    public readonly errors: ValidationIssue[]
  ) {
    super("Les données fournies sont invalides.");
    this.name = "ValidationError";
  }
}

/**
 * Erreur de configuration d'un schéma.
 */
export class SchemaConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SchemaConfigurationError";
  }
}
