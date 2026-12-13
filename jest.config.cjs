module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleFileExtensions: ['js', 'jsx', 'json'],
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
  // Jest can't parse Vite's `import.meta.env`, so env access lives in one file
  // (src/config/env.js) which we swap for a plain-JS mock during tests.
  moduleNameMapper: {
    '^.*/config/env(\\.js)?$': '<rootDir>/src/__mocks__/env.js',
    '\\.(css|svg|png|jpg)$': '<rootDir>/src/__mocks__/fileMock.js',
  },
  collectCoverageFrom: ['src/components/**/*.jsx', 'src/context/**/*.jsx', 'src/utils/**/*.js'],
};
