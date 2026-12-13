// Guards the daily health check workflow: it must ping the real production health
// endpoint, not the unowned domain openthaiai.com.
// Run: node --test backend/middleware/__tests__/daily-healthcheck-workflow.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const wf = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../../.github/workflows/daily-healthcheck.yml'),
  'utf8',
);

describe('daily health check workflow targets production', () => {
  it('checks https://openthai-ai.vercel.app/api/health', () => {
    assert.ok(wf.includes('openthai-ai.vercel.app/api/health'));
  });
  it('does not reference the unowned domain openthaiai.com', () => {
    assert.ok(!wf.includes('openthaiai.com'));
  });
});
