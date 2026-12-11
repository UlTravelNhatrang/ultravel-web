// Quy chuẩn được chặn tự động (docs/stack/quy-chuan-typescript.md, docs/stack/quy-chuan-frontend.md).
// Thêm quy tắc mới thì ghi lý do bằng comment; không tắt quy tắc để cho qua (AGENTS.md).
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import tseslint from "typescript-eslint";

/** Chặn chèn HTML thô: một chỗ quên escape là XSS (docs/stack/bao-mat.md). Chỉ JSON_LD_COMPONENT được miễn. */
const JSON_LD_COMPONENT = "components/ui/JsonLd.tsx";
const NO_DANGEROUS_HTML = {
  selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
  message: "Không dùng dangerouslySetInnerHTML. Cần JSON-LD thì dùng <JsonLd> (components/ui/JsonLd.tsx).",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      eqeqeq: ["error", "always"],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "max-params": ["error", 3],
      "max-depth": ["warn", 3],
      "no-restricted-syntax": ["error", NO_DANGEROUS_HTML],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // Không ép kiểu (`x as T`) để né trình kiểm tra kiểu (AGENTS.md): thu hẹp bằng type guard, `instanceof`,
      // `satisfies`. `as const` vẫn được phép (luật này luôn cho qua).
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    },
  },
  {
    // Phân tầng: components/ui → components → app. Tầng dưới không import tầng trên.
    files: ["components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/app/*", "@/components/*", "!@/components/ui"],
              message: "components/ui chỉ import lẫn nhau, lib/, types/, content/.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["components/**/*.{ts,tsx}", "lib/**/*.ts", "content/**/*.ts", "types/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["@/app/*"], message: "Chỉ app/ được import app/." }] }],
    },
  },
  {
    // Logic thuần ở lib/ không phụ thuộc giao diện.
    files: ["lib/**/*.ts"],
    ignores: ["lib/use-*.ts", "lib/motion.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["@/app/*", "@/components/*"], message: "lib/ không import app/ hay components/." }],
        },
      ],
    },
  },
  {
    // Chỗ duy nhất được chèn HTML thô: JSON-LD đã escape "<" (docs/stack/bao-mat.md).
    files: [JSON_LD_COMPONENT],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["**/*.test.ts", "e2e/**/*.ts"],
    rules: { "max-params": "off", "@typescript-eslint/no-non-null-assertion": "off" },
  },
  {
    // Dự phòng bằng document.execCommand('copy') là cố ý: trang http và WebView cũ (ví dụ trình duyệt trong Zalo)
    // không có Clipboard API. API này deprecated nhưng vẫn là cách duy nhất ở đó.
    files: ["lib/clipboard.ts"],
    rules: { "@typescript-eslint/no-deprecated": "off" },
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    // Công cụ dòng lệnh (git-flow, hook): in ra terminal là việc chính của chúng.
    files: ["scripts/**/*.mjs"],
    rules: { "no-console": "off" },
  },
  // Cuối cùng: tắt các quy tắc định dạng trùng với Prettier.
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/**",
    ".screenshots/**",
    ".playwright-mcp/**",
  ]),
]);

export default eslintConfig;
