import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import ts from "typescript-eslint";
export default [
  {
    ignores: [
      "dist/**",
      ".astro/**",
      ".wrangler/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ["**/*.astro"],
    rules: {
      "no-undef": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
    },
  },
];
