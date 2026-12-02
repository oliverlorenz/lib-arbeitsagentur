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

### Profession search (BERUFENET)

```typescript
import axios from 'axios';
import { ProfessionService } from '@oliverlorenz/lib-arbeitsagentur';

const professions = ProfessionService.createInstance(axios.create());

const matches = await professions.searchProfessionsOrFail('Informatiker');
const profile = await professions.getProfessionOrFail(String(matches[0].id), ['b10-0', 'b30-0', 'b50-0']);
```

> Entgeltatlas salary lookups (`get_salaries` in the original tool) are not implemented: the published
> OAuth2 client-credentials test credentials, and the simpler `X-API-Key` fallback, both return `403` on
> the live API as of this writing. See [#10](https://github.com/oliverlorenz/lib-arbeitsagentur/issues/10)
> for the current status.

### Office finder (Dienststellenfinder)

```typescript
import axios from 'axios';
import { OfficeFinderService } from '@oliverlorenz/lib-arbeitsagentur';

const offices = OfficeFinderService.createInstance(axios.create());

const nearby = await offices.findOfficesOrFail('26122');
const jobcenters = await offices.findOfficesOrFail('Berlin', ['Jobcenter']);
```

A query made of only digits is sent as a postcode; anything else is sent as a free-text location/name
search. `kind` values (e.g. `'Arbeitsagenturen'`, `'Jobcenter'`, `'Familienkassen'`) come straight from the
live API — there's no documented enum to validate them against, so `kinds` filters by exact string match
on whatever the API returns.

### Case file: profile

```typescript
import { ProfileService } from '@oliverlorenz/lib-arbeitsagentur';
import type { Profile } from '@oliverlorenz/lib-arbeitsagentur';

let profile: Profile = { name: 'Max Mustermann', benefitType: 'ALG1' };
profile = ProfileService.applyUpdate(profile, { bundesland: 'BERLIN' });
```

### Case file: applications

```typescript
import { ApplicationService } from '@oliverlorenz/lib-arbeitsagentur';
import type { Application } from '@oliverlorenz/lib-arbeitsagentur';

let applications: Application[] = [];
applications.push(ApplicationService.create({ source: 'jobboerse', status: 'beworben' }));

const recentlyRejected = ApplicationService.filter(applications, { status: 'abgelehnt', limit: 10 });
```

You keep the `Application[]` array; `create` generates `id`/`createdAt`, `filter` filters by
`source`/`status`/`since`/`until` and sorts newest first, and `applyUpdate` merges a patch the same way
`ProfileService.applyUpdate` does.

### Case file: appointments

```typescript
import { AppointmentService } from '@oliverlorenz/lib-arbeitsagentur';
import type { Appointment } from '@oliverlorenz/lib-arbeitsagentur';

let appointments: Appointment[] = [];
appointments.push(
  AppointmentService.create({ kind: 'Meldetermin', startsAt: '2026-01-15T09:00:00.000Z' }),
);

const upcoming = AppointmentService.filter(appointments, { upcomingOnly: true });
appointments = appointments.map((a) =>
  a.id === upcoming[0]?.id ? AppointmentService.applyUpdate(a, { status: 'attended' }) : a,
);
```

`create` defaults `status` to `'planned'`; `filter` always sorts chronologically (soonest first) and,
with `upcomingOnly`, drops appointments whose `startsAt` is in the past. There's no delete — only status
updates (`attended`/`cancelled`/`rescheduled`/`missed`), matching the original tool's behaviour.

### Case file: tasks

```typescript
import { TaskService } from '@oliverlorenz/lib-arbeitsagentur';
import type { Task } from '@oliverlorenz/lib-arbeitsagentur';

let tasks: Task[] = [];
tasks.push(TaskService.create({ title: 'Lebenslauf aktualisieren', due: '2026-02-01' }));

const open = TaskService.filter(tasks);
tasks = tasks.map((t) => (t.id === open[0]?.id ? TaskService.complete(t) : t));
```

`filter` excludes done tasks unless `includeDone` is set, and sorts by `due` date (tasks without a `due`
sort last). `complete` defaults `doneOn` to today's date and keeps the task's existing `notes` unless you
pass new ones. There's no delete or other update — only completing a task, matching the original tool.

No case-file domain stores anything: you keep the `Profile` wherever you like (a file, a database, memory)
and pass it through `applyUpdate` to get the next version back. `applyUpdate` is a plain merge — set a
field to `undefined` in the patch to clear it.
