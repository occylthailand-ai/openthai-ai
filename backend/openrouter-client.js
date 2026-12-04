// OpenRouter wrapper — exposes the subset of the Anthropic SDK interface the
// server uses: messages.create({ model, max_tokens, messages, system, stream }).
//
// When `stream: true` is requested, the Anthropic SDK returns an async-iterable
// of events. The previous inline wrapper ignored `stream` and returned a plain
// object, so every `for await (const ev of stream)` in /api/chat/stream and
// /api/generate/stream threw "stream is not async iterable" in production
// (where only OPENROUTER_API_KEY is set). We now return an async-iterable that
// yields Anthropic-shaped `content_block_delta` events.

export const OPENROUTER_MODEL_MAP = {
  'claude-haiku-4-5-20251001': 'anthropic/claude-haiku-4-5',
  'claude-haiku-4-5':          'anthropic/claude-haiku-4-5',
  'claude-sonnet-4-5':         'anthropic/claude-sonnet-4-5',
  'claude-3-haiku-20240307':   'anthropic/claude-3-haiku',
};

export function mapOpenRouterModel(model = '') {
  return OPENROUTER_MODEL_MAP[model] || (model.startsWith('claude') ? `anthropic/${model}` : model);
}

export function createOpenRouterClient({ apiKey, fetchImpl = globalThis.fetch, referer = 'https://www.openthai-ai.com', title = 'Openthai.ai' } = {}) {
  async function complete({ model, max_tokens, messages, system }) {
    const msgs = system ? [{ role: 'system', content: system }, ...messages] : messages;
    const res = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': referer,
        'X-Title': title,
      },
      body: JSON.stringify({ model: mapOpenRouterModel(model), max_tokens, messages: msgs }),
    });
    const data = await res.json().catch(() => null);
    if (!data) throw new Error(`OpenRouter HTTP ${res.status}: invalid JSON`);
    if (data.error) throw new Error(data.error.message || 'OpenRouter error');
    const text = data.choices?.[0]?.message?.content;
    if (typeof text !== 'string') throw new Error(`OpenRouter HTTP ${res.status}: empty response`);
    return text;
  }

  return {
    messages: {
      create: async (params) => {
        const text = await complete(params);
        if (params.stream) {
          // Anthropic-compatible event stream (single delta — enough for SSE UX)
          return {
            async *[Symbol.asyncIterator]() {
              yield { type: 'message_start' };
              if (text) yield { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } };
              yield { type: 'message_stop' };
            },
          };
        }
        return { content: [{ type: 'text', text }] };
      },
    },
  };
}
