
import { QueryBuilderError } from "./errors.js";

/**
 * Vérifie le format d'un identifiant SQL.
 */
export function isValidIdentifier(
  identifier: unknown
): identifier is string {
  return (
    typeof identifier === "string" &&
    /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(identifier) &&
    identifier.length <= 63
  );
}

/**
 * Vérifie et protège un identifiant SQL
 * à partir d'une liste blanche.
 */
export function quoteIdentifier(
  identifier: unknown,
  allowedIdentifiers: readonly string[]
): string {

  if (!isValidIdentifier(identifier)) {
    throw new QueryBuilderError(
      "Identifiant SQL invalide."
    );
  }

  if (!allowedIdentifiers.includes(identifier)) {
    throw new QueryBuilderError(
      "Identifiant SQL non autorisé."
    );
  }

  return `"${identifier}"`;
}

/**
 * Protège un nom de colonne qualifié
 * sous la forme table.colonne.
 */
export function quoteQualifiedIdentifier(
  table: unknown,
  column: unknown,
  allowedTables: readonly string[],
  allowedColumns: readonly string[]
): string {

  const safeTable = quoteIdentifier(
    table,
    allowedTables
  );

  const safeColumn = quoteIdentifier(
    column,
    allowedColumns
  );

  return `${safeTable}.${safeColumn}`;
}
