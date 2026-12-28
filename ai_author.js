// Shared server-side model call for manual authoring and explicitly enabled replenishment.
const fs = require('node:fs');
const path = require('node:path');
const { lesson, lessonDetail, validate } = require('./engine');
const storage = require('./storage');
const { createProvider } = require('./provider');

const integerLimit = (name, fallback) => {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value < 1) throw new Error(`${name} must be a positive integer`);
  return value;
};
const today = () => new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z';
const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const qwenEndpoint = 'https://eu-central-1.maas.qwencloudapi.com/compatible-mode/v1/chat/completions';

function outputText(body) {
  if (typeof body?.output_text === 'string') return body.output_text;
  if (typeof body?.choices?.[0]?.message?.content === 'string') return body.choices[0].message.content;
  const steps = body?.steps || body?.output || [];
  if (!Array.isArray(steps)) return null;
  const texts = steps.filter(step => step?.type === 'model_output' || step?.type === 'message').flatMap(step => step.content || []).flatMap(content => {
    if (typeof content?.text === 'string') return [content.text];
    return Array.isArray(content?.parts) ? content.parts.map(part => part?.text).filter(text => typeof text === 'string') : [];
  });
  return texts.length ? texts.join('') : null;
}

function tokenUsage(body, instruction) {
  const usage = body?.usage || body?.usage_metadata || body?.usageMetadata || {};
  const inputTokens = Number(usage.input_tokens ?? usage.prompt_tokens ?? usage.inputTokenCount ?? usage.promptTokenCount ?? Math.ceil(instruction.length / 4));
  const outputTokens = Number(usage.output_tokens ?? usage.completion_tokens ?? usage.outputTokenCount ?? usage.candidatesTokenCount ?? Math.ceil((outputText(body) || '').length / 4));
  const totalTokens = Number(usage.total_tokens ?? usage.totalTokenCount ?? inputTokens + outputTokens);
  return { inputTokens: Number.isFinite(inputTokens) ? inputTokens : 0, outputTokens: Number.isFinite(outputTokens) ? outputTokens : 0, totalTokens: Number.isFinite(totalTokens) ? totalTokens : 0 };
}

function buildCandidate(scaffold, story, model) {
  if (!story || typeof story.title !== 'string' || typeof story.prompt !== 'string' || typeof story.hint !== 'string' || story.title.length > 70 || story.prompt.length > 450 || story.hint.length > 200 || !story.prompt.includes('?')) throw new Error('Invalid story response');
  const { filled, parts } = scaffold.visual;
  const numbers = (story.prompt.match(/\d+/g) || []).map(Number).sort((a,b) => a-b);
  if (JSON.stringify(numbers) !== JSON.stringify([filled,parts].sort((a,b)=>a-b))) throw new Error('Story quantities do not match the math model');
  const visualTopics = {
    music: /musik|koncert|festival|sang/i,
    study: /studie|studere|læse|opgave|undervisning|eksamen/i,
    fitness: /træn|fitness|motion|sport|løb|cykel/i,
    travel: /rejse|tog|tur|transport|bus|fly|stop/i
  };
  if (visualTopics[scaffold.visual.icon] && !visualTopics[scaffold.visual.icon].test(story.prompt)) throw new Error('Story context does not match the visual');
  return validate({ ...scaffold, title: story.title, prompt: story.prompt, hint: story.hint, source: 'ai', status: 'candidate', model });
}

async function callModel(key, model, instruction, provider = 'gemini', outputLimit = 8000, budget = {}) {
  if (!['gemini','openai','qwen'].includes(provider)) throw new Error('Unsupported AI provider');
  if (!Number.isInteger(outputLimit) || outputLimit < 1 || outputLimit > 8000) throw new Error('Invalid model output limit');
  const maxCalls = integerLimit('MATHHUB_AI_MAX_CALLS_PER_DAY', budget.maxCalls || 5);
  const maxTokens = integerLimit('MATHHUB_AI_MAX_TOKENS_PER_DAY', budget.maxTokens || 10000);
  for (let attempt = 0; attempt < 2; attempt++) {
    const usage = await storage.usageSince(today());
    if (usage.calls >= maxCalls || usage.tokens + Math.ceil(instruction.length / 4) + (provider === 'gemini' ? 0 : outputLimit) >= maxTokens) throw new Error('AI daily budget reached');
    let response, body, status = 'error';
    try {
      response = await fetch(provider === 'openai' ? 'https://api.openai.com/v1/responses' : provider === 'qwen' ? qwenEndpoint : endpoint, {
        method: 'POST', headers: provider === 'gemini' ? { 'Content-Type': 'application/json', 'x-goog-api-key': key } : { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(budget.timeoutMs || (provider === 'qwen' ? 45000 : 20000)),
        body: JSON.stringify(provider === 'openai' ? { model, input: instruction, text: { format: { type: 'json_object' } }, max_output_tokens: outputLimit } : provider === 'qwen' ? { model, messages: [{ role: 'user', content: instruction }], max_tokens: outputLimit, temperature: 0.3, enable_thinking: budget.thinking ?? true } : { model, input: instruction })
      });
      status = `http-${response.status}`;
      if (response.ok) { body = await response.json(); status = 'ok'; }
    } catch (error) {
      throw new Error(error.name === 'TimeoutError' ? 'Model request timed out' : 'Model request failed before a response');
    } finally {
      const meta = tokenUsage(body, instruction);
      await storage.addUsage({ at: new Date().toISOString(), model,
        inputTokens: meta.inputTokens, outputTokens: meta.outputTokens,
        totalTokens: meta.totalTokens, status });
    }
    if (response.ok) return body;
    if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
      await new Promise(resolve => setTimeout(resolve, 750));
      continue;
    }
    throw new Error(`Model request failed: HTTP ${response.status}`);
  }
}

async function main() {
  if (process.env.MATHHUB_AI_AUTHORING !== '1') throw new Error('Set MATHHUB_AI_AUTHORING=1 to explicitly enable a model call');
  if (process.env.MATHHUB_GEMINI_ELIGIBILITY_CONFIRMED !== '1') throw new Error('Confirm Gemini API eligibility for Mathhub before enabling authoring');
  const key = process.env.GEMINI_API_KEY, model = process.env.GEMINI_MODEL;
  if (!key || !model) throw new Error('Set GEMINI_API_KEY and GEMINI_MODEL');
  const [first, second] = process.argv.slice(2);
  const targetId = second === undefined ? lesson.id : first;
  const variant = Number(second === undefined ? first : second);
  const slot = targetId === 'HF-MAT-C-02-01' ? 7 : targetId === 'HF-MAT-C-02-02' ? 6 : null;
  if (slot === null || !Number.isInteger(variant) || variant < 0 || variant > 10000) throw new Error('Usage: node ai_author.js [HF-MAT-C-02-01|HF-MAT-C-02-02] <unused-story-variant>');
  const targetLesson = lessonDetail(targetId);
  const scaffold = createProvider().authorExercise({ lesson: targetLesson, slot, variant });
  if (await storage.exercise(scaffold.id)) throw new Error('This variant is already in the exercise bank');
  const { filled, parts } = scaffold.visual;
  const context = {music:'koncerter',study:'øveblokke',fitness:'træningspas',travel:'ture'}[scaffold.visual.icon];
  const instruction = `Du forfatter en original, kort dansk matematikopgave til HF Matematik C, lektion ${targetLesson.id}: ${targetLesson.title}. Læringsmål: ${targetLesson.objectives}. Fagligt grundlag fra manuskriptet: ${targetLesson.manuscript.slice(0, 10000)}. Skriv en naturlig historie for unge og voksne om ${context}, hvor præcis ${filled} af ${parts} er gennemført. Der må kun forekomme disse to tal i selve spørgsmålet. Spørg efter brøkdelen${targetId === 'HF-MAT-C-02-02' ? ', forkortet helt' : ''}. Returnér kun JSON med tre strenge: title, prompt, hint. Ingen facit, markup, SVG eller persondata. Titel højst 70 tegn, opgave højst 450 tegn.`;
  const result = await callModel(key, model, instruction);
  const text = outputText(result);
  if (!text) throw new Error('Model returned no story');
  const story = JSON.parse(text);
  const candidate = buildCandidate(scaffold, story, model);
  const output = path.join(__dirname, 'data', 'candidates', `${candidate.id}.json`);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(candidate, null, 2));
  console.log(output);
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { callModel, outputText, tokenUsage, buildCandidate };
