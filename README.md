# lib-arbeitsagentur

TypeScript library for the German Bundesagentur für Arbeit (Jobbörse, KURSNET,
BERUFENET, Entgeltatlas, Dienststellen, Meine BA). Meant to be wrapped as an
MCP server so an AI assistant can search jobs/courses/professions, manage a
local case file (applications, appointments, correspondence), calculate legal
deadlines, and draft letters.

This is an independent reimplementation based on the publicly documented tool
list of [slopinger/arbeitsagentur-mcp](https://github.com/slopinger/arbeitsagentur-mcp)
(no longer available on GitHub; see [Glama](https://glama.ai/mcp/servers/slopinger/arbeitsagentur-mcp)),
not a copy of its source. See the GitHub Issues for the reconstructed
requirements this library implements.

> **Disclaimer:** general information, not legal advice. See individual issues
> for `TODO`s where a legal detail (deadline rule, paragraph reference) needs
> verification against the actual law text before implementation.

## Installation

To install lib-arbeitsagentur, use npm:

```bash
npm install @oliverlorenz/lib-arbeitsagentur
```

## Usage

This package is ESM-only. Use `import`, not `require`.

```typescript
import {} from '@oliverlorenz/lib-arbeitsagentur';
```
