const base = require('./eslint-base');

/** @type {import('eslint').Linter.Config} */
const nextConfig = {
  ...base,
  extends: [
    ...base.extends,
    'next/core-web-vitals',
    'next/typescript',
  ],
  rules: {
    ...base.rules,
    '@next/next/no-html-link-for-pages': 'error',
  },
};

module.exports = nextConfig;
