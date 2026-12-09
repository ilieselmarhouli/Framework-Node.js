
/**
 * Valeurs autorisées dans les paramètres SQL.
 */
export type SqlValue =
  | string
  | number
  | boolean
  | Date
  | null;

/**
 * Opérateurs de comparaison autorisés.
 */
export type ComparisonOperator =
  | "="
  | "!="
  | ">"
  | ">="
  | "<"
  | "<="
  | "LIKE"
  | "ILIKE";

/**
 * Directions de tri autorisées.
 */
export type SortDirection =
  | "ASC"
  | "DESC";

/**
 * Types de jointures autorisés.
 */
export type JoinType =
  | "INNER"
  | "LEFT"
  | "RIGHT"
  | "FULL";

/**
 * Fonctions d'agrégation autorisées.
 */
export type AggregateFunction =
  | "COUNT"
  | "SUM"
  | "AVG"
  | "MIN"
  | "MAX";

/**
 * Requête SQL compilée.
 */
export interface CompiledQuery {
  text: string;
  values: SqlValue[];
}

/**
 * Configuration de la connexion PostgreSQL.
 */
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}
/**
 * Définition des tables et de leurs colonnes.
 */
export type DatabaseSchema = Readonly<
  Record<string, readonly string[]>
>;