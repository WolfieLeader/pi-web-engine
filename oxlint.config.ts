import { defineCodingKitConfig, override } from "coding-kit";

export default defineCodingKitConfig({
  runtime: ["node"],
  style: "plain",
  schema: "typebox",
  kind: "library",
  jsPlugins: [{ name: "anti-slop", specifier: "./tools/oxlint/anti-slop/index.ts" }],
  rules: {
    "anti-slop/no-chained-type-assertions": "error",
    "anti-slop/no-conditional-empty-object-spread": "error",
    "anti-slop/no-known-value-widening": "error",
    "anti-slop/no-module-mocking": "error",
    "anti-slop/no-object-parameters": "error",
    "anti-slop/no-reflect-apply": "error",
    "anti-slop/no-reflect-get": "error",
    "anti-slop/no-runtime-typeof": "error",
    "anti-slop/no-shape-in-symbol-names": "error",
    "anti-slop/no-unknown-parameters": "error",
    "anti-slop/no-unknown-returns": "error",
    "anti-slop/no-unknown-type-aliases": "error",
    "anti-slop/no-unsafe-dictionary-type": "error",
    "anti-slop/no-widen-then-assert": "error",
    "anti-slop/require-safety-comment-for-type-assertion": "error",
  },
  overrides: [
    override({
      files: ["src/network.ts"],
      rules: { "eslint/no-restricted-imports": "off" },
      reason:
        "The SSRF guard checks each address inside the socket's own DNS lookup, and only undici's Agent takes one; built-in fetch has no such hook.",
    }),
    override({
      files: [".claude/hooks/git-restore.mts"],
      rules: {
        "anti-slop/no-known-value-widening": "off",
        "anti-slop/no-runtime-typeof": "off",
        "anti-slop/no-unknown-parameters": "off",
      },
      reason: "Copied from coding-kit, whose own rules it passes; it parses its input by hand to need no dependency.",
    }),
  ],
  ignorePatterns: [
    { files: ["tools/oxlint/anti-slop/**"], reason: "Vendored lint plugin, kept as its upstream ships it." },
  ],
});
