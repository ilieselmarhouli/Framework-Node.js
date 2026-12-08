
import { describe, it, expect } from "vitest";
import {
  string,
  validate,
  ValidationError
} from "./index.js";

describe("Validation des chaînes de caractères", () => {

  it("accepte une chaîne valide", () => {
    const schema = string();

    expect(validate(schema, "Bonjour")).toBe("Bonjour");
  });

  it("refuse une valeur numérique", () => {
    const schema = string();

    expect(() => validate(schema, 123))
      .toThrow(ValidationError);
  });

  it("refuse une chaîne trop courte", () => {
    const schema = string({ min: 3 });

    expect(() => validate(schema, "AB"))
      .toThrow(ValidationError);
  });

  it("refuse une chaîne trop longue", () => {
    const schema = string({ max: 5 });

    expect(() => validate(schema, "Bonjour"))
      .toThrow(ValidationError);
  });

  it("accepte une longueur valide", () => {
    const schema = string({ min: 2, max: 10 });

    expect(validate(schema, "Paris")).toBe("Paris");
  });

  it("accepte un format valide", () => {
    const schema = string({
      regex: /^[a-z]+$/
    });

    expect(validate(schema, "paris")).toBe("paris");
  });

  it("refuse un format invalide", () => {
    const schema = string({
      regex: /^[a-z]+$/
    });

    expect(() => validate(schema, "Paris123"))
      .toThrow(ValidationError);
  });

  it("accepte les longueurs limites", () => {
    const schema = string({ min: 2, max: 4 });

    expect(validate(schema, "AB")).toBe("AB");
    expect(validate(schema, "ABCD")).toBe("ABCD");
  });

  it("retourne le détail des erreurs", () => {
    const schema = string({ min: 3 });

    expect(schema.validate("A", "name")).toEqual({
      success: false,
      errors: [
        {
          path: "name",
          message: "Minimum 3 caractères requis."
        }
      ]
    });
  });

  it("retourne une erreur de statut 422", () => {
    const error = new ValidationError([]);

    expect(error.statusCode).toBe(422);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.name).toBe("ValidationError");
  });

  it("supporte plusieurs validations avec une regex globale", () => {
    const schema = string({ regex: /^[a-z]+$/g });

    expect(validate(schema, "paris")).toBe("paris");
    expect(validate(schema, "paris")).toBe("paris");
  });

  it("retourne plusieurs erreurs sur un même champ", () => {
    const schema = string({
      min: 5,
      regex: /^[a-z]+$/
    });

    expect(schema.validate("12", "name")).toEqual({
      success: false,
      errors: [
        {
          path: "name",
          message: "Minimum 5 caractères requis."
        },
        {
          path: "name",
          message: "Le format est invalide."
        }
      ]
    });
  });
});
