const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const APP_REFERER = 'https://knan-prime.app';
const APP_TITLE = 'KNΛN PRIMƎ';

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface StreamOptions {
  model: string;
  messages: Message[];
  apiKey: string;
  signal?: AbortSignal;
  temperature?: number;
  maxTokens?: number;
}

export async function* streamMessage(options: StreamOptions): AsyncGenerator<string, void, unknown> {
  const { model, messages, apiKey, signal, temperature = 0.7, maxTokens = 2048 } = options;

  if (!apiKey) throw new Error('No API key');

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': APP_REFERER,
      'X-Title': APP_TITLE,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature,
      max_tokens: maxTokens,
    }),
    signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as any)?.error?.message || `API error ${response.status}`;
    throw new Error(msg);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;

        try {
          const json = JSON.parse(trimmed.slice(6));
          const content = json.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch {
          // skip invalid JSON lines
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
