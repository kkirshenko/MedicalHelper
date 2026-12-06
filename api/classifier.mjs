const MODEL_ID = process.env.HF_CLASSIFIER_MODEL || "Xenova/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7";
const LABELS = [
  ["symptoms", "симптомы и жалобы на самочувствие"],
  ["medications", "лекарства, препараты, дозировки и побочные эффекты"],
  ["tests", "анализы, лабораторные исследования и медицинские обследования"],
  ["doctor_recommendations", "рекомендации врача, назначения и консультации специалистов"]
];
const LABEL_NAMES = Object.fromEntries(LABELS.map(([id, label]) => [id, label]));
const DISCLAIMER = "Автоматическая тематическая классификация может ошибаться. Это не диагноз, не рекомендация по лечению и не оценка срочности медицинской помощи.";
const MIN_CLASSIFICATION_SCORE = 0.35;
let classifierPromise;

const MEDICATION_TERMS = [
  "ибупрофен", "ibuprofen", "нурофен", "парацетамол", "paracetamol", "ацетаминофен",
  "аспирин", "aspirin", "анальгин", "кеторол", "кеторолак", "диклофенак", "нимесулид",
  "амоксициллин", "азитромицин", "омепразол", "лоратадин", "цетиризин", "метформин",
  "инсулин", "антибиотик", "лекарство", "лекарства", "препарат", "препараты",
  "таблетка", "таблетки", "дозировка", "дозу", "побочный эффект", "побочные эффекты"
];

function classifyByClearMedicationIntent(text) {
  const normalized = text.toLocaleLowerCase("ru");
  const mentionsMedication = MEDICATION_TERMS.some(term => normalized.includes(term));
  if (!mentionsMedication) return null;

  const medicationQuestion = /для чего|от чего|зачем|как действует|как принимать|можно ли принимать|дозиров|побочн|противопоказан|что за препарат|что такое ибупрофен|что такое парацетамол/i.test(normalized);
  if (!medicationQuestion && !/ибупрофен|ibuprofen|нурофен|парацетамол|paracetamol|аспирин|анальгин|кеторол|диклофенак|омепразол/i.test(normalized)) return null;

  return {
    categories: ["medications"],
    labels: [LABEL_NAMES.medications],
    scores: { medications: 1 },
    method: "medical-keyword-rules",
    model: "medical-keyword-rules",
    disclaimer: DISCLAIMER
  };
}

async function getClassifier() {
  if (!classifierPromise) {
    console.log(`Loading medical text classifier: ${MODEL_ID}`);
    classifierPromise = import("@huggingface/transformers")
      .then(({ pipeline }) => pipeline("zero-shot-classification", MODEL_ID, { device: "cpu" }))
      .then(model => {
        console.log("Medical text classifier is ready.");
        return model;
      })
      .catch(error => {
        classifierPromise = undefined;
        console.error("Could not load medical text classifier:", error instanceof Error ? error.message : error);
        throw error;
      });
  }
  return classifierPromise;
}

export async function classifyMedicalText(value) {
  const text = typeof value === "string" ? value.trim().slice(0, 6000) : "";
  if (!text) return { categories: [], labels: [], scores: {}, method: "huggingface-transformers", model: MODEL_ID, disclaimer: DISCLAIMER };

  const ruleBasedResult = classifyByClearMedicationIntent(text);
  if (ruleBasedResult) return ruleBasedResult;

  try {
    const model = await getClassifier();
    const output = await model(text, LABELS.map(([, label]) => label), { multi_label: false });
    const allScores = {};
    output.labels.forEach((label, index) => {
      const entry = LABELS.find(([, candidate]) => candidate === label);
      if (entry) allScores[entry[0]] = Number(output.scores[index] || 0);
    });

    // Single-label inference prevents one question from being assigned to unrelated
    // categories just because several labels independently receive moderate scores.
    const ranked = LABELS
      .map(([id]) => ({ id, score: allScores[id] || 0 }))
      .sort((a, b) => b.score - a.score);
    const best = ranked[0];
    const selected = best && best.score >= MIN_CLASSIFICATION_SCORE ? [best] : [];

    const categories = selected.map(item => item.id);
    return {
      categories,
      labels: categories.map(id => LABEL_NAMES[id]),
      scores: Object.fromEntries(selected.map(({ id, score }) => [id, Number(score.toFixed(3))])),
      method: "huggingface-transformers",
      model: MODEL_ID,
      disclaimer: DISCLAIMER
    };
  } catch (error) {
    console.error("Hugging Face classifier failed:", error instanceof Error ? error.message : error);
    throw error;
  }
}
