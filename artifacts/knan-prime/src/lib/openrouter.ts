const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const APP_REFERER = typeof window !== 'undefined' ? window.location.origin : 'https://knan-prime.app';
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

export async function* streamMessage(
  options: StreamOptions,
): AsyncGenerator<string, void, unknown> {
  const { model, messages, apiKey, signal, temperature = 0.7, maxTokens = 2048 } = options;

  if (!apiKey) throw new Error('No API key configured');

  const payload = {
    model,
    messages,
    stream: true,
    temperature,
    max_tokens: maxTokens,
  };

  console.log(`[OR] → ${model}`);

  let response: Response;
  try {
    response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': APP_REFERER,
        'X-Title': APP_TITLE,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (fetchErr: unknown) {
    const fe = fetchErr as Error;
    if (fe.name === 'AbortError') throw fe;
    console.error(`[OR] fetch failed for ${model}:`, fe.message);
    throw new Error(`Network error: ${fe.message}`);
  }

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      errMsg = body?.error?.message || body?.error || errMsg;
    } catch {
      // ignore JSON parse failure
    }
    console.error(`[OR] ${model} API error:`, errMsg);
    throw new Error(errMsg);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body stream');

  const decoder = new TextDecoder();
  let buffer = '';
  let chunkCount = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;

        try {
          const json = JSON.parse(trimmed.slice(6));
          // content can live in delta.content or delta.reasoning_content (thinking models)
          const text: string | undefined =
            json.choices?.[0]?.delta?.content ??
            json.choices?.[0]?.delta?.reasoning_content;
          if (text) {
            chunkCount++;
            yield text;
          }
        } catch {
          // malformed SSE line — skip
        }
      }
    }
    console.log(`[OR] ✓ ${model} — ${chunkCount} chunks`);
  } finally {
    reader.releaseLock();
  }
}
