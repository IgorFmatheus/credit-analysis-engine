import { App } from 'aws-cdk-lib';
import { CreditAnalysisStack } from '../lib/credit-analysis-stack.js';

const app = new App();
new CreditAnalysisStack(app, 'CreditAnalysisStack');
