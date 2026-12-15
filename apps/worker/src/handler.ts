import { RULES_ENGINE_VERSION } from '@credit-analysis-engine/rules';
import type { SQSHandler } from 'aws-lambda';

// The nodejs24.x runtime dropped callback-style handlers, so this one must return a promise.
// It is not `async` only because there is nothing to await yet (require-await).
export const handler: SQSHandler = (event) => {
  // Contract analysis processing arrives in Bolt 4 (U4).
  console.log(
    JSON.stringify({
      event: 'batch_received',
      records: event.Records.length,
      rulesEngine: RULES_ENGINE_VERSION,
    }),
  );
  return Promise.resolve();
};
