import { expect, test } from "bun:test";
import { toUsage } from "../src/backends/cli.ts";

// Both CLIs report usage as input_tokens/output_tokens; the mapping is shared.

test("maps input and output tokens and totals them", () => {
  expect(toUsage({ input_tokens: 12, output_tokens: 5 })).toEqual({
    promptTokens: 12,
    completionTokens: 5,
    totalTokens: 17,
  });
});

test("a missing field counts as zero in the total", () => {
  expect(toUsage({ output_tokens: 5 })).toEqual({ promptTokens: undefined, completionTokens: 5, totalTokens: 5 });
});

test("no usage object means no usage", () => {
  expect(toUsage(undefined)).toBeUndefined();
  expect(toUsage(null)).toBeUndefined();
});

test("maps cache fields and cost when given", () => {
  expect(
    toUsage({ input_tokens: 4, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 }, 0.0123),
  ).toEqual({
    promptTokens: 4,
    completionTokens: 5,
    totalTokens: 9,
    cacheReadTokens: 100,
    cacheWriteTokens: 20,
    costUsd: 0.0123,
  });
});

test("without cache fields or cost, none of the new keys are present", () => {
  const u = toUsage({ input_tokens: 1, output_tokens: 2 })!;
  expect(Object.keys(u).sort()).toEqual(["completionTokens", "promptTokens", "totalTokens"]);
  expect("costUsd" in toUsage({ input_tokens: 1, output_tokens: 2 }, "x" as any)!).toBe(false);
});
