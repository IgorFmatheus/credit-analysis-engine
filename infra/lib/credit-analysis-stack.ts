import { Stack, type StackProps } from 'aws-cdk-lib';
import type { Construct } from 'constructs';

export class CreditAnalysisStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    // Resources arrive in Bolt 6 (Operations). No deploy without explicit approval.
  }
}
