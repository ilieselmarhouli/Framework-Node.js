
/**
 * Représente une erreur sur un champ.
 */
export interface ValidationIssue {
  path: string;
  message: string;
}

/**
 * Résultat d'une validation réussie.
 */
export interface ValidationSuccess<T> {
  success: true;
  data: T;
}

/**
 * Résultat d'une validation échouée.
 */
export interface ValidationFailure {
  success: false;
  errors: ValidationIssue[];
}

/**
 * Résultat global d'une validation.
 */
export type ValidationResult<T> =
  | ValidationSuccess<T>
  | ValidationFailure;

/**
 * Contrat commun à tous les schémas.
 */
export interface Schema<T> {
  validate(
    value: unknown,
    path?: string
  ): ValidationResult<T>;
}

/**
 * Récupère automatiquement le type
 * de sortie d'un schéma.
 */
export type Infer<S> =
  S extends Schema<infer T> ? T : never;
