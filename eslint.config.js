import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

/**
 * Архитектурные границы (направление зависимостей): app → widgets → features → entities → shared.
 * Нижний слой не знает о верхних; фича не импортирует другую фичу;
 * в чужой модуль заходим только через его публичный API (index.ts).
 * Импорт только типов (import type) из app разрешён: так shared получает типы стора без цикла.
 */
const deepImports = {
  group: ['@/entities/*/*', '@/features/*/*', '@/widgets/*/*'],
  message: 'Импортируйте модуль через его публичный API (index.ts), а не из внутренних файлов.',
}
// Относительный путь на два уровня вверх выводит из модуля (например, features/a/ui → features/b):
// между модулями импортируем только через алиас @/, чтобы на импорт действовали правила слоёв выше.
const relativeEscape = {
  group: ['../../*'],
  message: 'Не выходите из модуля относительным путём: используйте @/<слой>/<модуль> (публичный API).',
}
const layer = (forbidden, message) => ({
  group: forbidden,
  message,
  allowTypeImports: true,
})

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'public/mockServiceWorker.js'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_', ignoreRestSiblings: true }],
      'no-restricted-imports': ['error', { patterns: [deepImports] }],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        layer(['@/app', '@/app/*', '@/widgets', '@/widgets/*', '@/features', '@/features/*', '@/entities', '@/entities/*', '@/mocks', '@/mocks/*'],
          'shared — нижний слой: он не зависит от entities, features, widgets и app.'),
      ] }],
    },
  },
  {
    files: ['src/entities/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        deepImports,
        relativeEscape,
        layer(['@/app', '@/app/*', '@/widgets', '@/widgets/*', '@/features', '@/features/*', '@/mocks', '@/mocks/*'],
          'entities не зависят от features, widgets и app.'),
      ] }],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        deepImports,
        relativeEscape,
        layer(['@/app', '@/app/*', '@/widgets', '@/widgets/*', '@/mocks', '@/mocks/*'], 'features не зависят от widgets и app.'),
        { group: ['@/features', '@/features/*'], message: 'Фича не импортирует другую фичу. Общайтесь через entities или доменные события shared/model/events.' },
      ] }],
    },
  },
  {
    files: ['src/widgets/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        deepImports,
        relativeEscape,
        layer(['@/app', '@/app/*', '@/mocks', '@/mocks/*'], 'widgets не зависят от app.'),
      ] }],
    },
  },
  {
    files: ['src/mocks/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        { group: ['@/app', '@/app/*', '@/widgets', '@/widgets/*', '@/features', '@/features/*'], message: 'Mock API имитирует сервер и знает только контракт данных (entities, shared).' },
      ] }],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/test/**'],
    rules: { 'no-restricted-imports': 'off', 'react-refresh/only-export-components': 'off' },
  },
)
