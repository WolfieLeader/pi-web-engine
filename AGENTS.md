# AGENTS.md

`CLAUDE.md` points here, so every agent and person reads one file. Write down only what the code can't show: a command, or a decision and its reason. A rule that a check holds needs no line.

`pi-web-engine` is a public Pi extension with two tools: `web_search` (the active OpenAI Codex model's own search) and `web_fetch` (public pages as Markdown, text or HTML).

**The one rule:** hold each rule on the strongest layer that can: a type, then a lint rule, then a test, then prose.

## Commands

- `pnpm check` runs format, lint, types, tests and Knip. Run it once, when the change is done; the pre-push hook runs it again, after a secret scan of the outgoing commits.
- `pnpm build` writes `dist/`, and `pnpm audit --prod` must report nothing.
- `pi -e ./src/index.ts` tries the extension in Pi.
- After a workflow change: `actionlint` and `zizmor --offline --min-severity medium .`

## Decisions

| Job | Use | Because |
| --- | --- | --- |
| Outgoing requests to a URL from the model | `fetchPublicUrl` in `src/network.ts` | It checks each address inside the socket's DNS lookup and on each redirect, so a rebinding host can't reach a private network. A plain `fetch` can |
| Reading a response body | `readBoundedText` in `src/network.ts` | It stops at a byte limit and cancels the stream |
| Codex credentials | `assertOfficialCodexModel` before any request | They go only to the official ChatGPT endpoint, and `redactSensitiveText` takes them out of errors |
| Schemas | `typebox`, imported from `typebox` itself | Pi provides it to extensions, and its other packages changed what they re-export between releases |
| `typebox` version | The one that the installed `@earendil-works/pi-coding-agent` pins | It is what runs in Pi |
| Runtime support | Node 24.11 and newer in `src/`; Node 26 for development | `coding-kit` needs Node 26, and Pi users may not have it |
| `tools/oxlint/anti-slop/` | Leave as vendored | Its rules run beside those of `coding-kit`, and an update stays a plain copy |

## How to work

- **Scope:** do what was asked, all of it. List other work at the end, and don't do it unasked.
- **A bug:** first write the test that fails. The same test proves the fix.
- **A check blocks you:** fix the cause, or fix the rule and say why. An exception goes in `oxlint.config.ts` as a narrow `override({ files, rules, reason })`.
- **An API you aren't sure of:** read the installed version. It decides what runs.
- **A new dependency version** waits a day (`minimumReleaseAge`). An exemption in `pnpm-workspace.yaml` names its reason and the date to delete it.
- **This repository is public:** no private names, workstation paths, tokens or internal links in code, commits, issues or pull requests.
- **A rule of `coding-kit` is wrong:** remove every private name, path and secret, and draft an issue for `WolfieLeader/coding-kit`. Ask a maintainer before posting.
- **Clean up what you started:** stop processes and delete temp folders. Leave processes you didn't start.

## Ask first

A merge, a release (the Publish workflow), a change to branch rules and a message to someone can't be taken back. Hooks and permission rules stop some of them, and not all.

## Copied files

These come from `coding-kit` v0.5.0 (`23f3b2c5`): this file, `CLAUDE.md`, `.claude/`, `.githooks/`, `.betterleaks.toml`, `.github/zizmor.yml`, `tools/tools.tsv`, `tools/ubuntu.sh`, and the `security.yml`, `codeql.yml` and `publish.yml` workflows. To upgrade, read `git diff v0.5.0..<new tag> -- kits/` in `coding-kit` and keep the local changes.
