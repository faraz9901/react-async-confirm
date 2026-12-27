import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

// Single root ESLint config for the whole workspace.
// Each block pins tsconfigRootDir to its own package so type-aware rules
// resolve against the correct tsconfig.
const tsConfigs = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
];

export default defineConfig([
  globalIgnores(["**/dist", "**/node_modules"]),
  {
    files: ["packages/react-async-confirm/src/**/*.{ts,tsx}"],
    extends: tsConfigs,
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        tsconfigRootDir: `${import.meta.dirname}/packages/react-async-confirm`,
      },
    },
  },
  {
    files: ["playground/**/*.{ts,tsx}"],
    extends: [...tsConfigs, reactRefresh.configs.vite],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        tsconfigRootDir: `${import.meta.dirname}/playground`,
      },
    },
  },
]);
