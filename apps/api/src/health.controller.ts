import { RULES_ENGINE_VERSION } from '@credit-analysis-engine/rules';
import { Controller, Get } from '@nestjs/common';

export interface HealthStatus {
  status: 'ok';
  rulesEngine: string;
}

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthStatus {
    return { status: 'ok', rulesEngine: RULES_ENGINE_VERSION };
  }
}
