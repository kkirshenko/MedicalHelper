import test from "node:test";
import assert from "node:assert/strict";
import { classifyMedicalText } from "./classifier.mjs";

test("blank text returns no categories without loading a model", async () => {
  const result = await classifyMedicalText("  ");
  assert.deepEqual(result.categories, []);
  assert.equal(result.method, "huggingface-transformers");
  assert.match(result.disclaimer, /не диагноз/i);
});
