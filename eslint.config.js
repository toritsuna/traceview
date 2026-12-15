import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig({
  files: ["src/**/*.{ts,tsx}"],
  extends: [
    js.configs.recommended,
    ts.configs.recommended,
    hooks.configs.flat.recommended,
  ],
  languageOptions: { globals: globals.browser },
});
