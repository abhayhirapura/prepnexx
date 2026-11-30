import next from '@next/eslint-plugin-next';

export default [
  { ignores: ['.next/**', 'node_modules/**'] },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { '@next/next': next },
    rules: next.configs.recommended.rules
  }
];
