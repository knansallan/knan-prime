export interface Model {
  id: string;
  name: string;
  label: string;
  color: string;
}

// ─── FAST mode: 4 small fast models ───────────────────────────────────────────
export const FAST_MODELS: Model[] = [
  {
    id: 'meta-llama/llama-3.2-3b-instruct:free',
    name: 'Llama 3.2 3B',
    label: 'LLAMA',
    color: '#1cc9b2',
  },
  {
    id: 'openai/gpt-oss-20b:free',
    name: 'GPT OSS 20B',
    label: 'GPT-OSS',
    color: '#4285f4',
  },
  {
    id: 'nvidia/nemotron-nano-9b-v2:free',
    name: 'Nemotron Nano 9B',
    label: 'NEMOTRON',
    color: '#00d2ff',
  },
  {
    id: 'z-ai/glm-4.5-air:free',
    name: 'GLM-4.5 Air',
    label: 'GLM',
    color: '#f39c12',
  },
];

// ─── PRIMƎ mode: 10 larger models ─────────────────────────────────────────────
export const PRIME_MODELS: Model[] = [
  {
    id: 'deepseek/deepseek-v4-flash:free',
    name: 'DeepSeek V4 Flash',
    label: 'DEEPSEEK',
    color: '#ff6b35',
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct:free',
    name: 'Llama 3.3 70B',
    label: 'LLAMA-70B',
    color: '#1cc9b2',
  },
  {
    id: 'qwen/qwen3-coder:free',
    name: 'Qwen3 Coder',
    label: 'QWEN',
    color: '#e74c3c',
  },
  {
    id: 'google/gemma-4-31b-it:free',
    name: 'Gemma 4 31B',
    label: 'GEMMA',
    color: '#0f9d58',
  },
  {
    id: 'nvidia/nemotron-3-super-120b-a12b:free',
    name: 'Nemotron Super 120B',
    label: 'NEMOTRON-120B',
    color: '#00d2ff',
  },
  {
    id: 'openai/gpt-oss-120b:free',
    name: 'GPT OSS 120B',
    label: 'GPT-OSS-120B',
    color: '#4285f4',
  },
  {
    id: 'nousresearch/hermes-3-llama-3.1-405b:free',
    name: 'Hermes 3 405B',
    label: 'HERMES',
    color: '#9b59b6',
  },
  {
    id: 'arcee-ai/trinity-large-thinking:free',
    name: 'Trinity Large Thinking',
    label: 'TRINITY',
    color: '#e67e22',
  },
  {
    id: 'minimax/minimax-m2.5:free',
    name: 'MiniMax M2.5',
    label: 'MINIMAX',
    color: '#27ae60',
  },
  {
    id: 'poolside/laguna-m.1:free',
    name: 'Laguna M.1',
    label: 'LAGUNA',
    color: '#c0392b',
  },
];

export type Mode = 'fast' | 'prime';

export function getModels(mode: Mode): Model[] {
  return mode === 'fast' ? FAST_MODELS : PRIME_MODELS;
}
