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

### Legal deadlines

> **Disclaimer: general information, not legal advice.** The date math below is a best-effort
> implementation of generally-documented SGB/SGG rules and is **not** a substitute for checking the
> current statute text or consulting a lawyer/Sozialberatung. Several pieces are explicitly simplified or
> left as `TODO`s — see the notes below and each function's return value (`note`/`reasoning` fields).

```typescript
import { DeadlineService, PublicHolidayService } from '@oliverlorenz/lib-arbeitsagentur';

PublicHolidayService.getHolidays(2026, 'BY'); // Holiday[] for Bavaria

DeadlineService.calculateDeadline({ start: '2026-06-01', days: 7 }); // rolls off weekends/holidays

const objection = DeadlineService.objectionDeadline({ letterDate: '2026-04-01', state: 'BY' });
// objection.reasoning explains every step (Zugangsvermutung, Fristlänge, any roll-forward)

DeadlineService.registrationDeadlines({ learnedOn: '2026-11-01', employmentEnd: '2026-12-01' });

DeadlineService.unemploymentBenefitDuration({ age: 55, monthsInsuredLast5Years: 30 });
// .note flags that the 50+ age-based extension (§ 147 Abs. 2 SGB III) is NOT computed here

DeadlineService.rules('meldepflicht'); // only a few curated topics; undefined for anything else
```

What's implemented with reasonable confidence (mechanical date math, verified against current sources):

- `PublicHolidayService`: all 9 nationwide holidays plus the common state-specific ones, computed (Easter
  via the Gauss algorithm), not hardcoded per year.
- `calculateDeadline`: adds days/weeks/months to a start date, rolling the result forward over
  weekends/holidays (§ 26 SGB X).
- `objectionDeadline`: the 4-day Zugangsvermutung for postal delivery (§ 37 Abs. 2 SGB X, in force since
  01.01.2025 — it was 3 days before that) plus the one-month Widerspruchsfrist (§ 84 SGG).
- `registrationDeadlines`: the § 38 SGB III job-seeker-registration split (3 months before the job ends,
  or 3 days after learning about it if less notice than that).

What's explicitly **not** fully verified or computed — treat as `TODO`:

- `unemploymentBenefitDuration` only implements the base (under-50) duration table from § 147 SGB III; the
  age-based extensions for 50+/55+/58+ are not computed (the return value says so via `note`).
- `registrationDeadlines`'s `unemploymentRegistrationDeadline` (§ 141 SGB III) is only the headline rule
  ("no later than the first day of unemployment"); exact mechanics are unverified.
- `rules` only covers a handful of curated topics (`meldepflicht`, `eigenbemuehungen`, `sperrzeit`) and
  returns `undefined` for anything else, rather than generating legal text for an arbitrary topic.

### Case file: correspondence

```typescript
import { CorrespondenceService } from '@oliverlorenz/lib-arbeitsagentur';
import type { CorrespondenceEntry } from '@oliverlorenz/lib-arbeitsagentur';

let correspondence: CorrespondenceEntry[] = [];
correspondence.push(
  CorrespondenceService.create({
    date: '2026-04-01',
    direction: 'eingehend',
    kind: 'bescheid',
    subject: 'Bewilligungsbescheid ALG I',
  }),
);

const recent = CorrespondenceService.filter(correspondence); // newest first
```

`create` auto-computes `objectionDeadline` (via `DeadlineService.objectionDeadline`, see "Legal
deadlines" above) whenever `kind === 'bescheid'` and `direction === 'eingehend'` — any other
combination leaves it `undefined`. Pass `receivedOn`/`delivery`/`state` through on the input to refine
that calculation. `filter` sorts newest first by `date`; `applyUpdate` is a plain merge — there's no
delete, matching the original tool's behaviour.

### Case file: overview & proof of applications

```typescript
import { CaseFileOverviewService } from '@oliverlorenz/lib-arbeitsagentur';

const overview = CaseFileOverviewService.buildOverview(
  { applications, appointments, tasks, correspondence },
  14, // horizonDays, defaults to 14
);
// overview.alerts, .upcomingAppointments, .openDeadlines, .applicationCount

const proof = CaseFileOverviewService.formatProofOfApplications(
  applications,
  '2026-01-01',
  '2026-12-31',
  'markdown', // or 'csv'
);
```

Both functions are read-only aggregations over data you already hold — there's no file writing or
storage here; you decide what to do with the returned `Overview` object or proof-of-applications
string (the original tool wrote `proof_of_applications` directly to a file, a pure library just
returns the content). `delete_entry` from the original tool list has no equivalent: there's nothing
for a storage-less library to delete, so just remove the entry from your own collection.

### Letter drafting

> **Disclaimer: general information, not legal advice.** The paragraph references below (§ 25 SGB X,
> § 44 SGB X, § 60 SGB I, Art. 15 DSGVO) were checked against current sources before implementation,
> but the generated text is a plain draft, not a reviewed legal document — read it over, adjust it and
> sign it yourself before sending.

```typescript
import { LetterDraftingService } from '@oliverlorenz/lib-arbeitsagentur';

const letter = LetterDraftingService.draft(
  'widerspruch',
  { decisionDate: '2026-04-01', decisionSubject: 'Bewilligungsbescheid ALG I' },
  profile, // optional Profile, for sender name/address/Kundennummer
);
```

`draft(kind, params, profile?)` returns a plain-text letter for one of 10 kinds: `widerspruch`,
`akteneinsicht`, `ueberpruefungsantrag`, `veraenderungsmitteilung`, `terminabsage`,
`arbeitsunfaehigkeit`, `rueckmeldung_vermittlungsvorschlag`, `bildungsgutschein`, `ortsabwesenheit`,
`freitext` — each with its own typed params (see `LetterParamsFor<kind>`), plus common optional
`recipient`/`reference`/`date`/`place`/`attachments`. Nothing is sent or stored: review, sign and send
it yourself, and if you want it recorded, pass the result into `CorrespondenceService.create` from
"Case file: correspondence" yourself (the original tool's `log` auto-record param has no equivalent
here, since this library holds no correspondence list to append to).

A `widerspruch` without `reasons` automatically requests Akteneinsicht (§ 25 SGB X) instead, since a
timely-but-unreasoned Widerspruch followed by the full reasoning after reviewing the file is a common,
legitimate strategy.

### Meine BA authentication

> **Important:** `postfach`/`termine`/`verlauf`/`antraege`/`leistungen`/`jobsuche` are **undocumented,
> reverse-engineered-from-JS endpoints** — each is its own OIDC client. This library does not hardcode
> or guess their authorize/token URLs or client IDs (see #20); you supply verified `MeineBaOidcConfig`
> values yourself, the same way you supply your own `axios` instance elsewhere in this library.

```typescript
import { MeineBaAuthService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const auth = MeineBaAuthService.createInstance(axios, {
  postfach: {
    authorizationEndpoint: '...', // verified yourself, not provided by this library
    tokenEndpoint: '...',
    clientId: '...',
    redirectUri: 'https://your-app.example/callback',
  },
  // ...termine, verlauf, antraege, leistungen, jobsuche
});

const { url, codeVerifier, state } = await auth.buildLoginUrl('postfach');
// open `url` in a browser; the user logs in and is redirected back with ?code=...&state=...

const tokens = await auth.exchangeCodeForTokens('postfach', redirectUrl, codeVerifier);
// tokens.accessToken, .refreshToken, .expiresAt — you decide how/where to store them
```

`buildLoginUrl` generates a fresh PKCE `codeVerifier`/`code_challenge` pair (S256) and a random
`state` on every call — store both yourself until the redirect comes back, since this library holds
no session state. `exchangeCodeForTokens` reads the `code` query parameter off your redirect URL and
exchanges it for tokens; it throws if that parameter is missing (e.g. the user cancelled the login).
There's no `logout`/`status`: with no stored state to log out of, just discard the tokens yourself.

### Meine BA Postfach

> **Important:** `sendMessage` requires `confirm: true` to actually send — without it, it only
> returns a preview, never calls the send endpoint. This is a deliberate, explicit safeguard, kept
> distinct from `CorrespondenceService.create` (#16): one sends a real message, the other just
> records a note in your own case file. As with #20, the endpoint paths are undocumented and not
> hardcoded here — you supply a verified `MeineBaPostfachConfig`.

```typescript
import { MeineBaPostfachService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const postfach = MeineBaPostfachService.createInstance(authenticatedAxios, postfachConfig);

const messages = await postfach.listMessages('erhalten');
const detail = await postfach.readMessageOrFail(messages[0].id);
await postfach.downloadAttachment(detail.id, detail.attachments[0].id, './bescheid.pdf');

const recipients = await postfach.getRecipients();
const preview = await postfach.sendMessage({
  recipientId: recipients[0].id,
  topic: 'Allgemein',
  subject: 'Rückfrage',
  text: 'Ich habe eine Rückfrage zu meiner letzten Zahlung.',
  confirm: false, // preview only
});
```

`downloadAttachment` writes the file with permission mode `0600` (owner read/write only), matching the
original tool's behaviour. There's no `logout`/`status` equivalent here either — the authenticated
`axios` instance and its tokens are entirely yours to manage.

### Meine BA Termine

Reads appointments actually booked in Meine BA (distinct from `AppointmentService`, #11, which tracks
appointments in your own case file, not what Meine BA itself has on record). As with #20, the
endpoint path is undocumented and not hardcoded here — you supply a verified `MeineBaTermineConfig`.

```typescript
import { MeineBaTermineService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const termine = MeineBaTermineService.createInstance(authenticatedAxios, termineConfig);

const upcoming = await termine.listTermine(true);
```

### Meine BA Verlauf

Reads the account history (applications, letters, decisions, documents) and one history entry's
document links. As with #20-#22, the endpoint paths are undocumented and not hardcoded here — you
supply a verified `MeineBaVerlaufConfig`.

```typescript
import { MeineBaVerlaufService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const verlauf = MeineBaVerlaufService.createInstance(authenticatedAxios, verlaufConfig);

const entries = await verlauf.listVerlauf({ limit: 20, search: 'Bescheid' });
const detail = await verlauf.getVerlaufEintragOrFail(entries[0].id);
// detail.documents — document links for this entry
```

### Meine BA Antragsübersicht

Reads the status of submitted applications/requests and required user actions. Distinct from the
local case-file `ApplicationService` (#4): this reads Meine BA's own Antragsübersicht, not the
caller's own records. As with #20-#23, the endpoint paths are undocumented and not hardcoded here —
you supply a verified `MeineBaAntraegeConfig`.

```typescript
import { MeineBaAntraegeService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const antraege = MeineBaAntraegeService.createInstance(authenticatedAxios, antraegeConfig);

const summaries = await antraege.listAntraege(10);
const detail = await antraege.getAntragOrFail(summaries[0].aueVersion, summaries[0].vorgangsId);
// detail.requiredActions, detail.documents
```

### Meine BA Leistungen

Reads granted benefits and payments from Meine BA. As with #20-#24, the endpoint is undocumented and
not hardcoded here — you supply a verified `MeineBaLeistungenConfig`.

```typescript
import { MeineBaLeistungenService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const leistungen = MeineBaLeistungenService.createInstance(authenticatedAxios, leistungenConfig);

const result = await leistungen.getLeistungenOrFail();
// result.grants, result.payments
```

### Meine BA Merkliste (job watch list)

Reads and manages the Jobsuche watch list, including per-job notes and application status. As with
the other Meine BA domains (#20-#25), the endpoint paths are undocumented and not hardcoded here —
you supply a verified `MeineBaMerklisteConfig`.

```typescript
import { MeineBaMerklisteService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const merkliste = MeineBaMerklisteService.createInstance(authenticatedAxios, merklisteConfig);

const entries = await merkliste.getMerkliste();
await merkliste.setMerkliste('10000-1234567890-S', 'Klingt interessant.', 'BEWORBEN');
await merkliste.removeFromMerkliste('10000-1234567890-S');
```

Removing an entry drops its note and status along with it — there is no separate "clear the note"
operation.

### Meine BA gespeicherte Suchen

Reads saved Jobsuche searches (Suchaufträge) with their e-mail alert settings. As with the other
Meine BA domains (#20-#26), the endpoint is undocumented and not hardcoded here — you supply a
verified `MeineBaGespeicherteSuchenConfig`.

```typescript
import { MeineBaGespeicherteSuchenService } from '@oliverlorenz/lib-arbeitsagentur';
import axios from 'axios';

const authenticatedAxios = axios.create({
  headers: { Authorization: `Bearer ${tokens.accessToken}` },
});
const suchen = MeineBaGespeicherteSuchenService.createInstance(
  authenticatedAxios,
  gespeicherteSuchenConfig,
);

const saved = await suchen.getGespeicherteSuchen();
```
