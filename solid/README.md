# SOLID

> 3D-printed parts catalog with quote requests. Angular front end, Flask REST API and SQLite.
> Português: [README.pt-BR.md](README.pt-BR.md)

| | |
| --- | --- |
| **Category** | Landing page + REST API |
| **Status** | MVP complete, with demo data |
| **Period** | Oct – Nov 2026 |
| **Role** | Solo developer |
| **Source code** | Private repository |

## At a glance

**94** automated tests (55 pytest + 39 Jasmine) · **~2** weeks for the first version · **320px** narrowest width without horizontal scroll

- **Full stack, two ecosystems.** Angular 17 with standalone components and signals; Flask 3 with Pydantic, SQLAlchemy and Alembic migrations.
- **Privacy by design (LGPD).** Honeypot, per-IP rate limit, strict validation, restricted CORS and logs without personal data.
- **Accessibility.** WAI-ARIA carousel, focus-managed dialog, errors linked to fields and support for reduced motion.

## Overview

SOLID is a landing page for a new brand of 3D-printed parts. Its goal is to **present the catalog and generate contacts**. There is no cart, checkout, payment, shipping or customer account. A **read-only admin area** lets the brand review the contacts received, protected by a token.

## Problem

- A new brand needed a professional storefront and a lead channel without building a full online store.
- Asking for a quote had to be quick from any product.
- The contact form collects personal data, which must be handled carefully under Brazil's data protection law (LGPD).

## Solution

- One page: hero, showcase, highlights, catalog, quote form and footer.
- A REST API that only exposes active products and accepts contact requests; contacts are never listed publicly.
- A read-only admin area for consulting requests, disabled unless a token is configured.
- Demo data loaded by a single command, so the whole flow can be shown before real photos exist.

## Key features

| Area | Description |
| --- | --- |
| Showcase | Products from the API, 6-second rotation, progress bar, thumbnails, pause; WAI-ARIA carousel pattern |
| Catalog | Accent-insensitive search, category filter, announced result count, skeleton, error with retry, empty state |
| Details dialog | Native `<dialog>`, larger image, full description, specifications, focus returns to the trigger |
| Quote | Product and subject pre-filled from the catalog; shared selection between catalog and form (signal) |
| Form | Field validation, `aria-invalid` / `aria-describedby`, focus on first invalid field, success only after `HTTP 201` |
| Admin | 20 contacts per page, newest first, search, product filter, full message, `mailto:` reply, copy email |
| Theme | Light and dark, follows the system by default, saved choice applied before the first paint |
| Background | Isometric parts printed layer by layer on a canvas, up to 30 fps, paused when the tab is hidden |

## Tech stack

| Layer | Technologies |
| --- | --- |
| Front end | Angular 17.3 (standalone components, signals, Reactive Forms, Router), TypeScript 5.4, Tailwind CSS 3.4, Lucide icons, self-hosted Inter font |
| Back end | Python 3.12, Flask 3.0, Flask-SQLAlchemy / SQLAlchemy 2.0, Pydantic 2.6, Flask-Cors, Flask-Migrate (Alembic) |
| Database | SQLite 3, foreign keys enabled on every connection |
| Tests | pytest (API), Jasmine + Karma (front end) |

## Architecture

```text
frontend/ (Angular)
  core/         site config, models, HTTP services, shared state, layout
  shared/       utilities
  features/     home (hero, showcase, highlights), catalog, contact, privacy, admin

backend/ (Flask)
  routes/       products, contacts, admin contacts, health check
  services/     business rules and rate limiting
  schemas/      Pydantic input and output models
  models/       Product and Contact (SQLAlchemy)
  errors        single error contract, Pydantic errors translated per field
  cli           init-db · seed-demo · backup-db · admin-token
  migrations/   Alembic
```

### API contract (summary)

| Method | Resource | Purpose |
| --- | --- | --- |
| `GET` | products | Active products, with optional search and category filters |
| `GET` | product by id | One active product; `404` for missing or inactive |
| `POST` | contacts | Create a quote request; `201` on success |
| `GET` | admin contacts | Paginated contacts with search and product filter; requires `Authorization: Bearer` |
| `GET` | health | Service status |

Every error follows the same JSON shape, with field-level messages when validation fails.

### Data model

- **Product**: name, category, description, technical specifications, image and status (`active` / `inactive`).
- **Contact**: name, email, subject, message, optional product and submission date.
- The contact → product foreign key uses `ON DELETE RESTRICT`: products with contacts are deactivated, never deleted.

## My contribution

Solo project: visual identity applied to the page, Angular front end, Flask API, data model, migrations, command-line tools, generated illustrations and tests.

## Challenges and learnings

**Protecting a public form.** Honeypot field, per-IP rate limit, request body size limit, content-type check, strict Pydantic validation (extra fields rejected), transaction with rollback on database failure, restricted CORS and logs without personal data.

**A token-protected admin area.** The token is compared in constant time, invalid attempts are limited per IP (`429` after the limit), and it is kept only in the tab's `sessionStorage`, never in the URL. The admin log records only that a query happened (page and total), never its content.

**Small scope on purpose.** No cart or accounts kept the project to what the brand needed first. SQLite fits the expected volume, and the API already accepts search and category filters for when the catalog grows.

**Accessibility and motion.** The carousel follows the WAI-ARIA pattern, the dialog manages focus, the form links errors to fields, and every animation respects `prefers-reduced-motion`.

### Known limitations

- The admin area only reads contacts; products are managed through the database.
- A single shared admin token, without individual users or per-person audit.
- The rate limit is kept in memory: it resets on restart and is not shared between processes.
- Catalog search runs on the client over the full list, suitable for tens or hundreds of items.
- Images are generated SVG illustrations, not photos.
- The privacy notice is a base text and must be reviewed by whoever is responsible for the data.

## Results and next steps

- 94 automated tests: 55 on the API (pytest) and 39 on the front end (Jasmine/Karma).
- First version built in about two weeks.
- Manual checks of the full catalog → details → quote flow, of the behavior with the API offline, of the layout from 320 px to 1280 px without horizontal scrolling, and of both themes.

Next:

- replace the demo illustrations with real photos;
- host the API with persistent storage behind HTTPS;
- review the privacy notice with the person responsible for the data and define a retention period for contacts;
- individual admin users with an audit trail and a product management panel.

## Use of AI

I used AI as a support tool during development: to compare approaches between Angular and Flask, weigh trade-offs and review my own ideas before committing to them. It worked like a sparring partner for thinking, not as the author of the project.

The decisions were mine: the problem, the scope, the architecture and the rules came from my own analysis and were validated by me. Every suggestion was evaluated, adapted or discarded based on what made sense for the project, and I understand and can explain every part of what was built.

## Privacy

Catalog data and images are fictitious demo items. Contact records, tokens, environment files and databases are never versioned. This page describes the project at an architectural level only.
