
import { describe, it, expect } from "vitest";

import {
  DatabaseError,
  QueryBuilderError,
  DatabaseConnectionError
} from "./index.js";

describe("Erreurs de base de données", () => {

  it("crée une erreur DatabaseError", () => {
    const error = new DatabaseError("Erreur SQL");

    expect(error.name).toBe("DatabaseError");
    expect(error.message).toBe("Erreur SQL");
    expect(error).toBeInstanceOf(Error);
  });

  it("crée une erreur QueryBuilderError", () => {
    const error = new QueryBuilderError(
      "Requête invalide"
    );

    expect(error.name).toBe("QueryBuilderError");
    expect(error.message).toBe("Requête invalide");
    expect(error).toBeInstanceOf(DatabaseError);
  });

  it("crée une erreur DatabaseConnectionError", () => {
    const error = new DatabaseConnectionError(
      "Connexion impossible"
    );

    expect(error.name).toBe("DatabaseConnectionError");
    expect(error.message).toBe("Connexion impossible");
    expect(error).toBeInstanceOf(DatabaseError);
  });
});
