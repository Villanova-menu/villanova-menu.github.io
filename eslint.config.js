import { defineConfig, includeIgnoreFile } from "eslint/config";
import biome from "eslint-config-biome";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// Biome formats and checks the plain rules. ESLint adds the ones that need types, and the hook rules.
export default defineConfig(
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  biome,
);
