# Cypress 2.0

> End-to-end test suite for CRECI-SP's applications, built with Cypress and run on Azure DevOps.
> Português: [README.pt-BR.md](README.pt-BR.md)

| | |
| --- | --- |
| **Category** | QA automation / CI |
| **Status** | Evolving (stages 1–3 complete, stage 4 in progress) |
| **Period** | Sep 2026 – present |
| **Role** | Team member: suite restructuring, pipeline and reports |
| **Source code** | Private repository |

## At a glance

**79** test cases · **31** spec files · **4** applications covered · **3/5** roadmap stages done

- **Test architecture.** Specs per application and feature, Custom Commands for login and navigation, fixtures for test data.
- **Reliable runs.** Waits on page state instead of fixed `wait()`, stable selectors and scenarios independent of execution order.
- **CI and visibility.** Azure DevOps pipeline with secret variables; each run posts a report with metrics and evidence to Discord.

## Overview

Cypress 2.0 restructures, expands and improves the automated tests of the applications run by CRECI-SP (Conselho Regional de Corretores de Imóveis do Estado de São Paulo, the regional council of real estate brokers). The suite moved from basic access checks to complete user flows and produces data for automated analysis of each run.

```text
Automated tests → wider coverage → reports → AI analysis → continuous monitoring
```

## Problem

| Area | Situation before | Goal |
| --- | --- | --- |
| Organization | Each application with its own structure | One standard for files, scenarios and folders per application |
| Coverage | Mostly checks that pages opened | Validate complete flows and business rules |
| Reuse | Common steps repeated across specs | Custom Commands and shared helpers |
| Reliability | Fixed waits and fragile selectors | Stable selectors and waits on page state |
| Reports | No consolidated view of a run | Automatic report delivered to the team |

## Solution

### Testing principles

- **Separation by application and feature.** Each application has its own folder of specs.
- **Independent scenarios.** No spec depends on the execution order of another.
- **Stable selectors.** No reliance on volatile classes or element positions.
- **Custom Commands** for common steps such as authentication and navigation.
- **Fixtures** for organized test data.
- **Functional assertions.** Check the expected result, not only that an element exists.
- **Minimal fixed `wait()`.** Dynamic elements are handled by waiting for a condition.
- **Evidence.** Screenshots and videos for every failure.

### Credentials

Access tokens are never stored in the code:

- locally, Cypress reads them from an environment file that is ignored by git; only an example file with empty values is versioned;
- in the pipeline, each value is a **secret variable** passed to Cypress with the `CYPRESS_` prefix.

## Key features

| Application | Covered today |
| --- | --- |
| Institutional website | Main pages, section navigation, important links and elements, forms |
| Real estate portal | Property registration and editing, field validation, attribute selection |
| Distance learning (Moodle) | Standardized login and logout, main learning flows, certificates |
| PTAM | Scenarios by feature, form and field validation, navigation |
| Internal case-workflow system | Being integrated on a dedicated branch |

### Reports

Every run sends a consolidated report with:

- total, passed, failed and skipped tests;
- success rate and execution time;
- main failures with screenshots and evidence;
- comparison with previous runs.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Testing | Cypress, JavaScript (ES6+), Mocha, Chai, Custom Commands, fixtures |
| CI/CD | Azure DevOps Pipelines, secret variables |
| Reports | Discord, AI failure analysis (in progress) |

## Architecture

```text
cypress/
├── e2e/                 specs organized by application
│   ├── <application-a>/
│   ├── <application-b>/
│   └── ...
├── fixtures/            test data per scenario
├── support/
│   ├── commands.js      reusable Custom Commands (login, navigation)
│   └── e2e.js           global configuration
└── reports/             execution output used by the consolidated report
```

### Execution flow

1. The Azure DevOps pipeline starts a run and maps the secret variables to Cypress environment variables.
2. Cypress runs the specs of each application in headless mode, collecting screenshots and videos on failure.
3. The results of every spec are merged into a single report.
4. The report is posted to the team's Discord channel.
5. Failures are classified automatically to point out regressions and unstable tests (stage 4).

Locally the same suite runs with `npx cypress open` (interactive) or `npx cypress run` (headless).

## My contribution

This is a team project inside CRECI-SP's IT area. My responsibilities were:

- reorganizing the specs by application and feature under a single naming standard;
- writing shared Custom Commands for authentication and navigation, and moving test data to fixtures;
- removing credentials from the code (example file, ignored local file, pipeline secret variables);
- integrating the suite into the Azure DevOps pipeline;
- setting up the consolidated report delivered on Discord.

## Challenges and learnings

**Stability over speed of writing.** Fixed waits were the main source of flaky runs. Waiting for the state of the page and using selectors that survive layout changes made results trustworthy.

**Different authentication per application.** Tokens, the learning platform's own login and admin areas each work differently. One Custom Command per application keeps that complexity out of the specs and separates authentication from the scenario being tested.

**Making results visible.** A report posted where the team already talks gets read; a pipeline log rarely does. The cost is one more integration to maintain.

**Growing without breaking.** New applications are developed on a dedicated branch with a compatible structure and merged gradually after validation.

## Results and next steps

- 79 test cases in 31 spec files covering 4 applications.
- Roadmap stages 1 (restructuring), 2 (expansion) and 3 (reports) complete.

| Stage | Scope | Status |
| --- | --- | --- |
| 1 · Restructuring | Organization, standards, separation by application, new scenarios | Done |
| 2 · Expansion | Functional coverage, stability, Custom Commands, business rules | Done |
| 3 · Reports | Automatic collection, consolidated report, evidence, Discord delivery | Done |
| 4 · Artificial intelligence | Classification and analysis of runs | In progress |
| 5 · New application | Integrate the internal case-workflow system | In progress |

Planned next:

- AI-generated run summaries and suggestions of new test scenarios, using run history;
- broken link detection and responsive tests on the institutional website;
- complete create, edit and delete flows for every property type on the portal;
- course content and completion states on the learning platform.

## Use of AI

I used AI as a support tool during development: to compare test strategies, weigh trade-offs in how the suite is organized and review my own ideas before committing to them. It worked like a sparring partner for thinking, not as the author of the project.

In the parts I was responsible for, the decisions were mine: the suite structure, the test strategy, the pipeline and the reports came from my own analysis and were validated by me together with the team. Every suggestion was evaluated, adapted or discarded based on what made sense for the project, and I understand and can explain every part of what was built.

## Privacy

This project belongs to CRECI-SP's testing work and is published here at a descriptive level only. Application URLs, access tokens, user names, test accounts, test data, logos and pipeline configuration are not published. Internal systems are described by their function, not by name.
