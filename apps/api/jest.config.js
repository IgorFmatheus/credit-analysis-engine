// Jest in native ESM: the test script runs Node with --experimental-vm-modules.
// @swc/jest keeps decorator metadata, which NestJS dependency injection needs.
/** @type {import('jest').Config} */
export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    // ESM imports end in .js; resolve them to the .ts sources.
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testEnvironmentOptions: {
    // Resolve workspace packages (e.g. @credit-analysis-engine/rules) to their sources.
    customExportConditions: ['@credit-analysis-engine/source', 'node', 'node-addons'],
  },
  transform: {
    '^.+\\.ts$': [
      '@swc/jest',
      {
        jsc: {
          parser: { syntax: 'typescript', decorators: true },
          transform: { legacyDecorator: true, decoratorMetadata: true },
          target: 'es2023',
        },
        module: { type: 'es6' },
      },
    ],
  },
};
