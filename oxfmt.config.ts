import { oxfmtConfig } from "coding-kit";

export default oxfmtConfig({
  // Vendored: keeps its upstream format, so an update stays a plain copy.
  ignorePatterns: ["tools/oxlint/anti-slop/**"],
});
