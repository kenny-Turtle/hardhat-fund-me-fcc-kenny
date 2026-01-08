// ESLint 9.x 新格式配置（替代原 .eslintrc.js）
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  // 基础规则（对应原 eslint:recommended）
  {
    languageOptions: {
      ecmaVersion: "latest",
      globals: {
        browser: true,
        es2021: true,
        mocha: true,
        node: true,
      },
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  // 禁用与 Prettier 冲突的规则（对应原 extends: ["prettier"]）
  eslintConfigPrettier,
];