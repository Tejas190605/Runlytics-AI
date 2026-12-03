# Database schema

| Area | Primary entities | Notes |
| --- | --- | --- |
| Identity | users, identities, sessions, consents, roles | Auth provider IDs are unique; consent is immutable/audited. |
| Athlete | athlete_profiles, preferences, goals, goal_progress, achievements, personal_records | One profile per user; metrics stored canonically. |
| Activities | activities, activity_streams, imports, import_rows, source_connections | Source + external ID is unique; raw imports live in object storage. |
| Training | planned_workouts, calendar_events, training_loads, recovery_snapshots | Derived facts preserve their observation window. |
| Intelligence | feature_sets, model_versions, predictions, insights, coach_threads, coach_messages | Prediction values retain model/feature provenance. |
| Operations | notifications, audit_events, webhook_events, job_runs | Retention policies and correlation IDs apply. |

All tenant-owned records carry `user_id`, `created_at`, and `updated_at`; deletion uses a privacy workflow, not unbounded application-level cascades. UUID primary keys, UTC timestamps, and JSONB only for schemaless source payloads are required.
