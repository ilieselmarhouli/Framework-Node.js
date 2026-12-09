
import type { DatabaseSchema } from "./types.js";

import { QueryBuilderError } from "./errors.js";

import {
  isValidIdentifier,
  quoteIdentifier
} from "./identifiers.js";

export class SchemaRegistry {

  private readonly tables =
    new Map<string, readonly string[]>();

  constructor(schema: DatabaseSchema) {

    for (const [table, columns] of Object.entries(schema)) {

      if (!isValidIdentifier(table)) {
        throw new QueryBuilderError(
          "Nom de table invalide."
        );
      }

      if (columns.length === 0) {
        throw new QueryBuilderError(
          "Une table doit contenir au moins une colonne."
        );
      }

      for (const column of columns) {

        if (!isValidIdentifier(column)) {
          throw new QueryBuilderError(
            "Nom de colonne invalide."
          );
        }
      }

      if (new Set(columns).size !== columns.length) {
        throw new QueryBuilderError(
          "Une table contient des colonnes en double."
        );
      }

      this.tables.set(table, [...columns]);
    }
  }

  /**
   * Retourne les tables autorisées.
   */
  public getTables(): string[] {
    return [...this.tables.keys()];
  }

  /**
   * Retourne les colonnes d'une table.
   */
  public getColumns(table: string): string[] {

    const columns = this.tables.get(table);

    if (columns === undefined) {
      throw new QueryBuilderError(
        "Table SQL non autorisée."
      );
    }

    return [...columns];
  }

  /**
   * Vérifie et protège un nom de table.
   */
  public quoteTable(table: string): string {
    return quoteIdentifier(
      table,
      this.getTables()
    );
  }

  /**
   * Vérifie et protège une colonne.
   */
  public quoteColumn(
    table: string,
    column: string
  ): string {

    return quoteIdentifier(
      column,
      this.getColumns(table)
    );
  }

  /**
   * Retourne une colonne qualifiée.
   */
  public quoteQualifiedColumn(
    table: string,
    column: string
  ): string {

    const safeTable = this.quoteTable(table);

    const safeColumn = this.quoteColumn(
      table,
      column
    );

    return `${safeTable}.${safeColumn}`;
  }
}
