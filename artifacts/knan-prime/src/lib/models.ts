export interface Model {
  id: string;
  name: string;
  label: string;
  color: string;
}

// ─── FAST mode: 5 quick, reliable free models ─────────────────────────────────
export const FAST_MODELS: Model[] = [
  {
    id: 'google/gemini-2.0-flash-exp:free',
    name: 'Gemini 2.0 Flash',
    label: 'GEMINI',
    color: '#4285f4',
  },
  {
    id: 'meta-llama/llama-4-scout:free',
    name: 'Llama 4 Scout',
    label: 'LLAMA',
    color: '#1cc9b2',
  },
  {
    id: 'deepseek/deepseek-chat-v3-0324:free',
    name: 'DeepSeek V3',
    label: 'DEEPSEEK',
    color: '#ff6b35',
  },
  {
    id: 'qwen/qwen3-235b-a22b:free',
    name: 'Qwen3 235B',
    label: 'QWEN',
    color: '#e74c3c',
  },
  {
    id: 'mistralai/mistral-small-3.1-24b-instruct:free',
    name: 'Mistral Small 3.1',
    label: 'MISTRAL',
    color: '#f39c12',
  },
];

// ─── PRIMƎ mode: 11 models (FAST + 6 more) ────────────────────────────────────
export const PRIME_MODELS: Model[] = [
  ...FAST_MODELS,
  {
    id: 'meta-llama/llama-4-maverick:free',
    name: 'Llama 4 Maverick',
    label: 'MAVERICK',
    color: '#9b59b6',
  },
  {
    id: 'nvidia/llama-3.1-nemotron-70b-instruct:free',
    name: 'Nemotron 70B',
    label: 'NEMOTRON',
    color: '#00d2ff',
  },
  {
    id: 'microsoft/phi-4-reasoning-plus:free',
    name: 'Phi-4 Reasoning+',
    label: 'PHI-4',
    color: '#27ae60',
  },
  {
    id: 'deepseek/deepseek-r1:free',
    name: 'DeepSeek R1',
    label: 'R1',
    color: '#e67e22',
  },
  {
    id: 'qwen/qwen3-30b-a3b:free',
    name: 'Qwen3 30B',
    label: 'QWEN-30',
    color: '#c0392b',
  },
  {
    id: 'google/gemma-3-27b-it:free',
    name: 'Gemma 3 27B',
    label: 'GEMMA',
    color: '#0f9d58',
  },
];

export type Mode = 'fast' | 'prime';

export function getModels(mode: Mode): Model[] {
  return mode === 'fast' ? FAST_MODELS : PRIME_MODELS;
}
