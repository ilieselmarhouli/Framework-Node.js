import { describe, it, expect, expectTypeOf } from "vitest";
import {
  string,
  number,
  boolean,
  enumeration,
  array,
  object,
  optional,
  defaultValue,
  validate,
  ValidationError,
  SchemaConfigurationError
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

describe("Validation des nombres", () => {

  it("accepte un nombre entier", () => {
    expect(validate(number(), 25)).toBe(25);
  });

  it("accepte un nombre décimal", () => {
    expect(validate(number(), 12.5)).toBe(12.5);
  });

  it("refuse une chaîne numérique", () => {
    expect(() => validate(number(), "25"))
      .toThrow(ValidationError);
  });

  it("refuse NaN", () => {
    expect(() => validate(number(), NaN))
      .toThrow(ValidationError);
  });

  it("refuse Infinity", () => {
    expect(() => validate(number(), Infinity))
      .toThrow(ValidationError);
  });

  it("accepte un entier obligatoire", () => {
    expect(validate(number({ integer: true }), 10))
      .toBe(10);
  });

  it("refuse un décimal si un entier est attendu", () => {
    expect(() => validate(
      number({ integer: true }), 10.5
    )).toThrow(ValidationError);
  });

  it("refuse une valeur inférieure au minimum", () => {
    expect(() => validate(number({ min: 5 }), 2))
      .toThrow(ValidationError);
  });

  it("refuse une valeur supérieure au maximum", () => {
    expect(() => validate(number({ max: 10 }), 20))
      .toThrow(ValidationError);
  });

  it("accepte les valeurs limites", () => {
    const schema = number({ min: 5, max: 10 });

    expect(validate(schema, 5)).toBe(5);
    expect(validate(schema, 10)).toBe(10);
  });

  it("accepte un nombre positif", () => {
    expect(validate(number({ positive: true }), 5))
      .toBe(5);
  });

  it("refuse un nombre négatif si positif attendu", () => {
    expect(() => validate(
      number({ positive: true }), -5
    )).toThrow(ValidationError);
  });

  it("accepte un nombre négatif", () => {
    expect(validate(number({ negative: true }), -5))
      .toBe(-5);
  });

  it("refuse un nombre positif si négatif attendu", () => {
    expect(() => validate(
      number({ negative: true }), 5
    )).toThrow(ValidationError);
  });

  it("refuse zéro pour un signe strict", () => {
    expect(() => validate(
      number({ positive: true }), 0
    )).toThrow(ValidationError);

    expect(() => validate(
      number({ negative: true }), 0
    )).toThrow(ValidationError);
  });

  it("accepte zéro sans contrainte de signe", () => {
    expect(validate(number(), 0)).toBe(0);
  });

  it("retourne plusieurs erreurs numériques", () => {
    const schema = number({
      integer: true,
      min: 5
    });

    expect(schema.validate(2.5, "position")).toEqual({
      success: false,
      errors: [
        {
          path: "position",
          message: "Un nombre entier est attendu."
        },
        {
          path: "position",
          message: "La valeur minimale est 5."
        }
      ]
    });
  });
});

describe("Validation des booléens", () => {

  it("accepte true", () => {
    expect(validate(boolean(), true)).toBe(true);
  });

  it("accepte false", () => {
    expect(validate(boolean(), false)).toBe(false);
  });

  it("refuse une chaîne de caractères", () => {
    expect(() => validate(boolean(), "true"))
      .toThrow(ValidationError);
  });

  it("refuse un nombre", () => {
    expect(() => validate(boolean(), 1))
      .toThrow(ValidationError);
  });

  it("refuse null", () => {
    expect(() => validate(boolean(), null))
      .toThrow(ValidationError);
  });

  it("retourne le détail de l'erreur", () => {
    expect(boolean().validate("false", "isPublic"))
      .toEqual({
        success: false,
        errors: [
          {
            path: "isPublic",
            message: "Un booléen est attendu."
          }
        ]
      });
  });
});

describe("Validation des valeurs autorisées", () => {

  it("accepte une valeur autorisée", () => {
    const schema = enumeration(["public", "private"]);

    expect(validate(schema, "public")).toBe("public");
  });

  it("accepte une autre valeur autorisée", () => {
    const schema = enumeration(["public", "private"]);

    expect(validate(schema, "private")).toBe("private");
  });

  it("refuse une valeur non autorisée", () => {
    const schema = enumeration(["public", "private"]);

    expect(() => validate(schema, "admin"))
      .toThrow(ValidationError);
  });

  it("respecte la casse", () => {
    const schema = enumeration(["public", "private"]);

    expect(() => validate(schema, "PUBLIC"))
      .toThrow(ValidationError);
  });

  it("accepte des valeurs numériques", () => {
    const schema = enumeration([1, 2, 3]);

    expect(validate(schema, 2)).toBe(2);
  });

  it("refuse une chaîne à la place d'un nombre", () => {
    const schema = enumeration([1, 2, 3]);

    expect(() => validate(schema, "2"))
      .toThrow(ValidationError);
  });

  it("refuse null", () => {
    const schema = enumeration(["public", "private"]);

    expect(() => validate(schema, null))
      .toThrow(ValidationError);
  });

  it("retourne le détail de l'erreur", () => {
    const schema = enumeration(["public", "private"]);

    expect(schema.validate("admin", "visibility"))
      .toEqual({
        success: false,
        errors: [
          {
            path: "visibility",
            message: "Valeurs autorisées : public, private."
          }
        ]
      });
  });
});

describe("Validation des tableaux", () => {

  it("accepte un tableau de chaînes", () => {
    const schema = array(string());

    expect(validate(schema, ["Paris", "Rome"]))
      .toEqual(["Paris", "Rome"]);
  });

  it("accepte un tableau de nombres", () => {
    const schema = array(number());

    expect(validate(schema, [1, 2, 3]))
      .toEqual([1, 2, 3]);
  });

  it("accepte un tableau vide", () => {
    expect(validate(array(string()), []))
      .toEqual([]);
  });

  it("refuse une chaîne de caractères", () => {
    expect(() => validate(array(string()), "Paris"))
      .toThrow(ValidationError);
  });

  it("refuse un objet", () => {
    expect(() => validate(array(string()), {}))
      .toThrow(ValidationError);
  });

  it("refuse null", () => {
    expect(() => validate(array(string()), null))
      .toThrow(ValidationError);
  });

  it("refuse un élément invalide", () => {
    const schema = array(string());

    expect(() => validate(schema, ["Paris", 42]))
      .toThrow(ValidationError);
  });

  it("refuse un tableau trop court", () => {
    const schema = array(string(), { min: 2 });

    expect(() => validate(schema, ["Paris"]))
      .toThrow(ValidationError);
  });

  it("refuse un tableau trop long", () => {
    const schema = array(string(), { max: 2 });

    expect(() => validate(
      schema,
      ["Paris", "Rome", "Londres"]
    )).toThrow(ValidationError);
  });

  it("accepte les tailles limites", () => {
    const schema = array(string(), {
      min: 1,
      max: 2
    });

    expect(validate(schema, ["Paris"]))
      .toEqual(["Paris"]);

    expect(validate(schema, ["Paris", "Rome"]))
      .toEqual(["Paris", "Rome"]);
  });

  it("indique la position des erreurs", () => {
    const schema = array(string());

    expect(schema.validate(
      ["Paris", 42, false],
      "destinations"
    )).toEqual({
      success: false,
      errors: [
        {
          path: "destinations[1]",
          message: "Une chaîne de caractères est attendue."
        },
        {
          path: "destinations[2]",
          message: "Une chaîne de caractères est attendue."
        }
      ]
    });
  });

  it("supporte les tableaux imbriqués", () => {
    const schema = array(array(number()));

    expect(validate(schema, [[1, 2], [3, 4]]))
      .toEqual([[1, 2], [3, 4]]);
  });

  it("indique le chemin des erreurs imbriquées", () => {
    const schema = array(array(number()));

    expect(schema.validate(
      [[1, "test"]],
      "values"
    )).toEqual({
      success: false,
      errors: [
        {
          path: "values[0][1]",
          message: "Un nombre valide est attendu."
        }
      ]
    });
  });
});

describe("Validation des objets", () => {

  it("accepte un objet valide", () => {
    const schema = object({
      name: string(),
      age: number()
    });

    expect(validate(schema, {
      name: "Aurélie",
      age: 38
    })).toEqual({
      name: "Aurélie",
      age: 38
    });
  });

  it("refuse une chaîne de caractères", () => {
    expect(() => validate(object({}), "test"))
      .toThrow(ValidationError);
  });

  it("refuse null", () => {
    expect(() => validate(object({}), null))
      .toThrow(ValidationError);
  });

  it("refuse un tableau", () => {
    expect(() => validate(object({}), []))
      .toThrow(ValidationError);
  });

  it("accepte un objet vide", () => {
    expect(validate(object({}), {}))
      .toEqual({});
  });

  it("refuse un champ obligatoire absent", () => {
    const schema = object({
      name: string()
    });

    expect(() => validate(schema, {}))
      .toThrow(ValidationError);
  });

  it("refuse un champ invalide", () => {
    const schema = object({
      name: string()
    });

    expect(() => validate(schema, {
      name: 123
    })).toThrow(ValidationError);
  });

  it("supprime les champs non autorisés", () => {
    const schema = object({
      name: string()
    });

    expect(validate(schema, {
      name: "Aurélie",
      role: "admin",
      id: 42
    })).toEqual({
      name: "Aurélie"
    });
  });

  it("retourne plusieurs erreurs", () => {
    const schema = object({
      name: string(),
      age: number()
    });

    expect(schema.validate({
      name: 123,
      age: "test"
    })).toEqual({
      success: false,
      errors: [
        {
          path: "name",
          message: "Une chaîne de caractères est attendue."
        },
        {
          path: "age",
          message: "Un nombre valide est attendu."
        }
      ]
    });
  });

  it("accepte les objets imbriqués", () => {
    const schema = object({
      address: object({
        city: string()
      })
    });

    expect(validate(schema, {
      address: {
        city: "Paris"
      }
    })).toEqual({
      address: {
        city: "Paris"
      }
    });
  });

  it("indique le chemin des erreurs imbriquées", () => {
    const schema = object({
      address: object({
        city: string()
      })
    });

    expect(schema.validate({
      address: {
        city: 123
      }
    })).toEqual({
      success: false,
      errors: [
        {
          path: "address.city",
          message: "Une chaîne de caractères est attendue."
        }
      ]
    });
  });

  it("accepte un tableau dans un objet", () => {
    const schema = object({
      destinations: array(string())
    });

    expect(validate(schema, {
      destinations: ["Paris", "Rome"]
    })).toEqual({
      destinations: ["Paris", "Rome"]
    });
  });

  it("accepte un tableau d'objets", () => {
    const schema = array(
      object({
        city: string()
      })
    );

    expect(validate(schema, [
      { city: "Paris" },
      { city: "Rome" }
    ])).toEqual([
      { city: "Paris" },
      { city: "Rome" }
    ]);
  });

  it("refuse les champs hérités du prototype", () => {
    const schema = object({
      name: string()
    });

    const input: unknown = Object.create({
      name: "Test"
    });

    expect(() => validate(schema, input))
      .toThrow(ValidationError);
  });

  it("supprime les champs inconnus imbriqués", () => {
    const schema = object({
      user: object({
        name: string()
      })
    });

    expect(validate(schema, {
      user: {
        name: "Aurélie",
        role: "admin"
      }
    })).toEqual({
      user: {
        name: "Aurélie"
      }
    });
  });
});

describe("Validation des champs facultatifs", () => {

  it("accepte un champ absent", () => {
    const schema = optional(string());

    expect(validate(schema, undefined))
      .toBeUndefined();
  });

  it("accepte un champ présent et valide", () => {
    const schema = optional(string());

    expect(validate(schema, "Bonjour"))
      .toBe("Bonjour");
  });

  it("refuse un champ présent et invalide", () => {
    const schema = optional(string());

    expect(() => validate(schema, 123))
      .toThrow(ValidationError);
  });

  it("refuse null", () => {
    const schema = optional(string());

    expect(() => validate(schema, null))
      .toThrow(ValidationError);
  });

  it("accepte un objet sans champ facultatif", () => {
    const schema = object({
      title: string(),
      description: optional(string())
    });

    expect(validate(schema, {
      title: "Voyage"
    })).toEqual({
      title: "Voyage"
    });
  });

  it("conserve un champ facultatif renseigné", () => {
    const schema = object({
      description: optional(string())
    });

    expect(validate(schema, {
      description: "Mes vacances"
    })).toEqual({
      description: "Mes vacances"
    });
  });

  it("refuse un champ facultatif invalide", () => {
    const schema = object({
      description: optional(string())
    });

    expect(() => validate(schema, {
      description: 123
    })).toThrow(ValidationError);
  });
});

describe("Configuration des schémas", () => {

  it("refuse des longueurs contradictoires", () => {
    expect(() => string({ min: 10, max: 2 }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse une longueur négative", () => {
    expect(() => string({ min: -1 }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse une longueur décimale", () => {
    expect(() => string({ max: 2.5 }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse une borne infinie", () => {
    expect(() => number({ max: Infinity }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse une borne NaN", () => {
    expect(() => number({ min: NaN }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse des bornes numériques contradictoires", () => {
    expect(() => number({ min: 20, max: 10 }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse des signes contradictoires", () => {
    expect(() => number({
      positive: true,
      negative: true
    })).toThrow(SchemaConfigurationError);
  });

  it("refuse des tailles de tableau contradictoires", () => {
    expect(() => array(string(), {
      min: 5,
      max: 2
    })).toThrow(SchemaConfigurationError);
  });

  it("refuse une taille de tableau négative", () => {
    expect(() => array(string(), { min: -1 }))
      .toThrow(SchemaConfigurationError);
  });

  it("refuse une enumeration vide", () => {
    expect(() => enumeration([]))
      .toThrow(SchemaConfigurationError);
  });

  it("accepte des bornes identiques", () => {
    expect(validate(
      string({ min: 3, max: 3 }),
      "ABC"
    )).toBe("ABC");
  });

  it("accepte une longueur nulle", () => {
    expect(validate(
      string({ min: 0, max: 0 }),
      ""
    )).toBe("");
  });

  it("identifie correctement une erreur de configuration", () => {
    const error = new SchemaConfigurationError("Test");

    expect(error.name).toBe("SchemaConfigurationError");
    expect(error.message).toBe("Test");
  });
});

describe("Typage du validateur", () => {

  it("déduit le type string", () => {
    const result = validate(string(), "Paris");

    expectTypeOf(result).toEqualTypeOf<string>();
  });

  it("déduit le type number", () => {
    const result = validate(number(), 10);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it("déduit le type boolean", () => {
    const result = validate(boolean(), true);

    expectTypeOf(result).toEqualTypeOf<boolean>();
  });

  it("déduit le type d'une enumeration", () => {
    const result = validate(
      enumeration(["public", "private"]),
      "public"
    );

    expectTypeOf(result)
      .toEqualTypeOf<"public" | "private">();
  });

  it("déduit le type d'un tableau", () => {
    const result = validate(
      array(string()),
      ["Paris"]
    );

    expectTypeOf(result).toEqualTypeOf<string[]>();
  });

  it("déduit les types des propriétés d'un objet", () => {
    const schema = object({
      title: string(),
      description: optional(string()),
      isPublic: defaultValue(boolean(), false)
    });

    const result = validate(schema, {
      title: "Voyage"
    });

    expectTypeOf(result.title)
      .toEqualTypeOf<string>();

    expectTypeOf(result.description)
      .toEqualTypeOf<string | undefined>();

    expectTypeOf(result.isPublic)
      .toEqualTypeOf<boolean>();
  });
});

