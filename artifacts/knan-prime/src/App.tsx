import { useState, useRef, useEffect, useCallback } from 'react';
import { TerminalGame } from './components/TerminalGame';
import { streamMessage, type Message } from './lib/openrouter';
import { FAST_MODELS, PRIME_MODELS, getModels, type Model, type Mode } from './lib/models';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ModelResult {
  modelId: string;
  name: string;
  label: string;
  color: string;
  content: string;
  done: boolean;
  error: string | null;
  startTime: number;
  endTime: number | null;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: Mode;
  results?: ModelResult[];
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

function selectWinner(results: ModelResult[]): ModelResult | null {
  const good = results.filter((r) => !r.error && r.content.trim().length > 0);
  if (good.length === 0) return null;
  return good.reduce((best, curr) => (curr.content.length > best.content.length ? curr : best));
}

// ─── Race Card ────────────────────────────────────────────────────────────────

function RaceCard({ result }: { result: ModelResult }) {
  const elapsed = result.endTime
    ? ((result.endTime - result.startTime) / 1000).toFixed(1)
    : ((Date.now() - result.startTime) / 1000).toFixed(1);

  return (
    <div
      className="race-card"
      style={result.done && !result.error ? { borderColor: `${result.color}55` } : undefined}
    >
      <div className="race-card-header">
        <span className="race-label" style={{ color: result.color }}>
          {result.label}
        </span>
        <span className="race-time">{elapsed}s</span>
        {!result.done && <span className="race-dot" style={{ background: result.color }} />}
        {result.done && !result.error && <span className="race-done">✓</span>}
        {result.error && <span className="race-error-x">✗</span>}
      </div>
      <div className="race-card-content">
        {result.error ? (
          <span style={{ color: '#e74c3c', fontSize: '10px' }}>{result.error}</span>
        ) : result.content ? (
          result.content
        ) : (
          <span className="cursor-blink">_</span>
        )}
      </div>
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────────

function Settings({
  apiKey,
  mode,
  onSave,
  onClose,
}: {
  apiKey: string;
  mode: Mode;
  onSave: (key: string, mode: Mode) => void;
  onClose: () => void;
}) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [localMode, setLocalMode] = useState<Mode>(mode);

  const models = localMode === 'fast' ? FAST_MODELS : PRIME_MODELS;

  return (
    <div
      className="settings-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="settings-panel">
        <div className="settings-header">
          <span className="settings-title">SETTINGS</span>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close settings"
            style={{ width: 28, height: 28 }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M1 1l10 10M11 1L1 11" />
            </svg>
          </button>
        </div>

        {/* API Key */}
        <div className="settings-section">
          <label className="settings-label">OPENROUTER API KEY</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              className="settings-input"
              value={localKey}
              onChange={(e) => setLocalKey(e.target.value)}
              placeholder="sk-or-v1-..."
              autoComplete="off"
              style={{ paddingRight: 36 }}
            />
            <button
              onClick={() => setShowKey((s) => !s)}
              style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', padding: 2,
              }}
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          <p className="settings-hint">
            Stored locally in your browser only.{' '}
            <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer">
              Get a free key at openrouter.ai →
            </a>
          </p>
        </div>

        {/* Mode */}
        <div className="settings-section">
          <label className="settings-label">RACE MODE</label>
          <div className="mode-section">
            <button
              className={`mode-option ${localMode === 'fast' ? 'active-fast' : ''}`}
              onClick={() => setLocalMode('fast')}
            >
              <div
                className="mode-option-name"
                style={{ color: localMode === 'fast' ? 'var(--blue)' : 'var(--text-dim)' }}
              >
                FAST
              </div>
              <div className="mode-option-count">{FAST_MODELS.length} models</div>
            </button>
            <button
              className={`mode-option ${localMode === 'prime' ? 'active-prime' : ''}`}
              onClick={() => setLocalMode('prime')}
            >
              <div
                className="mode-option-name"
                style={{ color: localMode === 'prime' ? 'var(--purple)' : 'var(--text-dim)' }}
              >
                PRIMƎ
              </div>
              <div className="mode-option-count">{PRIME_MODELS.length} models</div>
            </button>
          </div>
        </div>

        {/* Model list */}
        <div className="settings-section">
          <label className="settings-label">
            {localMode === 'fast' ? 'FAST' : 'PRIMƎ'} MODELS ({models.length})
          </label>
          <div className="model-list">
            {models.map((m) => (
              <div key={m.id} className="model-item">
                <span className="model-dot" style={{ background: m.color }} />
                <span className="model-label" style={{ color: m.color }}>
                  {m.label}
                </span>
                <span className="model-id">{m.id.replace(':free', '')}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          className="settings-save-btn"
          onClick={() => { onSave(localKey.trim(), localMode); onClose(); }}
        >
          SAVE & CLOSE
        </button>
      </div>
    </div>
  );
}

// ─── Assistant Message ────────────────────────────────────────────────────────

function AssistantMessage({ message }: { message: ChatMessage }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="message assistant">
      <div className="message-bubble" style={{ whiteSpace: 'pre-wrap' }}>
        {message.content}
      </div>
      <div className="message-meta">
        <span className="winner-badge">
          {message.mode === 'fast' ? '⚡ FAST' : '◈ PRIMƎ'}
        </span>
        {message.results && message.results.length > 0 && (
          <button className="expand-btn" onClick={() => setExpanded((e) => !e)}>
            {expanded ? 'hide' : `${message.results.length} models ↓`}
          </button>
        )}
      </div>
      {expanded && message.results && (
        <div className="race-results">
          {message.results
            .slice()
            .sort((a, b) => b.content.length - a.content.length)
            .map((r, i) => (
              <div key={r.modelId} className={`race-result-item ${i === 0 && !r.error ? 'winner' : ''}`}>
                <span className="race-result-label" style={{ color: r.color }}>
                  {r.label}
                </span>
                <span
                  className="race-result-content"
                  style={{ color: r.error ? '#e74c3c' : undefined }}
                >
                  {r.error ? `✗ ${r.error}` : r.content || '—'}
                </span>
                <span className="race-result-time">
                  {r.endTime ? `${((r.endTime - r.startTime) / 1000).toFixed(1)}s` : '—'}
                </span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [apiKey, setApiKey] = useState<string>(() => {
    const envKey = (import.meta.env.VITE_OPENROUTER_API_KEY || '').trim().replace(/[^\x20-\x7E]/g, '');
    if (envKey && envKey.length >= 10) return envKey;
    return localStorage.getItem('knan_api_key') ?? '';
  });
  const [mode, setMode] = useState<Mode>(
    () => (localStorage.getItem('knan_mode') as Mode) ?? 'fast',
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isRacing, setIsRacing] = useState(false);
  const [modelResults, setModelResults] = useState<Map<string, ModelResult>>(new Map());
  const [showSettings, setShowSettings] = useState(false);

  // ── Refs that are always current without React timing issues ──────────────
  // Content buffers: updated synchronously in the for-await loop.
  // This fixes the critical stale-ref bug where chunks were being lost because
  // modelResultsRef was only updated *inside* async setState callbacks.
  const contentBuffers = useRef<Map<string, string>>(new Map());
  const raceModels = useRef<Model[]>([]);
  const raceStartTime = useRef<number>(0);
  const abortControllers = useRef<Map<string, AbortController>>(new Map());

  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const resizeTextarea = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, []);

  // ── Stop ──────────────────────────────────────────────────────────────────

  const handleStop = useCallback(() => {
    abortControllers.current.forEach((ac) => ac.abort());
    abortControllers.current.clear();

    // Read from synchronous buffers — always up to date
    const results: ModelResult[] = raceModels.current.map((m) => ({
      modelId: m.id,
      name: m.name,
      label: m.label,
      color: m.color,
      content: contentBuffers.current.get(m.id) ?? '',
      error: null,
      done: true,
      startTime: raceStartTime.current,
      endTime: Date.now(),
    }));

    const winner = selectWinner(results);
    if (winner?.content) {
      setMessages((prev) => [
        ...prev,
        {
          id: `stop${Date.now()}`,
          role: 'assistant',
          content: winner.content,
          mode,
          results,
        },
      ]);
    }

    setIsRacing(false);
    setModelResults(new Map());
    contentBuffers.current = new Map();
  }, [mode]);

  // ── Send ──────────────────────────────────────────────────────────────────

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isRacing || !apiKey) return;

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    const userMsg: ChatMessage = { id: `u${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);

    const models = getModels(mode);
    console.log('[KNAN] Race start —', mode.toUpperCase(), '—', models.map((m) => m.label).join(', '));

    // Build message history for API
    const history: Message[] = [...messages, userMsg].map((m) => ({
      role: m.role as Message['role'],
      content: m.content,
    }));

    // ── Local Maps updated SYNCHRONOUSLY in for-await loops ─────────────────
    // These are plain JS objects, not React state — no batching, no stale refs.
    const cBuf = new Map<string, string>();   // accumulated content per model
    const eBuf = new Map<string, string>();   // error message per model
    const tBuf = new Map<string, number>();   // endTime per model

    const startTime = Date.now();
    raceStartTime.current = startTime;
    raceModels.current = models;
    contentBuffers.current = cBuf;

    // Initialise display state
    const initialMap = new Map<string, ModelResult>();
    for (const m of models) {
      cBuf.set(m.id, '');
      initialMap.set(m.id, {
        modelId: m.id, name: m.name, label: m.label, color: m.color,
        content: '', done: false, error: null, startTime, endTime: null,
      });
    }
    setModelResults(initialMap);
    setIsRacing(true);

    // ── Race ────────────────────────────────────────────────────────────────
    const promises = models.map(async (model: Model) => {
      const ac = new AbortController();
      abortControllers.current.set(model.id, ac);

      try {
        const stream = streamMessage({
          model: model.id,
          messages: history,
          apiKey,
          signal: ac.signal,
        });

        for await (const chunk of stream) {
          // 1. Update the synchronous buffer immediately
          cBuf.set(model.id, (cBuf.get(model.id) ?? '') + chunk);
          const latest = cBuf.get(model.id)!;

          // 2. Push to React display state (fire-and-forget for UI only)
          setModelResults((prev) => {
            const next = new Map(prev);
            const ex = next.get(model.id);
            if (!ex) return prev;
            next.set(model.id, { ...ex, content: latest });
            return next;
          });
        }

        // Model finished successfully
        tBuf.set(model.id, Date.now());
        const finalContent = cBuf.get(model.id) ?? '';
        console.log(`[KNAN] ✓ ${model.label}: ${finalContent.length} chars`);

        setModelResults((prev) => {
          const next = new Map(prev);
          const ex = next.get(model.id);
          if (!ex) return prev;
          next.set(model.id, {
            ...ex, content: finalContent, done: true, endTime: tBuf.get(model.id)!,
          });
          return next;
        });
      } catch (err: unknown) {
        const e = err as Error;
        if (e.name === 'AbortError') return;
        const errMsg = (e.message ?? 'Unknown error').slice(0, 120);
        console.warn(`[KNAN] ✗ ${model.label}:`, errMsg);
        eBuf.set(model.id, errMsg);
        tBuf.set(model.id, Date.now());

        setModelResults((prev) => {
          const next = new Map(prev);
          const ex = next.get(model.id);
          if (!ex) return prev;
          next.set(model.id, { ...ex, done: true, error: errMsg, endTime: tBuf.get(model.id)! });
          return next;
        });
      } finally {
        abortControllers.current.delete(model.id);
      }
    });

    await Promise.all(promises);

    // ── Build final results from synchronous buffers — always correct ────────
    const finalResults: ModelResult[] = models.map((m) => ({
      modelId: m.id, name: m.name, label: m.label, color: m.color,
      content: cBuf.get(m.id) ?? '',
      error: eBuf.get(m.id) ?? null,
      done: true,
      startTime,
      endTime: tBuf.get(m.id) ?? Date.now(),
    }));

    const winner = selectWinner(finalResults);
    console.log(
      '[KNAN] Race done. Winner:', winner?.label ?? 'none',
      '| chars:', winner?.content.length ?? 0,
    );

    let displayContent: string;
    if (winner?.content) {
      displayContent = winner.content;
    } else {
      // All models failed — surface real errors so user knows why
      const errLines = finalResults
        .filter((r) => r.error)
        .map((r) => `${r.label}: ${r.error}`);
      displayContent =
        errLines.length > 0
          ? `All models failed:\n${errLines.join('\n')}`
          : 'No response received from any model. Check your API key and network connection.';
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a${Date.now()}`,
        role: 'assistant',
        content: displayContent,
        mode,
        results: finalResults,
      },
    ]);

    setIsRacing(false);
    setModelResults(new Map());
    contentBuffers.current = new Map();
  }, [input, isRacing, apiKey, mode, messages]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveSettings = (key: string, newMode: Mode) => {
    setApiKey(key);
    setMode(newMode);
    localStorage.setItem('knan_api_key', key);
    localStorage.setItem('knan_mode', newMode);
  };

  const doneCount = Array.from(modelResults.values()).filter((r) => r.done).length;
  const totalCount = modelResults.size;

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo">
          KNΛN PRIMƎ
          <span>{mode === 'fast' ? 'FAST' : 'PRIMƎ'}</span>
        </div>
        <div className="header-actions">
          <div className="mode-toggle">
            <button
              className={`mode-btn ${mode === 'fast' ? 'active-fast' : ''}`}
              onClick={() => { setMode('fast'); localStorage.setItem('knan_mode', 'fast'); }}
            >
              FAST
            </button>
            <button
              className={`mode-btn ${mode === 'prime' ? 'active-prime' : ''}`}
              onClick={() => { setMode('prime'); localStorage.setItem('knan_mode', 'prime'); }}
            >
              PRIMƎ
            </button>
          </div>
          <button className="icon-btn" onClick={() => setShowSettings(true)} aria-label="Settings">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
          </button>
        </div>
      </header>

      {/* No API key warning */}
      {!apiKey && (
        <div className="no-key-bar">
          <span>No API key — add one to start racing</span>
          <button className="no-key-link" onClick={() => setShowSettings(true)}>
            ADD KEY →
          </button>
        </div>
      )}

      {/* Chat area */}
      <div className="chat-area">
        {messages.length === 0 && !isRacing && (
          <div className="empty-state">
            <div className="empty-logo">KNΛN PRIMƎ</div>
            <p>Multi-model race. Free models. No limits.</p>
            <p style={{ marginTop: 4 }}>
              {mode === 'fast'
                ? `${FAST_MODELS.length} models racing in parallel`
                : `${PRIME_MODELS.length} models racing in parallel`}
            </p>
          </div>
        )}
        {messages.map((msg) =>
          msg.role === 'user' ? (
            <div key={msg.id} className="message user">
              <div className="message-bubble">{msg.content}</div>
            </div>
          ) : (
            <AssistantMessage key={msg.id} message={msg} />
          ),
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Live race cards */}
      {isRacing && modelResults.size > 0 && (
        <div className="racing-view">
          <div className="racing-header">
            <div className="racing-header-left">
              <span className="racing-indicator" />
              <span>RACING</span>
            </div>
            <span className="racing-progress">{doneCount}/{totalCount} done</span>
          </div>
          <div className="race-cards-container">
            {Array.from(modelResults.values()).map((r) => (
              <RaceCard key={r.modelId} result={r} />
            ))}
          </div>
        </div>
      )}

      {/* Terminal game */}
      <TerminalGame isVisible={isRacing} />

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-wrap">
          <textarea
            ref={textareaRef}
            className="chat-textarea"
            value={input}
            onChange={(e) => { setInput(e.target.value); resizeTextarea(); }}
            onKeyDown={handleKeyDown}
            placeholder={
              !apiKey
                ? 'Add API key in settings…'
                : isRacing
                ? 'Race in progress…'
                : `Ask anything — ${mode === 'fast' ? FAST_MODELS.length : PRIME_MODELS.length} models will race`
            }
            disabled={!apiKey || isRacing}
            rows={1}
          />
        </div>
        {isRacing ? (
          <button className="stop-btn" onClick={handleStop} aria-label="Stop race">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="4" y="4" width="16" height="16" rx="2" />
            </svg>
          </button>
        ) : (
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!input.trim() || !apiKey || isRacing}
            aria-label="Send"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        )}
      </div>

      {/* Settings modal */}
      {showSettings && (
        <Settings
          apiKey={apiKey}
          mode={mode}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
