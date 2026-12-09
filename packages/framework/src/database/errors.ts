
/**
 * Erreur générale liée à la base de données.
 */
export class DatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseError";
  }
}

/**
 * Erreur de construction d'une requête SQL.
 */
export class QueryBuilderError extends DatabaseError {
  constructor(message: string) {
    super(message);
    this.name = "QueryBuilderError";
  }
}

/**
 * Erreur de connexion PostgreSQL.
 */
export class DatabaseConnectionError extends DatabaseError {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConnectionError";
  }
}
