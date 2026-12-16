---
name: maintain-verification-skill
description: "Audit a project verification skill and feature map against source and live behaviour, or maintain affected journeys during implementation. Use for /maintain-verification-skill or \"audit the verify skill\"."
disable-model-invocation: true
---

# Maintain a verification skill

Adapted from [pstack](https://github.com/cursor/plugins/tree/65f7ce609b20660d4aee5dd5bd748df433459a0c/pstack/skills/maintain-verification-skill). Use the focused pass when called from implement. A standalone invocation defaults to the full audit. Both modes follow the edit scope below.

## Focused implementation pass

1. Use the caller's project skill and diff, including pending changes. Compare the requirements, source entry points and feature index. Select changed journeys, affected neighbours and new or removed capabilities. Include all affected paths when shared launch or harness behaviour changes. If nothing is affected, return without edits.
2. Update only stale instructions, owned helpers, feature files and their index. Follow the existing feature format. Add a reproducible regression scenario for a fixed user-visible bug. Remove obsolete paths only when the change is intentional. Preserve unrelated work and assertions. Report broken product behaviour to implement for repair.
3. Follow the project's launch, doctor, drive, evidence and cleanup instructions for each affected journey. Use the real user surface and verify actions, visible outcomes and side effects. Re-run changed instructions and helpers live. Clean up owned resources even after failure and check that private evidence survives teardown. If a required prerequisite is missing, report the affected path and blocker.
4. Return coverage, evidence locations, edits and gaps to implement. Leave commits and delivery to the caller. Stop here.

## Full audit outcomes

Report clean when every feature is verified and no changes are needed, changed for proven corrections, or blocked for incomplete coverage. Include any unavailable prerequisites.

## Edit scope

Only edit the verification skill's own directory (its SKILL.md, features/, and any harness scripts it owns). Never edit product code during a run: a behavior the map describes that the app no longer does is either doc drift (fix the map) or a product regression (report it, don't paper over it in docs).

## Full audit

0. **Locate the target.** Find the verification skill to maintain: the project-local skill whose body has launch/drive sections and a feature map (check .agents, .claude, .codex and .cursor skills directories, deduplicating aliases). Several candidates → ask which one; none → stop and point at `/create-verification-skill` instead of inventing a target.

1. **Index hygiene.** Read the feature map README and glob its sibling files. Fix missing, extra, duplicate, or dead entries. Lightweight; no generated inventory.

2. **Source wave.** Use one read-only subagent per feature file in parallel where available and permitted. Otherwise perform equivalent local passes. Each explains "how does this user-facing feature work?" from source, flags likely doc drift with citations, and returns one concise live-verification recipe. Children never drive the app and never edit files. Return shape: feature summary / source entry points / likely drift or none / one recipe.

3. **Reconcile.** Every feature file has a returned summary. Merge overlapping recipes into as few app states as practical. Spot-check cited drift; don't re-prove clean claims. Sweep recent churn for user-facing surfaces missing from the map — require a concrete source path before calling one missing.

4. **Live pass.** Required even when source looks clean. The coordinator owns all driving; follow the verification skill's own launch model — one long-lived instance driven serially for servers and UIs, or a fresh isolated session per drive for short-lived CLIs (the skill's Launch section decides, not this one). Exercise every feature at least once, and hold three invariants the whole pass, whatever the failure: (1) never drive an instance you haven't health-checked since it last did something surprising — doctor before first drive, doctor on each fresh session where sessions are the unit, doctor again after any failed drive, and where doctor can't see the failure (a wedged UI state on a healthy process), reset to a known state or relaunch rather than hoping; (2) evidence captured so far survives every cleanup, checked at its named location, not assumed; (3) nothing a drive started outlives that drive's usefulness — failed-iteration residue is cleaned whether the session is stuck, exited, or shared (for a shared instance, clean the residue, not the instance). A doctor failure caused by skill drift is drift: fix it under edit scope and retry once — restart whatever the fix invalidated, nothing more — before calling the pass `blocked`. A feature that can't be reached is `verified-unreachable` only with the concrete prerequisite (auth, entitlement, OS, external state) and the route attempted; if the map omits that prerequisite, that's drift. Any harness fix from triage gets re-driven live before it ships. Final teardown happens after the last drive of the run — including those re-proofs — so nothing outlives the run (evidence stays, per the skill).

5. **Triage.** Wrong or missing user-POV description → doc drift, fix it. Working behavior the harness can't drive → harness gap, fix it; a harness fix follows the same helpers rule as generation (scripts executable, invocation documented in the skill body). App behavior that's actually broken → product gap; record it for the user, keep it out of the skill changes.

6. **Finish.** Re-read every changed file. Deliver proven corrections together under the repository's delivery rules. Open at most one PR and only when authorized. For clean or blocked runs, report coverage and gaps without opening a PR.

Keep concise run notes in a scratch location and out of commits.
