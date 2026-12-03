# Software requirements specification

## Purpose
Runlytics AI helps runners turn activity, recovery, and goal data into clear, personalized decisions. The primary user is a self-coached recreational to competitive runner; coaches and administrators are secondary personas.

## Core capabilities
1. Secure account, consent, profile, unit and notification preferences.
2. Activity ingestion from CSV, GPX/FIT, Strava, Garmin, and WHOOP, with idempotency and provenance.
3. Dashboard presenting trend, training load, readiness, recovery, goals, activities, and explainable insights.
4. Calendar, workout history, achievements, personal records, goal tracking, weekly/monthly reports, and notifications.
5. AI coach grounded in the athlete's approved data, with source inputs, uncertainty, and safe language.
6. Analytical models for fatigue, injury-risk screening, race prediction, performance trend, recovery/readiness, and training load; future plug-ins for VO2 max, running economy, lactate threshold, PB prediction, and optimization.
7. Admin capability for integration health, model registry, audit trail, and support-safe user administration.

## Non-functional requirements
- Responsive WCAG 2.2 AA interface, full keyboard support, reduced motion, and accessible chart alternatives.
- Tenant isolation, encrypted transport, secret management, least-privilege roles, retention/deletion controls, and audit logs.
- P95 read APIs below 400 ms excluding model/AI work; asynchronous imports, reports, model scoring, and notifications.
- Availability-aware health/readiness endpoints, structured logs, tracing/error monitoring, backups, migrations, and repeatable CI.

## Acceptance principle
No recommendation is shown without its measurement window, input freshness, and a plain-language explanation. Medical claims are excluded.
