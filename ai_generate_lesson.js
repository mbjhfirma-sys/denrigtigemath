// Batch authoring runs manually, server-side, with a configured API key.
// It saves only a fully validated batch of reusable exercises.
const { callModel, outputText } = require('./ai_author');
const { lessonDetail } = require('./engine');
const storage = require('./storage');
const generated = require('./generated_exercise');

async function main() {
  if (process.env.MATHHUB_AI_AUTHORING !== '1') throw new Error('Set MATHHUB_AI_AUTHORING=1 to explicitly enable a paid model call');
  const provider = process.env.MATHHUB_AI_PROVIDER || 'openai';
  if (provider === 'gemini' && process.env.MATHHUB_GEMINI_ELIGIBILITY_CONFIRMED !== '1') throw new Error('Confirm Gemini API eligibility before authoring');
  if (!['openai','gemini','qwen'].includes(provider)) throw new Error('Unsupported AI provider');
  const key = provider === 'openai' ? process.env.OPENAI_API_KEY : provider === 'qwen' ? process.env.qwen_apikey || process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY : process.env.GEMINI_API_KEY;
  const model = provider === 'openai' ? process.env.OPENAI_MODEL || 'gpt-6-luna' : provider === 'qwen' ? process.env.QWEN_MODEL || 'qwen3.8-flash' : process.env.GEMINI_MODEL;
  if (!key || !model) throw new Error('Set a server-side API key and model for the selected provider');
  const [id, number] = process.argv.slice(2);
  const variant = Number(number);
  if (id !== generated.lessonId || !Number.isInteger(variant) || variant < 0 || variant > 10000) throw new Error('Usage: node ai_generate_lesson.js HF-MAT-C-02-03 <variant>');
  if (await storage.exercise(`${id}-0-${variant}`)) throw new Error('This variant is already in the bank');
  const firstBatch=await Promise.all(Array.from({length:12},async(_,slot)=>(await storage.slotVariants(id,slot))[0]));
  if (variant>0 && firstBatch.some(item=>!item)) throw new Error('Generate the first complete lesson batch before a replacement variant');
  const plan=variant===0?'':`\nFastlagt plan fra første parti: ${JSON.stringify(firstBatch.map((item,slot)=>({slot,objective:item.objective,denominatorPattern:generated.denominatorProfile(item.values)})))}. Hver position skal teste samme objective og samme nævnerstruktur som første parti. equal = ens nævnere; one-divides-other = den ene nævner går op i den anden; coprime = nævnerne er indbyrdes primiske; shared-factor = fælles faktor uden at den ene går op i den anden. Brug nye værdier.`;
  const body = await callModel(key,model,generated.instruction(lessonDetail(id),variant)+plan,provider);
  const content = outputText(body);
  if (!content) throw new Error('Model returned no exercises');
  const exercises = await generated.importBatch(JSON.parse(content),variant,model,storage);
  console.log(`Saved ${exercises.length} validated exercises for ${id}; variant ${variant}.`);
  console.log(await storage.lessonReady(id) ? 'Lesson is ready in the learning path.' : 'Generate more variants before this lesson becomes available to students.');
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
