# MinhaEscala

> Worship team schedules, setlists and availability in one place. Mobile-first React app on Supabase.
> Português: [README.pt-BR.md](README.pt-BR.md)

| | |
| --- | --- |
| **Category** | Mobile-first web application |
| **Status** | In development |
| **Period** | Oct 2026 – present |
| **Role** | Solo developer |
| **Source code** | Private repository |

## At a glance

**3** access roles · **6** versioned migrations · **100%** of tables with RLS · **2** environments: production and staging

- **Authorization in the database.** Row Level Security with one policy per action and role, tested with simulated users of each role, outsiders and anonymous visitors.
- **Consistent data.** An event, its team and its setlist are saved in a single transaction, with an optimistic UI that rolls back if the database refuses.
- **Safe operations.** Privileged key only inside an Edge Function; CSP and no source maps in production; secret scanning in CI; staging before production.

## Overview

MinhaEscala organizes the routine of a church worship ministry: who serves at each service, which songs are in the setlist and in what key, and who is available during the month. It works on phones and desktops, and changes appear in real time for the whole team.

The front end is a React single-page app. The back end is Supabase (PostgreSQL, Auth, Realtime and Edge Functions). Access rules live **in the database** through Row Level Security: the app only hides what a person cannot do, and the database refuses any attempt made from outside.

## Problem

The worship team's schedules, setlists, song keys and availability were scattered across messages and separate notes. There was a need to organize this information better and keep it all in one place, and that is where the idea for the project came from.

## Solution

- One shared data source with real-time updates for every connected device.
- Three roles enforced by the database, not only by the interface.
- Accounts created by the administrator, with no open sign-up.
- An import that brings the prototype's data into the database safely.

## Key features

| Feature | Description |
| --- | --- |
| Schedules and events | Services, rehearsals, conferences, vigils and special events, with a lead, a team and each person's role |
| Setlist | Songs per event with key and a "new song" mark; up to four songs on weekend services |
| Song library | Title, artist, default key, reference link and notes |
| Participation | Each member confirms or declines their own schedule; coordinators follow up |
| Monthly availability | Members mark the weekends they can serve; coordinators see the team board |
| Notifications | Schedule updated, availability requested, everyone answered |
| Real time | Changes made by one person appear immediately for the others |
| Managed accounts | Temporary password created by the admin; new password required on first access |
| Prototype import | Adds browser-stored data to the database without duplicating or overwriting |

### Permission matrix

| Action | Member | Coordinator | Master admin |
| --- | :-: | :-: | :-: |
| View schedules, songs and team | ✔ | ✔ | ✔ |
| Confirm own participation and send availability | ✔ | ✔ | ✔ |
| Change others' participation, create and edit schedules and setlists | | ✔ | ✔ |
| Add and edit songs and members | | ✔ | ✔ |
| Delete songs and remove members | | | ✔ |
| Create accounts, reset passwords, assign coordinators, import data | | | ✔ |

## Tech stack

| Layer | Technologies |
| --- | --- |
| Front end | React 18, TypeScript 5.6, Vite 6, Tailwind CSS 4, Lucide icons |
| Back end and data | Supabase: PostgreSQL, Auth, Realtime, Edge Functions |
| Quality | GitHub Actions (type check, build, `npm audit`, gitleaks), Dependabot |

## Architecture

```text
Browser
  Screens and components      → never talk to the database
  App state (lib)             → session, data, permissions, notifications
  Data layer (data)           → the only layer that talks to Supabase
        │  PostgREST + RLS        reads and writes
        │  Realtime               reload when someone else changes something
        │  Auth                   sign-in
        └─ Edge Function          account management (holds the privileged key)
PostgreSQL
  Versioned migrations, RLS, triggers, functions
```

### Data layer

- **Repository**: every read and write, with errors translated into Portuguese for the user.
- **Mappers**: convert database rows to app types (enums, time zone, payloads).
- **Realtime**: reloads data when another person changes something.
- **Import**: validates and adds the prototype's browser data.
- **Generated types**: TypeScript types generated from the database schema.

### Main decisions

- **Rules in the database.** RLS policies, triggers and functions guarantee permissions; the front end is never the only barrier.
- **Atomic writes.** An event, its team and its setlist are saved in a single transaction by one database function.
- **Optimistic updates.** The screen changes immediately; if the database refuses, it returns to the saved state and shows why.
- **Secrets out of the browser.** Only the account Edge Function uses the privileged key.

### Environments

| Environment | Branch | Purpose |
| --- | --- | --- |
| Production | `main` | Receives changes only through pull requests |
| Staging | `develop` | Daily work, tested against a separate database |

Both environments receive the same migrations and functions. Staging is also the destination for backup copies.

### Migration history

| Migration | Content |
| --- | --- |
| Access model | Teams, roles, owners and authorization helpers |
| Domain schema | Members, roles, songs, schedules, setlist and base RLS |
| Indexes and policy cleanup | Foreign key indexes and one policy per action |
| MVP alignment | Participation, availability, notifications, admin rules, atomic save and Realtime |
| Function grants hardening | Removes from the API the functions visitors must not call |
| Admin-managed accounts | Temporary password flag, changeable only by the server |

## My contribution

Solo project, from the browser prototype to the version on a real database:

- mobile-first interface, adapted to wide monitors without horizontal scrolling;
- data model, migrations, RLS policies, triggers and functions;
- data layer, mappers and real-time updates;
- account management Edge Function and first-access flow;
- CI, environments and the development workflow.

## Challenges and learnings

**Security in the database.** RLS on every table with one policy per action, tested with simulated users of each role, outsiders and anonymous visitors. Visitors without a session have no permission on any table or function. Only the master admin can change a member's role or account link, enforced by a trigger. Privileged functions use a fixed `search_path` and an explicit permission check.

**No half-saved schedules.** Saving an event, its team and its setlist in one transaction moved some logic into SQL, but removed a whole class of inconsistent states.

**Fail on misconfiguration.** The app refuses to start with a secret key, the production build has a Content Security Policy and no source maps, and CI scans every push for leaked secrets.

**Accounts without email.** There is no open sign-up and no email recovery. The administrator creates access with a temporary password shown only once; on first access the person must set a different password. Removing access deletes the account but keeps the member and their schedules.

**Idempotent import and seed.** Both use a legacy identifier, so running them again changes nothing and never overwrites edits made in the app.

## Results and next steps

- 3 access roles, 6 versioned migrations and RLS on every table.
- Production and staging environments, with pull requests as the only path to production.
- CI on every push and pull request; Dependabot security alerts and fixes.

Next:

- roll the app out to the whole team;
- enable leaked-password protection when the app goes to wider use;
- automate the backup copy from production to staging, done manually today.

## Use of AI

I used AI as a support tool during development: to compare options, weigh trade-offs in the data model and access rules, and question my own ideas before committing to them. It worked like a sparring partner for thinking, not as the author of the project.

The decisions were mine: the problem, the scope, the architecture and the rules came from my own analysis and were validated by me. Every suggestion was evaluated, adapted or discarded based on what made sense for the project, and I understand and can explain every part of what was built.

## Privacy

Member names, song lists, the church's identity, database identifiers, keys and environment configuration are kept in the private repository and are not published here. Database dumps are never versioned because they contain personal data.
