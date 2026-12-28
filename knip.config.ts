import { knipConfig } from "coding-kit";

export default knipConfig({
  entry: ["tests/**/*.test.ts"],
  project: ["src/**/*.ts", "tests/**/*.ts"],
});
