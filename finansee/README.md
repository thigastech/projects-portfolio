# Finansee

> Personal finance control. Web app for a selected group of users, built with Next.js and Supabase.
> Português: [README.pt-BR.md](README.pt-BR.md)

| | |
| --- | --- |
| **Category** | Full-stack web application |
| **Status** | In production (v1.2) |
| **Period** | Nov – Dec 2026 |
| **Role** | Solo developer |
| **Source code** | Private repository |

## At a glance

**290** automated tests in 15 suites · **13** versioned database migrations · **100%** of tables with RLS forced · **~3** weeks from MVP to production

- **Security first.** Every change is reviewed and tested for security, guided by the OWASP Top 10.
- **Layered architecture.** Each layer has a single responsibility and only knows the one below it.
- **Delivery discipline.** Lint, type check, tests, dependency audit and build on every push; semantic versioning, Conventional Commits and a changelog.

## Overview

Finansee lets a selected group of users manage their personal finances in one place: transactions, recurring bills, cards, savings goals and reports. Each person has a single consolidated account with an **actual balance** and a **projected balance** for every month. There is no public sign-up; accounts are created only through invitations sent by the administrator.

## Problem

Personal finances live in different places: what was paid, what is due, recurring bills, cards and goals. The goal was to bring it all together in one place.

## Solution

- **One account, one balance.** Cards are an identification on a transaction, not separate balances.
- **Status and reference month.** Every transaction is `pending`, `settled` or `canceled` and belongs to a month. Canceled entries never enter any indicator.
- **Own REST API.** Screens call a typed client; the API validates input, checks the session and writes to PostgreSQL.
- **Defense in the database.** Row Level Security is enabled and forced on every table, and financial queries run with the user's own token.

## Key features

| Area | What it does |
| --- | --- |
| Overview | Actual and projected balance, income × expenses, upcoming due dates, alerts |
| Transactions | Filters, search, duplicate, trash with restore, CSV export |
| Recurrences | Daily, weekly, monthly or yearly rules with interval, pause and run history |
| Cards | Credit (limit, closing day, due day) and debit; custom color and icon |
| Goals | Deposits and withdrawals, optional deadline, minimum monthly deposit, completion forecast |
| Reports | Month health alerts, categories, monthly evolution, export |
| Administration | Invitations, user access, instance settings, audit, observability |
| Privacy | Terms accepted on first access, privacy page, delete-my-data option |

### Business rules

- **Actual balance** = opening balance + settled income − settled expenses.
- **Projected balance** = actual balance + pending income − pending expenses (always labeled as a projection).
- **Period result** = settled income − settled expenses within the reference month.
- **Goal minimum deposit** = (target − saved) ÷ remaining deposits, rounded **up** to the cent, so paying the minimum always reaches the target.
- **Month health** compares the month against the three previous months and active recurrences, with thresholds kept in a single configuration object (for example: a category above 30% of income, fixed commitments above 50%).

## Tech stack

| Layer | Technologies |
| --- | --- |
| Interface | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Recharts |
| Forms and validation | React Hook Form, Zod (same schemas in the form and in the API) |
| Data | Supabase: PostgreSQL with RLS, Supabase Auth |
| Quality | Vitest, ESLint, GitHub Actions, Dependabot |
| Hosting | Vercel |

## Architecture

Front-end and API share one Next.js project. Each layer only knows the layer below it:

```text
Screens        React components        → call only the typed API client
API            /api/v1 route handler   → router, session, CSRF, access rules, errors
Services       auth, admin, finance    → orchestrate each use case
Domain         pure functions          → business rules, shared with the screens
Data           data contract           → Supabase driver or in-memory driver
Database       PostgreSQL              → tables, CHECK constraints, RLS, functions
```

### Request flow

1. A screen calls a method of the typed API client.
2. The API checks the request origin (CSRF), body size and content type, then loads the session from the `HttpOnly` cookie.
3. The input is parsed with the same Zod schema the form uses; unknown fields are rejected.
4. A service applies the domain rules and asks the data layer for changes.
5. Financial changes become a per-row diff written in a single database transaction.
6. Database errors are translated into generic messages; internal details never reach the client.

### Data drivers

Both drivers implement the same typed contract:

- **Supabase** (production): parameterized queries through PostgREST and typed database functions. No SQL is built from strings.
- **Memory** (development, tests and previews): demo accounts with sample data, so the app runs without any keys.

## My contribution

Solo project, covering:

- product scope and business rules;
- visual direction, interface, motion and the Vee mascot (SVG with several expressions);
- layered architecture, REST API and typed client;
- database schema, migrations and RLS policies;
- security review based on the OWASP Top 10;
- automated tests, CI pipeline, versioning and changelog.

## Challenges and learnings

**Exact money.** The app works with integer cents and the database stores `NUMERIC(14,2)`. Conversion happens only in the data layer, which keeps floating point out of every calculation.

**Idempotent recurrences.** Each occurrence has the key `rule:date` and each rule has a `generatedUntil` cursor. Running the generator again does not duplicate entries, deleted occurrences do not return, and editing a rule does not rewrite history.

**Limits that survive serverless.** Attempt limits (per account + IP, per IP, and a ceiling per account) live in the database, because in-memory counters are not shared across serverless instances. The trade-off is a few more queries per request.

**Sessions without secrets in the browser.** The session cookie is `HttpOnly`, `Secure` and uses the `__Host-` prefix in production. The server stores only the SHA-256 of the token; invitation and reset links are also stored only as hashes. Changing or resetting a password, or disabling an account, ends every open session.

**Protecting private pages on the server.** Before any page of the signed-in area is rendered, the session is checked on the server; without it, the visitor is redirected to sign-in, and the admin area only opens for the owner.

## Results and next steps

- 290 automated tests in 15 suites, including user isolation across every route and RLS tests against the database.
- 13 versioned migrations; RLS forced on 100% of tables.
- MVP started on Nov 13, 2026; in production on Dec 2, 2026.
- CI on every push and pull request: install, lint, type check, tests, audit and build.

Planned next:

- deliver invitations and password reset links by email;
- budgets per category with alerts;
- credit card statements and installments;
- bank statement import (OFX/CSV) with category suggestions;
- interface tests with Playwright and a WCAG AA accessibility audit.

## Use of AI

I used AI as a support tool in the planning stage: to compare stack options, weigh trade-offs and question my own ideas before committing to them. It worked like a sparring partner for thinking, not as the author of the project.

The decisions were mine: the problem, the scope, the architecture and the rules came from my own analysis and were validated by me. Every suggestion was evaluated, adapted or discarded based on what made sense for the project, and I understand and can explain every part of what was built.

## Privacy

This page describes the project at an architectural level. The source code, environment configuration, database identifiers, internal URLs and any real user data are kept in the private repository and are not published here. The app itself recommends manual tracking only: it never asks for card numbers, bank accounts or banking passwords.
