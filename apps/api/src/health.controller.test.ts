import { RULES_ENGINE_VERSION } from '@credit-analysis-engine/rules';
import { describe, expect, it } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports ok with the rules engine version', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    const controller = moduleRef.get(HealthController);

    expect(controller.check()).toEqual({ status: 'ok', rulesEngine: RULES_ENGINE_VERSION });
  });
});
