---
name: feature-ideas
description: Analyze an existing codebase and suggest small, high-value, low-complexity feature opportunities that fit the current product and architecture. Use this when the goal is to find practical next features, quick wins, or small extensions that improve user value, developer productivity, code quality, maintainability, performance, reliability, UX, workflow, automation, or security without major rewrites.
---

# Quick Win Feature Finder

Find the best **practical next tasks** in an existing repository, the way a product engineer who also writes the code would: features small enough to be realistic, valuable enough to matter, and close enough to the current system that they read as its natural next step rather than a greenfield idea.

## Scope

Every suggestion must ship inside the current architecture and product direction, by one team, without a rewrite, migration or auth redesign, and must point at something in the repo. Prefer extending an unfinished or hinted-at flow over inventing a new capability, and current-structure-compatible improvements over cleaner but disruptive ones. If the repository quality is poor, still suggest features within the current structure; mention cleanup only where it directly enables a high-value small feature.

If the codebase is mostly backend, AI/LLM, or data pipeline oriented, treat API consumer experience, observability, reviewability, operability, guardrails, and workflow smoothness as its UX and product surfaces, rather than forcing frontend-style ideas.

## Where opportunities hide

Repeated logic that wants to become a small feature or helper flow; half-built, implied or TODO-marked flows; unused or underused utilities, endpoints and infrastructure; missing validations, feedback loops, audit trails, retries, fallbacks, summaries, filters, admin controls or review steps; clumsy internal or admin workflows; gaps between what the system can do internally and what it exposes; automation and lightweight security wins.

## Judging and ranking

Judge and rank suggestions in this priority order:
1. user value
2. developer productivity
3. code quality
4. maintainability
5. performance
6. reliability
7. UX polish

Return the top 3 immediate suggestions, plus at most 2 clearly lower-priority next-phase ideas when they help.

## Output

Write the result as a markdown file. Each point must name something in this repo.

### Codebase observations
3 to 6 short, codebase-grounded observations that explain why the suggestions below make sense: what the product does, who uses or operates it, and what is present, partial, or missing nearby.

### Top 3 immediate feature suggestions

#### 1. Feature name
- **Why it matters:** the user, business, or workflow value
- **Why it is low complexity:** why it is realistic in this repo
- **Where it fits in the current codebase:** the modules, flows, endpoints, services, jobs, or layers it belongs to
- **Estimated effort:** one of `Very small`, `Small`, or `Medium-small`
- **Next step:** the most practical first move

Repeat for features 2 and 3.

### Next-phase ideas
Optional; at most 2 brief ideas, clearly lower priority than the top 3.

## Quality bar

The reader should come away thinking the agent understood the repo and that these are buildable, useful next tasks. Generic roadmap filler, advice with no repo grounding, architecture fantasies, ideas that are valuable but not actually small, and ideas that ignore the current structure miss the bar.
