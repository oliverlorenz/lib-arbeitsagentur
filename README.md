# lib-arbeitsagentur

TypeScript library for the German Bundesagentur für Arbeit (Jobbörse, KURSNET,
BERUFENET, Entgeltatlas, Dienststellen, Meine BA). Lets consumers search
jobs/courses/professions, manage a local case file (applications,
appointments, correspondence), calculate legal deadlines, and draft letters.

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

Every domain is stateless: you bring your own `axios` instance (or your own
data, for domains with no API), and get plain data back. Nothing is cached
or persisted by this library.

### Job search (Jobbörse)

```typescript
import axios from 'axios';
import { JobSearchService } from '@oliverlorenz/lib-arbeitsagentur';

const jobSearch = JobSearchService.createInstance(axios.create());

const results = await jobSearch.searchJobsOrFail({ what: 'Entwickler', where: 'Berlin', radiusKm: 25 });
const details = await jobSearch.getJobOrFail(results.results[0].referenceNumber);
```
