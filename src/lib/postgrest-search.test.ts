import { describe, expect, it } from "vitest";
import { literalImatchPattern } from "./postgrest-search";

describe("literalImatchPattern", () => {
  it.each([
    ["normal text", String.raw`"normal text"`],
    ["100%", String.raw`"100%"`],
    ["task_1", String.raw`"task_1"`],
    ["Doe, Jane", String.raw`"Doe, Jane"`],
    ["(demo)", String.raw`"\\(demo\\)"`],
    ['"quoted"', String.raw`"\"quoted\""`],
    [String.raw`C:\temp`, String.raw`"C:\\\\temp"`],
    ["*", String.raw`"\\*"`],
  ])("treats %j as literal search text", (value, expected) => {
    expect(literalImatchPattern(value)).toBe(expected);
  });

  it("escapes every PostgreSQL regular-expression metacharacter", () => {
    expect(literalImatchPattern(String.raw`.^$+?[]{}|`)).toBe(
      String.raw`"\\.\\^\\$\\+\\?\\[\\]\\{\\}\\|"`,
    );
  });

  it("keeps reserved punctuation inside each quoted OR operand", () => {
    const pattern = literalImatchPattern("Doe, Jane");

    expect(`name.imatch.${pattern},description.imatch.${pattern}`).toBe(
      'name.imatch."Doe, Jane",description.imatch."Doe, Jane"',
    );
  });
});
