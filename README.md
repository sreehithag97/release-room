# Release Room

[Open the live simulator](https://sreehithag97.github.io/release-room/)

Release Room is a browser-based release planning and rollback simulator. It models three fictional releases inspired by Sreehitha Gangula's experience with campus SaaS integrations, mortgage platform modernization, and a healthcare feature rollout at Express Global Solutions.

1. Choose a scenario and inspect a release step.
2. Verify prerequisites to unlock downstream work.
3. Complete a rollout, then simulate rolling back an upstream step. Verified dependents are reopened in reverse dependency order, while unrelated steps remain verified.
4. Export a JSON report with statuses, verification criteria, rollback procedures, and activity.

Progress persists locally per scenario. The site runs entirely in the browser. It has no service credentials, connections to employer systems, or real deployment capabilities.

## Architecture

- `scenarios.mjs` defines each release graph and simulated runbook.
- `task-graph.mjs` is the MIT-licensed dependency planner from [Signal Route](https://github.com/sreehithag97/signal-route).
- `release.mjs` implements pure state transitions and transitive impact analysis.
- `app.mjs` renders the workflow, persists progress, and exports run reports.

Run `node --test` for release, rollback, and validation tests. To run locally, serve the directory with a static HTTP server such as `python3 -m http.server 8000`.
