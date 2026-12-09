
import type {
  Schema,
  ValidationIssue,
  ValidationResult,
  Infer
} from "./types.js";
import { SchemaConfigurationError } from "./errors.js";


/**
 * Vérifie la cohérence des bornes.
 */
function checkBounds(
  min?: number,
  max?: number,
  length = false
): void {

  for (const bound of [min, max]) {
    if (bound === undefined) {
      continue;
    }

    if (!Number.isFinite(bound)) {
      throw new SchemaConfigurationError(
        "Les bornes doivent être des nombres finis."
      );
    }

    if (
      length &&
      (!Number.isInteger(bound) || bound < 0)
    ) {
      throw new SchemaConfigurationError(
        "Une longueur doit être un entier positif ou nul."
      );
    }
  }

  if (
    min !== undefined &&
    max !== undefined &&
    min > max
  ) {
    throw new SchemaConfigurationError(
      "Le minimum ne peut pas dépasser le maximum."
    );
  }
}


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

  checkBounds(options.min, options.max, true);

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

/**
 * Options de validation d'un nombre.
 */
export interface NumberOptions {
  min?: number;
  max?: number;
  integer?: boolean;
  positive?: boolean;
  negative?: boolean;
}

/**
 * Création d'un schéma numérique.
 */
export function number(
  options: NumberOptions = {}
): Schema<number> {

  checkBounds(options.min, options.max);

  if (options.positive && options.negative) {
    throw new SchemaConfigurationError(
      "Un nombre ne peut pas être positif et négatif."
    );
  }

  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<number> {

      const errors: ValidationIssue[] = [];

      // Vérification du type
      if (
        typeof value !== "number" ||
        !Number.isFinite(value)
      ) {
        return {
          success: false,
          errors: [
            {
              path,
              message: "Un nombre valide est attendu."
            }
          ]
        };
      }

      // Vérification du nombre entier
      if (
        options.integer &&
        !Number.isInteger(value)
      ) {
        errors.push({
          path,
          message: "Un nombre entier est attendu."
        });
      }

      // Valeur minimale
      if (
        options.min !== undefined &&
        value < options.min
      ) {
        errors.push({
          path,
          message: `La valeur minimale est ${options.min}.`
        });
      }

      // Valeur maximale
      if (
        options.max !== undefined &&
        value > options.max
      ) {
        errors.push({
          path,
          message: `La valeur maximale est ${options.max}.`
        });
      }

      // Nombre strictement positif
      if (options.positive && value <= 0) {
        errors.push({
          path,
          message: "Un nombre positif est attendu."
        });
      }

      // Nombre strictement négatif
      if (options.negative && value >= 0) {
        errors.push({
          path,
          message: "Un nombre négatif est attendu."
        });
      }

      if (errors.length > 0) {
        return {
          success: false,
          errors
        };
      }

      return {
        success: true,
        data: value
      };
    }
  };
}

/**
 * Création d'un schéma booléen.
 */
export function boolean(): Schema<boolean> {
  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<boolean> {

      if (typeof value !== "boolean") {
        return {
          success: false,
          errors: [
            {
              path,
              message: "Un booléen est attendu."
            }
          ]
        };
      }

      return {
        success: true,
        data: value
      };
    }
  };
}

/**
 * Création d'un schéma contenant
 * une liste de valeurs autorisées.
 */
export function enumeration<
  const T extends readonly (string | number)[]
>(
  values: T
): Schema<T[number]> {

  const allowedValues = [...values];

  if (allowedValues.length === 0) {
  throw new SchemaConfigurationError(
    "La liste des valeurs autorisées ne peut pas être vide."
  );
}
  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<T[number]> {

      const matchedValue = allowedValues.find(
        allowed => allowed === value
      );

      if (matchedValue === undefined) {
        return {
          success: false,
          errors: [
            {
              path,
              message:
                `Valeurs autorisées : ${allowedValues.join(", ")}.`
            }
          ]
        };
      }

      return {
        success: true,
        data: matchedValue
      };
    }
  };
}

/**
 * Options de validation d'un tableau.
 */
export interface ArrayOptions {
  min?: number;
  max?: number;
}

/**
 * Création d'un schéma de tableau.
 */
export function array<T>(
  itemSchema: Schema<T>,
  options: ArrayOptions = {}
): Schema<T[]> {

  checkBounds(options.min, options.max, true);

  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<T[]> {

      const errors: ValidationIssue[] = [];
      const data: T[] = [];

      // Vérification du type
      if (!Array.isArray(value)) {
        return {
          success: false,
          errors: [
            {
              path,
              message: "Un tableau est attendu."
            }
          ]
        };
      }

      // Nombre minimum d'éléments
      if (
        options.min !== undefined &&
        value.length < options.min
      ) {
        errors.push({
          path,
          message: `Minimum ${options.min} éléments requis.`
        });
      }

      // Nombre maximum d'éléments
      if (
        options.max !== undefined &&
        value.length > options.max
      ) {
        errors.push({
          path,
          message: `Maximum ${options.max} éléments autorisés.`
        });
      }

      // Validation de chaque élément
      for (let index = 0; index < value.length; index++) {
        const item: unknown = value[index];

        const result = itemSchema.validate(
          item,
          `${path}[${index}]`
        );

        if (result.success) {
          data.push(result.data);
        } else {
          errors.push(...result.errors);
        }
      }

      // Retour des erreurs
      if (errors.length > 0) {
        return {
          success: false,
          errors
        };
      }

      return {
        success: true,
        data
      };
    }
  };
}

/**
 * Structure d'un schéma d'objet.
 */
export type ObjectShape = Record<
  string,
  Schema<unknown>
>;


/**
 * Identification des champs facultatifs.
 */
type OptionalKeys<S extends ObjectShape> = {
  [K in keyof S]-?:
    undefined extends Infer<S[K]> ? K : never;
}[keyof S];

/**
 * Identification des champs obligatoires.
 */
type RequiredKeys<S extends ObjectShape> =
  Exclude<keyof S, OptionalKeys<S>>;

/**
 * Type final de l'objet validé.
 */
export type ObjectOutput<S extends ObjectShape> = {
  [K in RequiredKeys<S>]: Infer<S[K]>;
} & {
  [K in OptionalKeys<S>]?: Infer<S[K]>;
};


/**
 * Création d'un schéma d'objet.
 */
export function object<S extends ObjectShape>(
  shape: S
): Schema<ObjectOutput<S>> {
  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<ObjectOutput<S>> {

      const errors: ValidationIssue[] = [];

      // Vérification du type
      if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
      ) {
        return {
          success: false,
          errors: [
            {
              path,
              message: "Un objet est attendu."
            }
          ]
        };
      }

      const data: Record<string, unknown> = {};

      // Validation des champs déclarés
      for (const key of Object.keys(shape)) {
        const fieldPath = path
          ? `${path}.${key}`
          : key;

        const fieldValue: unknown =
          Object.hasOwn(value, key)
            ? Reflect.get(value, key)
            : undefined;

        const result = shape[key].validate(
          fieldValue,
          fieldPath
        );

        
if (result.success) {
  if (result.data !== undefined) {
    Object.defineProperty(data, key, {
      value: result.data,
      enumerable: true,
      writable: true,
      configurable: true
    });
  }
} else {
  errors.push(...result.errors);
}

      }

      // Retour des erreurs
      if (errors.length > 0) {
        return {
          success: false,
          errors
        };
      }

      return {
        success: true,
        data: data as ObjectOutput<S>
      };
    }
  };
}

/**
 * Rend un champ facultatif.
 */
export function optional<T>(
  schema: Schema<T>
): Schema<T | undefined> {
  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<T | undefined> {

      // Le champ est absent
      if (value === undefined) {
        return {
          success: true,
          data: undefined
        };
      }

      // Le champ est présent : on le valide
      return schema.validate(value, path);
    }
  };
}

/**
 * Attribue une valeur par défaut
 * lorsque le champ est absent.
 */
export function defaultValue<T>(
  schema: Schema<T>,
  fallback: T
): Schema<T> {
  return {
    validate(
      value: unknown,
      path = ""
    ): ValidationResult<T> {

      if (value === undefined) {
        return schema.validate(fallback, path);
      }

      return schema.validate(value, path);
    }
  };
}
