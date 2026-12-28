import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { validateToolArguments } from "@earendil-works/pi-ai";
import { discoverAndLoadExtensions } from "@earendil-works/pi-coding-agent";
import { describe, expect, it } from "vitest";

async function loadTools() {
  const root = await mkdtemp(join(tmpdir(), "pi-web-engine-load-"));
  try {
    const { errors, extensions } = await discoverAndLoadExtensions([resolve("src/index.ts")], root, root);
    expect(errors).toStrictEqual([]);
    return new Map(extensions.flatMap(({ tools }) => [...tools]).map(([name, tool]) => [name, tool.definition]));
  } finally {
    await rm(root, { force: true, recursive: true });
  }
}

describe("Pi extension", () => {
  it("loads through Pi's own loader and registers both tools", async () => {
    const tools = await loadTools();
    expect([...tools.keys()]).toStrictEqual(["web_search", "web_fetch"]);
  });

  it("describes and validates the fetch format the way Pi does", async () => {
    const tools = await loadTools();
    const tool = tools.get("web_fetch");
    if (tool === undefined) throw new Error("web_fetch is not registered");
    expect(tool.parameters).toMatchObject({
      properties: { format: { enum: ["markdown", "text", "html"], type: "string" } },
    });
    const call = (format: string) => ({
      arguments: { format, url: "https://example.com" },
      id: "call-1",
      name: "web_fetch",
      type: "toolCall" as const,
    });
    expect(validateToolArguments(tool, call("text"))).toStrictEqual({ format: "text", url: "https://example.com" });
    expect(() => {
      validateToolArguments(tool, call("pdf"));
    }).toThrow("Validation failed");
  });
});
