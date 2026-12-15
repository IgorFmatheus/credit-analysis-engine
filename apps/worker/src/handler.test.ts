import { RULES_ENGINE_VERSION } from '@credit-analysis-engine/rules';
import type { Context, SQSEvent } from 'aws-lambda';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handler } from './handler.js';

describe('handler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs the batch size with the rules engine version', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const event = { Records: [{}, {}] } as SQSEvent;

    await handler(event, {} as Context, () => undefined);

    expect(log).toHaveBeenCalledWith(
      JSON.stringify({ event: 'batch_received', records: 2, rulesEngine: RULES_ENGINE_VERSION }),
    );
  });
});
