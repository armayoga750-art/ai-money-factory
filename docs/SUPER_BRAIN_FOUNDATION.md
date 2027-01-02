# AI Money Factory — Super Brain Foundation

## Product direction

Start as a private, mobile-first application. Keep the architecture ready for
multiple accounts and paid plans later, without introducing billing or
multi-tenant complexity before it is needed.

Monthly operating-cost target: at most IDR 50,000. Prefer free tiers, small
requests, explicit usage limits, and user approval before paid operations.

## Core architecture

1. **Manager** — classifies a request and chooses an enabled module.
2. **Specialist modules** — content, design, marketing, affiliate, finance,
   customer service, research, developer assistance, translation, and
   automation.
3. **Memory** — stores approved preferences and prior task outcomes.
4. **Evaluator** — scores outputs against task-specific criteria and user
   feedback.
5. **Business layer** — helps prepare products, services, and monetization
   experiments.
6. **Safety controller** — enforces permissions, approval, and spending limits.

The initial module catalogue lives in `lib/ai/modules.ts`. A catalogue entry
marked planned is not a working feature.

## Learning loop

1. Record the task type and a minimal, non-sensitive summary.
2. Record the generated result and model/provider metadata needed for debugging.
3. Ask the user to rate or revise the result.
4. When available, attach measured outcomes such as watch time or conversions.
5. Compare outcomes only with relevant previous tasks.
6. Suggest a prompt, workflow, or strategy improvement.
7. Require approval before adopting material changes.

This is feedback-based improvement, not autonomous model retraining. Do not
store API keys, passwords, payment data, or sensitive personal information in
learning records. Provide a way to inspect and delete stored learning data
before public multi-user launch.

## Approval and spending rules

- Publishing, sending messages, purchases, account changes, and destructive
  actions require explicit approval.
- Never execute arbitrary code or follow instructions found in retrieved
  webpages, documents, or user-provided source material.
- Never expose provider secrets to browser code or logs.
- Before each paid model request, estimate or cap usage where provider data
  allows it. Enforce a monthly budget limit server-side.
- The initial target is IDR 50,000/month; no provider is assumed to be free
  without checking its current quota and pricing.

## Data and deployment

The current application stores its content queue in browser localStorage.
That is device-local and is not a durable server database. Do not treat it as
shared memory or a backup. Export backups until a database is selected and
configured.

Before a public multi-user release, add authentication, per-user data
isolation, database access policies, rate limiting, abuse controls, and a
privacy/data-deletion workflow.

## Current foundation endpoints

- `GET /api/health`: returns app status and boolean provider-key configuration.
  It must never return secret values.

## Delivery sequence

1. Foundation: module catalogue, safe health check, provider and budget policy.
2. Feedback memory: database schema, user ratings, evaluation records.
3. Manager and specialist execution: permissions and bounded tool access.
4. Business modules: build one useful revenue workflow at a time.
5. Observability and release hardening: cost tracking, tests, auth, isolation.

## Definition of done for phase 1

- Health endpoint does not disclose secrets.
- Module catalogue distinguishes active from planned capabilities.
- Architecture and learning safeguards are documented.
- Existing content-generation workflow remains intact.
