/** @type {import('eslint').Linter.Config} */
const config = {
  root: true,
  extends: ['@patrimo/config/eslint-react-native'],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
};

module.exports = config;
