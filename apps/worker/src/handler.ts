import { RULES_ENGINE_VERSION } from '@credit-analysis-engine/rules';
import type { SQSHandler } from 'aws-lambda';

export const handler: SQSHandler = (event) => {
  // Contract analysis processing arrives in Bolt 4 (U4).
  console.log(
    JSON.stringify({
      event: 'batch_received',
      records: event.Records.length,
      rulesEngine: RULES_ENGINE_VERSION,
    }),
  );
};
