const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const APP_REFERER = 'https://knansallan.github.io/knan-prime';
const APP_TITLE = 'KNAN PRIME';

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

  const cleanKey = apiKey.trim().replace(/[^\x20-\x7E]/g, '');
  if (!cleanKey || cleanKey.length < 10) throw new Error('No API key configured');

  const payload = {
    model,
    messages,
    stream: true,
    temperature,
    max_tokens: maxTokens,
  };

  console.log(`[OR] → ${model}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${cleanKey}`,
    'HTTP-Referer': APP_REFERER,
    'X-Title': APP_TITLE,
  };

  let response: Response;
  try {
    response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers,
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
      console.error(`[OR] ${model} API error (${response.status}):`, JSON.stringify(body));
    } catch {
      // ignore JSON parse failure
    }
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
          const text: string | undefined =
            json.choices?.[0]?.delta?.content ??
            json.choices?.[0]?.delta?.reasoning_content;
          if (text) {
            chunkCount++;
            yield text;
          }
        } catch {
          console.warn('[OR] SSE parse error, skipping line:', trimmed.slice(0, 80));
        }
      }
    }
    console.log(`[OR] ✓ ${model} — ${chunkCount} chunks`);
  } finally {
    reader.releaseLock();
  }
}
