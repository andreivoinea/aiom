export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      ['web', 'engine', 'data', 'ci', 'repo', 'deps', 'agents'],
    ],
  },
};
