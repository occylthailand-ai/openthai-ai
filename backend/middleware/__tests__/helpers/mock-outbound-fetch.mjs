// Test preload (node --import): intercept outbound fetch to the LINE Messaging API
// and Supabase REST so webhook tests can inspect reply payloads offline.
// Captured calls are POSTed to MOCK_CAPTURE_URL. Nothing leaves the machine.
const capture = process.env.MOCK_CAPTURE_URL;
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : (input?.url ?? String(input));
  const mockSupabase = process.env.MOCK_SUPABASE_URL;
  if (/^https:\/\/api\.line\.me\//.test(url) || (mockSupabase && url.startsWith(mockSupabase))) {
    const body = typeof init.body === 'string' ? init.body : (init.body ? String(init.body) : '');
    if (capture) {
      await realFetch(capture, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, method: init.method || 'GET', body }) }).catch(() => {});
    }
    return new Response(url.includes('/profile/') ? '{}' : '', { status: 200, headers: { 'content-range': '0-0/0' } });
  }
  return realFetch(input, init);
};
