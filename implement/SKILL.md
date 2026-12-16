---
name: implement
description: Implement a task from a ticket, spec or conversation through verification, local commits, review and fixes.
disable-model-invocation: true
---

# Implement

Run the whole workflow from this invocation. Use the task already in context or supplied as an argument. If the target is genuinely ambiguous, ask which task to implement. Load the companion skills yourself by name or read their linked files relative to this skill directory. Resume here after each one.

## Establish scope

When Git is available, before editing record the starting HEAD SHA and inspect staged, unstaged and untracked work. Preserve unrelated changes. Read repository instructions, the ticket and parent requirements, relevant architecture decisions, code and tests. Check dependencies and identify the project's verification commands. Map each acceptance criterion to observable evidence. For informal tasks derive the criteria from the request.

Look for project-local verify-* skills in repository instructions and under .agents/skills, .claude/skills, .codex/skills and .cursor/skills, including the affected package. Resolve aliases once. Read the relevant launch, drive and evidence instructions and feature index. If none exist, continue with normal project verification without generating a skill or asking for one.

## Build and verify

Choose per behaviour, combining approaches within one ticket. Respect explicit user and repository requirements.

- For regressions, high-risk rules and deterministic contracts where a failing example adds confidence, follow [tdd](../tdd/SKILL.md) for that portion.
- For routine work, implement directly and add or update meaningful tests where behaviour changes.
- For exploration, establish representative inputs and comparison criteria first. Measure alternatives, retain the justified solution and turn stable expectations into regression checks.

Use independent expectations from requirements, fixtures, worked examples or invariants. Keep changes focused and refactor within scope. Run focused tests during development and typecheck after meaningful changes where applicable. Run the full applicable suite and repository checks before review. Investigate failures and distinguish pre-existing problems from regressions.

## Maintain project verification

Skip this section if no applicable project verification skill exists. Before committing, exercise affected journeys through the applicable project skill. For a mapped app, read [maintain-verification-skill](../maintain-verification-skill/SKILL.md) directly and follow its **Focused implementation pass** with the task diff, requirements and affected features, including new entry points. This is part of implementation and requires no separate user invocation. Reuse live evidence from this pass. For a skill without a feature map, follow its existing format to update and prove changed journeys.

Include proven skill and map changes with the implementation in the same review and commit. Fix in-scope product regressions in the implementation workflow and repeat affected journeys after fixes. Report evidence locations and any blocked checks. Never claim completion for unverified requirements.

## Review and finish

1. Check the diff against each criterion. When Git and commits are available, commit only task changes on the current branch, preserving unrelated staged work. Include the issue reference when available. Do not push or open a PR unless requested.
2. Automatically follow [code-review](../code-review/SKILL.md) on the committed changes. Pass the original SHA, task scope, requirements and verification evidence. If commits are disallowed, use its working-tree mode. If Git is unavailable, review the task changes directly against the initial state as far as possible.
3. Validate findings against the code. Fix actionable defects within scope, add regression coverage, run affected checks and commit fixes under the same rules. Re-review substantive changes against the original SHA. Stop when no material findings remain or further progress needs unavailable input. Avoid repeated reviews for cosmetic edits.
4. After fixes, rerun the full applicable suite and final static checks on the resulting revision. Address new failures before completion. Report each criterion with evidence or a specific gap, checks run, commits, unresolved findings and limitations. Mark unverified work explicitly.
