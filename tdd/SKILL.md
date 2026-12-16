---
name: tdd
description: Use for explicit test-first development or selected regression fixes, high-risk rules and deterministic contracts where failing examples improve confidence.
---

# Test-driven development

Apply the loop to the selected behaviour. Return to the calling workflow when it is covered.

## Choose the boundary

Infer the smallest stable interface from acceptance criteria, existing tests, domain rules and architecture. Respect relevant decisions and CONTEXT.md when present. Prefer observable behaviour through public interfaces and real integrations. Directly test stable module interfaces for algorithms, numerical tolerances and domain rules even when the application exposes only a CLI. Avoid private helpers and internal call sequences. Ask only if an unresolved choice materially affects product behaviour or architecture.

## Red, green, refactor

1. Derive expected results independently from the spec, a worked example, trusted fixture or invariant. For a defect, capture the smallest reproducible case. Group related examples or use parameterized cases when they express the same rule.
2. Run the focused tests before changing production code. Confirm the failure demonstrates the intended gap. Resolve setup errors first. If a test already passes, investigate coverage or the reproduction before changing code.
3. Implement the scoped behaviour coherently and rerun the tests. Preserve existing guarantees. Never weaken an expectation just to match the output.
4. Refactor within scope while green. Rerun relevant tests after structural changes. Repeat for distinct behaviours and check integration with surrounding code.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for boundary doubles.

## Choose evidence to fit the risk

- Use reviewed golden fixtures for known outputs and regression cases for discovered defects. Inspect snapshot changes before accepting them.
- Use property-based tests for invariants across inputs. Keep failing seeds or minimized examples.
- Pair round-trip tests with independent examples because inverse operations can share a bug.
- Use metamorphic tests for predictable transformations, such as area under rotation, and differential tests against an independent reference.
- For critical assertions, use targeted mutation testing when practical to confirm plausible faults are caught. Keep experimental mutations out of the final change.
