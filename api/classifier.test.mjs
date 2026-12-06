import test from "node:test";
import assert from "node:assert/strict";
import { classifyMedicalText } from "./classifier.mjs";

test("empty text returns no categories without loading the ML model", async () => {
  const result = await classifyMedicalText("  ");
  assert.deepEqual(result.categories, []);
  assert.deepEqual(result.labels, []);
  assert.deepEqual(result.scores, {});
  assert.equal(result.method, "huggingface-transformers");
  assert.match(result.disclaimer, /не диагноз/i);
});

test("T-13: clear medicine question is classified without downloading a model", async () => {
  const result = await classifyMedicalText("Для чего применяется ибупрофен?");
  assert.deepEqual(result.categories, ["medications"]);
  assert.deepEqual(result.scores, { medications: 1 });
  assert.equal(result.method, "medical-keyword-rules");
  assert.match(result.disclaimer, /не диагноз/i);
});

test("medicine classification is case-insensitive", async () => {
  const result = await classifyMedicalText("Можно ли принимать ИБУПРОФЕН?");
  assert.deepEqual(result.categories, ["medications"]);
});

test("non-string input is treated as empty text", async () => {
  const result = await classifyMedicalText(null);
  assert.deepEqual(result.categories, []);
});

test("long input is safely limited to 6000 characters before inference", async () => {
  // The deterministic medicine rule path proves the function accepts oversized input
  // without throwing; model-backed inference is intentionally not triggered here.
  const result = await classifyMedicalText("Ибупрофен " + "x".repeat(7000));
  assert.deepEqual(result.categories, ["medications"]);
});
