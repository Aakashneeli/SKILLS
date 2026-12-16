---
name: code-review
description: Review committed changes, branches, PRs or work in progress for correctness, regressions, requirements, test quality and maintainability. Report actionable findings by severity.
---

# Code review

Review read-only. Return findings to the caller for implementation decisions.

## Establish what changed

- Honour the supplied scope and starting SHA. Otherwise infer the PR base, branch target or HEAD for local edits. Ask only if competing scopes would materially change the review. Resolve refs to commit SHAs before reviewing. Report invalid refs clearly.
- For a recorded starting SHA use `git diff <start> HEAD`. For a branch or PR use `git diff <base>...HEAD` from the merge base. Inspect `git log <start-or-base>..HEAD --oneline` with the chosen base. Flag rewritten history if the recorded start is no longer an ancestor.
- For working-tree reviews inspect `git status --short`, `git diff --cached`, `git diff` and relevant untracked files. Check the combined tracked result against HEAD or the selected baseline as well. Include committed changes when requested. Keep unrelated local edits outside committed reviews. If Git is unavailable, use supplied changes or before/after artifacts and state coverage limits.
- Verify the selected change set is nonempty before delegating. If empty, report the scope checked and stop.
- Prefer the supplied task, ticket and spec. Otherwise infer the tracker from repository instructions, docs/agents/issue-tracker.md when present, remotes and issue references in commits or PRs. Check relevant local specs and standards. If requirements are unavailable, disclose the gap and continue the other checks.

## Review responsibilities

For substantial changes, launch three independent read-only reviewers in parallel when available and permitted, one per responsibility. Give each the same pinned scope, diff commands or artifacts, requirements, relevant standards, verification evidence and reporting rules. Wait for results. For small changes use one reviewer covering all three. If delegation is unavailable or incomplete, cover remaining responsibilities locally in separate passes.

1. **Correctness and regressions.** Trace affected callers, data flows and failure paths. Look for concrete defects involving edge cases, numerical precision, compatibility, resource lifetime, concurrency, nondeterminism, privacy, security or data integrity. Distinguish introduced problems from existing ones.
2. **Specification and tests.** Map each criterion to behaviour and evidence. Identify omissions, incorrect outcomes and scope creep. Check whether assertions exercise the intended path, use independent expectations and catch plausible failures. Look for weakened tests, missing negative cases and misleading mocks. Cite the requirement where available.
3. **Maintainability.** Apply documented project conventions and architecture. Cite actual rule violations. Treat smells such as duplication, unclear names, misplaced responsibilities and speculative abstractions as heuristics. Raise them only with a concrete maintenance consequence. Respect local conventions and skip routine issues already enforced by tooling.

## Report

Verify findings against the surrounding code, merge duplicates while preserving categories and rank by severity across responsibilities.

- P0 — critical failure, severe security exposure or data loss.
- P1 — incorrect behaviour or major regression.
- P2 — meaningful limited defect or maintainability problem.
- P3 — optional improvement with a specific benefit.

For each finding give severity, category, file and line or closest location, triggering conditions, observed or inferred failure, impact and a reproduction or concrete demonstration. Suggest a focused correction when useful. Separate confirmed defects from open questions. State coverage, checks actually run and remaining gaps. If no actionable findings survive verification, say so explicitly.
