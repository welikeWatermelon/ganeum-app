// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/** README의 구조 규칙. 아래 폴더의 파일은 금지한 폴더를 가져다 쓸 수 없다. */
const forbid = (folders, targets) => ({
  files: folders.map((folder) => `src/${folder}/**`),
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: [{ group: targets.flatMap((t) => [`@/${t}/*`, `**/../${t}/*`]), message: 'README의 구조 규칙을 확인해 주세요' }] },
    ],
  },
});

module.exports = defineConfig([
  expoConfig,
  forbid(['game', 'api', 'storage', 'cats'], ['app', 'screens', 'components']),
  forbid(['components', 'theme', 'share', 'reminder'], ['app', 'screens']),
  forbid(['screens'], ['app']),
  {
    ignores: ['dist/*'],
  },
]);
