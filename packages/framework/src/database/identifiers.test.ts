
import { describe, it, expect } from "vitest";

import {
  isValidIdentifier,
  quoteIdentifier,
  quoteQualifiedIdentifier,
  QueryBuilderError
} from "./index.js";

describe("Sécurisation des identifiants SQL", () => {

  it("accepte un identifiant valide", () => {
    expect(isValidIdentifier("users")).toBe(true);
  });

  it("accepte les underscores", () => {
    expect(isValidIdentifier("created_at")).toBe(true);
  });

  it("accepte un underscore initial", () => {
    expect(isValidIdentifier("_users")).toBe(true);
  });

  it("accepte les chiffres après une lettre", () => {
    expect(isValidIdentifier("user2")).toBe(true);
  });

  it("refuse un chiffre initial", () => {
    expect(isValidIdentifier("2users")).toBe(false);
  });

  it("refuse une chaîne vide", () => {
    expect(isValidIdentifier("")).toBe(false);
  });

  it("refuse les espaces", () => {
    expect(isValidIdentifier("user name")).toBe(false);
  });

  it("refuse les caractères SQL interdits", () => {
    expect(isValidIdentifier('users";'))
      .toBe(false);
  });

  it("refuse un nombre", () => {
    expect(isValidIdentifier(123)).toBe(false);
  });

  it("refuse null", () => {
    expect(isValidIdentifier(null)).toBe(false);
  });

  it("accepte un identifiant de 63 caractères", () => {
    expect(isValidIdentifier("a".repeat(63)))
      .toBe(true);
  });

  it("refuse un identifiant trop long", () => {
    expect(isValidIdentifier("a".repeat(64)))
      .toBe(false);
  });

  it("protège un identifiant autorisé", () => {
    expect(quoteIdentifier("email", ["id", "email"]))
      .toBe('"email"');
  });

  it("refuse un identifiant non autorisé", () => {
    expect(() => quoteIdentifier(
      "password_hash",
      ["id", "email"]
    )).toThrow(QueryBuilderError);
  });

  it("refuse un identifiant invalide", () => {
    expect(() => quoteIdentifier(
      "user name",
      ["user name"]
    )).toThrow(QueryBuilderError);
  });

  it("protège une colonne qualifiée", () => {
    expect(quoteQualifiedIdentifier(
      "users",
      "email",
      ["users"],
      ["email"]
    )).toBe('"users"."email"');
  });

  it("refuse une table non autorisée", () => {
    expect(() => quoteQualifiedIdentifier(
      "accounts",
      "email",
      ["users"],
      ["email"]
    )).toThrow(QueryBuilderError);
  });

  it("refuse une colonne non autorisée", () => {
    expect(() => quoteQualifiedIdentifier(
      "users",
      "password_hash",
      ["users"],
      ["email"]
    )).toThrow(QueryBuilderError);
  });
});
