
import { describe, it, expect } from "vitest";
import { frameworkName } from "./index.js";

describe("Framework Node.js", () => {
  it("doit retourner le nom du framework", () => {
    expect(frameworkName).toBe("Framework Node.js");
  });
});
