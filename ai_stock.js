// Optional, bounded replenishment for the AI-authored addition lesson.
// It is disabled until an operator explicitly enables paid on-demand authoring.
const generated = require('./generated_exercise');
const storage = require('./storage');
const { lessonDetail } = require('./engine');
const { callModel, outputText } = require('./ai_author');

const active = new Map();
let queue = Promise.resolve();

function enabled() {
  return process.env.MATHHUB_AI_AUTHORING === '1' &&
    process.env.MATHHUB_AI_ON_DEMAND === '1' &&
    process.env.MATHHUB_AI_PROVIDER === 'openai' &&
    Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL);
}

async function author(slot) {
  if (!await storage.lessonReady(generated.lessonId)) return null;
  const previous = await storage.slotVariants(generated.lessonId,slot);
  const variant = await storage.nextVariant(generated.lessonId,slot);
  if (variant > 10000) throw new Error('Exercise variant limit reached');
  const instruction = generated.instructionForSlot(lessonDetail(generated.lessonId),slot,previous);
  const body = await callModel(process.env.OPENAI_API_KEY,process.env.OPENAI_MODEL,instruction,'openai',1500);
  const content = outputText(body);
  if (!content) throw new Error('Model returned no exercise');
  return generated.importOne(JSON.parse(content),slot,variant,process.env.OPENAI_MODEL,storage);
}

function refill(slot) {
  if (!enabled()) return Promise.resolve(null);
  if (!Number.isInteger(slot) || slot < 0 || slot > 11) return Promise.reject(new Error('Invalid exercise slot'));
  if (active.has(slot)) return active.get(slot);
  const result = queue.then(() => author(slot));
  queue = result.catch(() => {});
  active.set(slot,result);
  result.then(() => active.delete(slot),() => active.delete(slot));
  return result;
}

async function prepareAfterWrong(slot) {
  if (!enabled() || (await storage.slotVariants(generated.lessonId,slot)).length >= 8) return;
  refill(slot).catch(error => console.warn(`Exercise replenishment failed: ${error.message}`));
}

module.exports = { enabled, refill, prepareAfterWrong };
