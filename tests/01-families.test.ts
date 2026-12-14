import { describe, expect, it } from "vitest";
import { maskCnic } from "../lib/ration-desk";

describe("01 Families", () => {
  it("R9-a: maskCnic masks middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });
});
