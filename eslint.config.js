import js from "@eslint/js";
import prettierConfig from "eslint-config-prettier";
import prettier from "eslint-plugin-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import globals from "globals";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/** @type {import('eslint').Linter.Config[]} */
const config = [
  {
    ignores: [
      "node_modules/**",
      "build/**",
      "vendor/**",
      "public/**",
      "bootstrap/ssr/**",
      ".next/**",
      "out/**",
      "next-env.d.ts",
      "tailwind.config.js",
      "coverage/**",
      "*.min.js",
      "scripts/**",
    ],
  },
  js.configs.recommended,
  ...nextCoreWebVitals,
  ...nextTypescript,

  {
    plugins: {
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y,
    },
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react/no-unescaped-entities": "off",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-explicit-any": "warn",
      "react-hooks/set-state-in-effect": "error",

      // ── Semantic HTML Governance (Phase 3) ──────────────────────
      // Ban: <div onClick> — must use <button> or <a>
      "jsx-a11y/no-static-element-interactions": "error",
      "jsx-a11y/click-events-have-key-events": "error",
      // Ban: non-interactive elements with event handlers
      "jsx-a11y/no-noninteractive-element-interactions": "warn",
      // Enforce: headings must have accessible content
      "jsx-a11y/heading-has-content": "error",
      // Enforce: anchors must have content
      "jsx-a11y/anchor-has-content": "error",
      // Enforce: images must have alt
      "jsx-a11y/alt-text": "error",
      // Enforce: labels must have associated control
      "jsx-a11y/label-has-associated-control": "warn",

      // ── Semantic Ownership Enforcement (Phase 4+5) ────────────────
      // Ban raw <fieldset> in all code → use <FormSection> instead.
      // All checkout selectors (Address, Shipping, Payment) have been
      // migrated to FormSection. No exceptions.
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name='fieldset']:not([name.name='FormSection'])",
          message: "Prefer <FormSection> from @/shared/components/semantic/FormSection for form groups. See ARCHITECTURE.md → Semantic HTML Governance.",
        },
      ],
    },
  },

  // Prettier — warn, not error (auto-fixable)
  {
    plugins: {
      prettier,
    },
    rules: {
      "prettier/prettier": "warn",
    },
  },

  // CJS files — Node.js globals (flat config ignores /* eslint-env node */)
  {
    files: ["**/*.cjs"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
      sourceType: "commonjs",
    },
  },

  // Disable formatting rules that conflict with prettier
  prettierConfig,
];

export default config;

