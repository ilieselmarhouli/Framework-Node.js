
import { describe, it, expect } from "vitest";

import {
  SchemaRegistry,
  QueryBuilderError
} from "./index.js";

describe("SchemaRegistry", () => {

  const createRegistry = () => new SchemaRegistry({
    users: ["id", "email", "name"],
    journeys: ["id", "title", "user_id"]
  });

  it("enregistre les tables", () => {
    const registry = createRegistry();

    expect(registry.getTables()).toEqual([
      "users",
      "journeys"
    ]);
  });

  it("retourne les colonnes d'une table", () => {
    const registry = createRegistry();

    expect(registry.getColumns("users")).toEqual([
      "id",
      "email",
      "name"
    ]);
  });

  it("refuse une table inconnue", () => {
    const registry = createRegistry();

    expect(() => registry.getColumns("unknown"))
      .toThrow(QueryBuilderError);
  });

  it("refuse un nom de table invalide", () => {
    expect(() => new SchemaRegistry({
      "invalid table": ["id"]
    })).toThrow(QueryBuilderError);
  });

  it("refuse une table sans colonne", () => {
    expect(() => new SchemaRegistry({
      users: []
    })).toThrow(QueryBuilderError);
  });

  it("refuse une colonne invalide", () => {
    expect(() => new SchemaRegistry({
      users: ["invalid column"]
    })).toThrow(QueryBuilderError);
  });

  it("refuse les colonnes en double", () => {
    expect(() => new SchemaRegistry({
      users: ["id", "id"]
    })).toThrow(QueryBuilderError);
  });

  it("protège une table autorisée", () => {
    const registry = createRegistry();

    expect(registry.quoteTable("users"))
      .toBe('"users"');
  });

  it("refuse une table non autorisée", () => {
    const registry = createRegistry();

    expect(() => registry.quoteTable("accounts"))
      .toThrow(QueryBuilderError);
  });

  it("protège une colonne autorisée", () => {
    const registry = createRegistry();

    expect(registry.quoteColumn("users", "email"))
      .toBe('"email"');
  });

  it("refuse une colonne non autorisée", () => {
    const registry = createRegistry();

    expect(() => registry.quoteColumn(
      "users",
      "password_hash"
    )).toThrow(QueryBuilderError);
  });

  it("refuse une colonne appartenant à une autre table", () => {
    const registry = createRegistry();

    expect(() => registry.quoteColumn(
      "users",
      "title"
    )).toThrow(QueryBuilderError);
  });

  it("protège une colonne qualifiée", () => {
    const registry = createRegistry();

    expect(registry.quoteQualifiedColumn(
      "users",
      "email"
    )).toBe('"users"."email"');
  });

  it("protège le registre contre les modifications externes", () => {
    const columns = ["id", "email"];

    const registry = new SchemaRegistry({
      users: columns
    });

    columns.push("password_hash");

    expect(registry.getColumns("users"))
      .toEqual(["id", "email"]);
  });

  it("protège les colonnes retournées", () => {
    const registry = createRegistry();

    const columns = registry.getColumns("users");

    columns.push("password_hash");

    expect(registry.getColumns("users"))
      .toEqual(["id", "email", "name"]);
  });

  it("protège la liste des tables retournées", () => {
    const registry = createRegistry();

    const tables = registry.getTables();

    tables.push("accounts");

    expect(registry.getTables())
      .toEqual(["users", "journeys"]);
  });

  it("accepte un registre vide", () => {
    const registry = new SchemaRegistry({});

    expect(registry.getTables()).toEqual([]);
  });
});
