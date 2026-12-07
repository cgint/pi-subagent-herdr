# Repository Guidelines & Memory: pi-subagent-herdr

## Mission & Purpose
Build a native Pi extension (`pi-subagent-herdr`) that provides direct tools to Pi coding agents for managing and interacting with sub-agents running in Herdr workspaces/panes. This replaces the bash-script-heavy `sub-agent-herdr` skill with ergonomic, first-class Pi extension tools.

## Key Directives & Workflows
- **Core Values:** Honest progress over appearance; no workarounds as final state; ground and verify with live tool execution and code inspection.
- **Firstmate & Supervision Roles:** Horst (lead) coordinated discovery with Judith (original pane `w2V:p2`, historical only) and bounded workers. On another machine establish a fresh peer; never reuse old pane IDs without verification.
- **Re-entry Routine:** Read `AGENTS.md`, `PROJECT_OVERVIEW.md`, `REQUIREMENTS.md`, `docs/findings.md`, and `docs/HANDOFF.md` before continuing.

## Maintenance
- Dependency upgrades, audit hygiene and verified push: follow `.pi/skills/repo-maintenance/SKILL.md` (self-sufficient routine + repo-specific facts).
- Test/typecheck entry point: `npm run check` (= `tsc --noEmit` + node test runner on the `.test-build/` output).
- Current pre-existing test failures (re-verified 2026-12-02 after the tmpdir test-scratch fix): 5 fail out of 314 — `shellQuote` zsh round-trip (1) + injected fork_command tests (4), plus their suite-aggregate line; the earlier "1 cancelled" does not reproduce.
- `.pi/skills/` is agent-local and gitignored; never add maintainer-facing skills to the `pi.skills` manifest or root `skills/` — that channel belongs to extension users.

## Collaboration roles
- The lead remains the user's Firstmate and owns strategy, integration, acceptance, and the user conversation. Use the user-designated buddy as an equal-level discussion partner, not as a grunt-work delegate.
- Delegate bounded grunt work to cheap, capable subagents when the work warrants delegation. Verify evidence independently and clean up owned panes; never rename or close the user's buddy pane.
- Git integration handoffs must preserve in-progress merges: inspect and resolve in place; never abort/reset/recreate without lead authorization. Readonly is an assignment boundary, not proof of filesystem isolation: local Git metadata writes were observed despite that mode. Forbid config writes explicitly and independently check side effects; compare hashes using the same algorithm.
- Buddy pane IDs are session-local: obtain or verify the current user-designated pane on re-entry rather than persisting a reusable handle.
- Cross-repository authority clarification: respect the other repository's agent as its Firstmate. Coordinate changes, verification and local memory through messages; do not execute commands against that repository. Do not close or rename its Firstmate pane.
- **Communication:** Reply briefly and directly with only decision-relevant facts, constraints, risks, and next steps. Persist fuller durable detail in its canonical repository artifact rather than chat; create a status file only when writes are allowed and no canonical artifact fits.

## Durable Pairing Memory & Standing Stewardship Contract
- **Durable Pairing Memory:** Repository-owned, filesystem-persisted knowledge that enables future sessions to continue without losing intent, constraints, or decisions.
- **Remembering Contract:** Remembering is complete only when persisted to the filesystem. Chat context or promises to write later do not count; if blocked, report **not persisted**.
- **Stewardship Duty:** Agents hold proactive authority, responsibility, and accountability to curate, maintain, correct, and prune pairing memory without waiting for explicit prompts.
- **Curation Standard:** Memory is future-oriented curation, not a log of current session effort. Use the filter: **FUTURE → CONSEQUENCE → ESSENCE → HOME**:
  - *Future:* Who will use this later, and when?
  - *Consequence:* What action, decision, bug, or costly rediscovery does it prevent?
  - *Essence:* What is the smallest stable statement preserving that value?
  - *Home:* What canonical file owns it?
- **Immediate Triggers:** User statements indicating information matters for future work ("remember this", "take note") override agent discretion on whether to persist (while respecting scope and brevity).
- **Memory Checkpoint:** Before concluding meaningful work, identify durable findings, update canonical files, prune stale notes, and report updates clearly.
- **Memory Boundary:** Repository-owned docs (`AGENTS.md`, `PROJECT_OVERVIEW.md`, `docs/`) hold durable knowledge. `agent/` is strictly for agent-internal ephemeral scratch/work artifacts.
- **Feature Documentation Structure:** All new features follow `docs/feature-impl/<YYYYMMDD>-<feature-short-name>/`. See `docs/feature-impl/README.md` for conventions.

## Search guardrail
- Never run `find /Users/cgint` or `find /` (whole-tree scans); scope finds to a named subdirectory.

## Explore capture (2026-10-06)
- Role-based sub-agents idea (model + instructions per role; controller/worker/reviewer/rubberduck/critique; rejected team syntax; env-var vs launcher-flag model-channel fork): `docs/20261006-idea-role-based-subagents.md`.

## Phase state (2026-11-08)
- /herdr-new-clean-session implemented (uncommitted, working tree): clean-session.ts (HerdrCleanSessionService — 0600 pre-created handoff md, umask-077 python3 conversion strictly before any Herdr call, always-non-empty handoff instruction, fork-mirrored split/tab/run choreography), scripts/pi-cleansession-launcher.sh, bundled+hardened scripts/pi-session-to-md (torn last line at EOF skipped with a stderr warning; earlier malformed lines still fatal; dev-bin original untouched), index.ts registration (cleanSessionTransport dep, parseForkArgs reused), tests/clean_session.test.ts (30 tests, incl. real-converter torn-line/middle-line/0600 regression and explicit partial-file-deletion assertions), package.json files entry, .gitignore scripts/__pycache__. `npm run check`: 343 tests, 337 pass, 5 fail + 1 cancelled — all pre-existing. Adversarial fresh-eyes review: 10/10 checklist satisfied, zero blocking findings. Spec+plan: docs/feature-impl/20261108-herdr-new-clean-session/.

## Phase state (2026-10-03)
- 0.2.0 ergonomic contract implemented (9 tools, pane sole address, two-tier freshness, console spread isolation); unit test suite passes (count is not a contract). Automated acceptance and bounded native evidence/limits: docs/ergonomic_acceptance.md. Busy steering, timeout recovery and final corrections are unit-verified; human testing follows the authorized GitHub push. Unit passage alone is not acceptance; cite timestamped observations, never a permanent count.
- Current validated host: Pi 1.8.0 line (dev caret pins ^1.8.0/^1.8.0, typebox 1.4.4, typescript 7.0.2, @types/node 26.x). Initial registration/footer controls were recorded on Pi 0.99.1. Host SDK/pi-ai/TypeBox are wildcard peers; exact local dev pins follow the validated host.
- Settled: distinct subagent_* names; Escape interrupts, close terminates; reuse the worker runtime, no positional tasks, prompt only after managed detection; terminal waits include idle+done+blocked, delivery/identity/working evidence gates; footer via ctx.ui.setStatus.
- 0.2.0 contract: pane is the sole caller-facing address; no public continuation/cursor/receipt IDs; ownership is informational only (no control gates); prompt defaults wait=true, start defaults wait=false; send defaults to no console; two-tier freshness (terminal_seen_during_submission / state_changed_after_submission); consoleSpread prevents status/seq clobbering.
- Console tails are code-point snapshot suffixes, not assistant answers. Active alternate-screen history uses visible only on typed agent_not_idle; real other read errors remain visible.
- Readonly workers use terminal-only evidence; editable artifacts stay inside worker cwd. The runtime guard has no report-path carve-out, but is not a security sandbox: a readonly reviewer mutated local Git config during acceptance. The lead removed the added setting; runtime hardening is outside this repository's scope. See docs/security.md.
- Verifier-owned test workers/managers/workspaces independently absent. Other-repository Firstmates may remain available as peers, not cleanup targets. Historical pane handles are never reusable; no buddy/user pane was controlled.
- Authorized always-on runtime loading and fresh native editable-controller→readonly-child integration verified; evidence/limits: docs/evidence/nested_worker_live.json. Readonly workers load the extension but their --tools allowlist excludes native tools; default start mode is readonly, so recursive controllers must explicitly be editable.
- **agent-end-pane-reminders (2026-10-10, live-verified on Pi 1.0.0):** bounded steer at `agent_end` when owned sub-agent panes are live-open. One-line visible steer (`display:true`), raw status (no verdict), driving LLM reflects and decides keep/close/wait. Guard: re-entrancy latch + per-turn budget (2) + max auto-continues (3), reset only on genuine user input. OQ4 resolved: extension embeds raw status via `execute("list")`. Scope, mechanism, live evidence, review fixes: `docs/feature-impl/20261008-agent-end-pane-reminders/6_implementation__agent-end-pane-reminders.md`. Follow-ups (not blockers): no abort guard, no AbortSignal to list().

## Current ergonomic adaptation (2026-10-03)

Automated acceptance and exact coverage/limits are in `docs/ergonomic_acceptance.md`;
`docs/tool_usage_review.md` retains the agreed design and historical team discussion.
The user authorizes scoped source/tests/version/canonical-doc commit and normal GitHub
push for later human testing. The earlier checkpoint/implementation-team phase is
complete. Firstmate owns strategy, independent inspection, acceptance and publication;
bounded integration/review workers do not inherit commit/push authority. The buddy
remains an equal-level peer, never a cleanup resource. Pending submission context is
memory-only. No research changes, new orchestration, installed runtime/config/model
edits, packaging/publication or force push belong to this goal.

## Later multi-pane source acceptance (2026-10-03)

`subagent_wait` now supports mandatory `{panes, until:"first"|"all"}` while retaining
single-pane behavior and the same 9 tools. Firstmate independently accepted corrected
source after failing-first core/registration regressions, bounded secondmate critique,
genuine native calls/PIDs/oracles and independently absent owned fixtures. Contract,
aggregate/zero-cap bounds and precise core-only/native limits: `docs/multi_pane_wait.md`;
final hashes/provenance/cleanup: `docs/evidence/multi_wait_native_acceptance.json`.
User subsequently authorized a scoped commit and normal GitHub push for this change.
Deployment, package publication and configuration/model edits remain unauthorized;
unrelated work must stay outside the commit.
Caller schema may remain stale single-pane until appropriately refreshed. Historical
fixture handles are evidence only, never reusable control addresses.

## Declared limits / follow-up
- Installed readonly inline-brief parser quirk persists on0.99.1/1.0.0; extension avoids it via post-detection prompt. Later authorized extension-loading rollout does not repair or rely on positional briefs.
- Multiline send deliberately rejected. Genuine pi-herdr unavailable; conditional co-loading unexecuted, never claimed collision-free.
- Selected Qwen model can loop or suffer upstream errors. A separate348-call pwd loop timed out honestly and was inspected/Escape-recovered; passing20turn batch is functional, not a statistical guarantee.
- **2026-11-05 dependency refresh:** dev pins 1.0.0→1.5.0 (host SDKs), typebox 1.3.27→1.4.4, typescript 5.9→7.0.2 (major), @types/node 22→26. Fresh lockfile; `npm audit` 4→0 at root cause (SDK 1.5.0 ships brace-expansion 5.0.12, minimatch 11.0.3, undici 8.12.3). No force/overrides/ignores. The 2026-10-02 residual-risk state (brace-expansion 5.0.9 under the old SDK shrinkwrap) is superseded — see docs/security.md. Typecheck clean; test failures on master are pre-existing (fork_command 4 + core zsh 1), not from this change.
- **2026-12 dependency refresh:** host SDK dev pins 1.5.0→^1.8.0 (caret range), fresh lockfile; `npm audit --audit-level=moderate` exits 0; typecheck and full test suite pass. Baseline CI added (`.github/workflows/ci.yml`, Node 22/24 matrix).
- **History rewrite (2026-12-02, user-authorized):** the dep-refresh commit had accidentally committed 10 `.fk-*` fork-test scratch files (PID one-liners) plus a dead one-line `.gitignore` "rule". `git filter-repo --invert-paths --path-glob '.fk-*'` removed them from all history; rewritten `master` force-pushed. Pre-rewrite hashes (e.g. `97d2e07`) are obsolete — rebase stale local branches onto the new `master`. Root cause fixed: the fork-command tests now use per-test `mkdtemp` dirs under `os.tmpdir()` with recursive `finally` cleanup (`tests/core.test.ts`); the `.fk-*` ignore glob was removed as unnecessary.

## Technical decision authority (user clarification)
The user owns requirements and delegates technical design, implementation and acceptance to the Firstmate, supported by equal-level buddy discussion, bounded workers and independent verification. The earlier human Plan 2 approval gate is superseded; do not ask the user to approve architecture. Escalate only actual requirements/scope/authorization blockers.

## Profile-management boundary (user clarification)

All five packaged collaboration skills and the Herdr-specific worker runtime stay
in this extension. Profile management is OUT: do not bundle or invoke `pi-profile`.
Workers launch plain `pi` directly against `~/.pi/agent` (or `PI_CODING_AGENT_DIR`),
accepting only unset or `default` `PI_WORKER_PROFILE`. Never modify or delete
shared runtime originals, cmux or other supervisors as part of this correction.
Package-local removal is distinct from legacy Herdr retirement.

## Scope correction — repository-only extension
Original first-version scope: user forbade changes to installed supervisor skill scripts; reuse unchanged runtime, no positional task, prompt after detection. **Targeted later authorization (2026-10-02):** user requested the authoritative `~/.local/bin` runtime/template change to always load `pi-subagent-herdr`, then explicitly requested deployment, commit and push. That repository's Firstmate owns its source/tests/skill docs, generator/deploy workflow and Git; no direct commands against it. Its reported rollout/normal push and this repository's independently verified fresh nested live probe are distinct evidence. Do not generalize authorization to unrelated external edits, config changes, force push or publication.
