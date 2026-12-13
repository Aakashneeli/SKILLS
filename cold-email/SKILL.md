---
name: cold-email
description: Write, rewrite, or sequence B2B cold emails from lead context, picking a proven practitioner style (Braun, McKenna, Holland, 30MPC, Bay/Coleman, Nowoslawski, Berman, Mahrle). Use when drafting cold outreach to a lead, fixing a cold email draft, or writing cold follow-ups.
---

# Cold email

The prompt carries the **brief**: the sender and their offer, plus whatever the user knows about the lead (profile, posts, company news, notes). Write from that brief only; every claim about the lead or the sender's results must trace to it.

## Process

### 1. Read the brief

Pull out:
- **Offer**: the one problem the sender solves, and any proof (named result, number, client type).
- **Lead facts**: tag each one as *self-authored* (their post, talk, podcast), *trigger* (something that just changed: funding, hire, launch, new role, expansion), *company fact*, or *role only*.

If the offer is missing and the context can't supply it, ask one question. Missing lead facts are fine: they decide the style.

**Done:** the offer is one sentence and every lead fact is tagged.

### 2. Pick the style

A style the user names wins. Otherwise take the first row that matches, top to bottom:

| Brief has | Style |
|---|---|
| A draft to fix | `rewrite` (Mahrle) |
| Self-authored content you can tie straight to the offer | `premise` (Holland) |
| Rich public professional detail on a high-value lead, and time for a longer email | `smykm` (McKenna) |
| A trigger | `trigger` (Bay / Coleman) |
| One solid company or role fact | `problem-4` (30MPC) |
| A service offer you can turn into concrete ideas for this company | `creative-ideas` (Nowoslawski) |
| A strong, relevant case study with a number, little lead detail | `proof-first` (Berman) |
| Role only | `poke-the-bear` (Braun) |

**Done:** one style chosen, with a one-line reason tied to the brief.

### 3. Draft

Read the chosen style in [STYLES.md](STYLES.md) and follow its structure, length, and ask. Write the subject with [SUBJECTS.md](SUBJECTS.md). Each style owns its ask; the shared rule is that the ask grows with how concrete the offer is. For follow-ups or a sequence, also read [SEQUENCE.md](SEQUENCE.md).

**Done:** subject line and body written in the style's shape.

### 4. Audit

Run every rule in [PRINCIPLES.md](PRINCIPLES.md) against the draft and fix what fails. The **guardrail** section is pass/fail: an email that fails it is rewritten, never sent with a caveat.

**Done:** every rule checked, guardrail passed.

## Output

```
Style: <style> — <one-line reason>
Subject: <best option>  (alternatives: <option 2> · <option 3>)

<body>

Follow-up (optional): <one short follow-up per SEQUENCE.md>
```

Then list any placeholder you left (`[case study]`, `[metric]`) because the brief didn't supply it. Never invent a result, client, or lead fact to fill one.
