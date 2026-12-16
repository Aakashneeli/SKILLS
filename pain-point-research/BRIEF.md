# Writing the company brief

Save as `pain-briefs/<company-slug>/<Company> - pain brief.md`. Write for the person deciding whether to approach the company. They should be able to act after reading the opening and check your reasoning in the sections below.

## Choose the opening

Use one of these decisions based on the strongest surviving evidence. Write a specific headline in your own words. These examples illustrate tone only.

- **Propose a pilot.** A documented operational problem has a defensible intervention and a gap remains. Example — *Propose a refund exception queue to the payments lead.* Explain why now, what to measure and what could make the pilot unnecessary.
- **Investigate first.** A company-specific signal suggests a problem, but the workflow or cause is uncertain. Example — *Ask the payments lead where refunds spend the most time.* Give the question and the evidence that would change the decision. Lead with the best hypothesis below the opening. Omit pitches and scores if none qualify.
- **Hold off.** No credible opportunity or useful test survives. Example — *Hold off until the new returns system has reported results.* Explain the decisive evidence or gap and what would justify revisiting. A short note with sources is enough.

Correct a mistaken user premise in the first sentence. If recommending a contact, use a suggested role unless a source confirms ownership. Never present a recommendation as an existing company practice.

## Markdown layout

Use the relevant parts of this outline. Replace every placeholder, including sample citations and links. Remove unused sections, instructional wording and code fences. Keep a single title and sentence-case headings. Aim for a short opening of about 80 words and stay within roughly 1,500 words before sources for a typical brief. Let the evidence determine length.

````markdown
# <Company> — operational pain brief

*Internal research · <day month year>*

## <Decision expressed as a concrete action>

<Strongest cited observation and why it matters now. State the main uncertainty or objection.>

**Next step.** <Who to approach, what to ask or propose, and how the answer changes the decision.>

## Company overview

<Legal entity, listing status and business> [S1 p.1]. <Revenue and net profit or loss, with currency, units and reporting period> [S1 p.8].

## Recommended Automations & AI Agents

### <Solution name> — <Automation, Business process automation (BPA) or AI agent>

**Pitch.** <One sentence you could say to the prospect. Connect a specific problem to the change you propose and the result you would test.>

**Problem addressed.** <Briefly name the documented pain and reference the numbered finding or findings below.>

**How it works.** <What starts the workflow, what it reads, what it does and which role approves sensitive actions.>

**Systems and data.** <Cite confirmed systems. Label proposed integrations and access still to verify.>

**Who to approach.** <Suggested decision-maker and why this falls within their remit.>

**Pilot and expected impact.** <Bound the trial to one team, channel or process. Describe the improvement to test without promising savings.>

**Success metric.** <One measure, its cited baseline or how to establish it, and what result would justify expanding.>

## Operational findings

### 1. <Observable problem in the company's language>

**Evidence.** <What happened, to whom, over what period and at what scale. Cite each material fact.>

> <Short exact passage that adds something the summary cannot convey>
>
> — <Speaker or role>, <document>, <date> [S2 p.4]

**Workflow.** <What is known about the task, owner and records. Identify the part a pilot could change and any limits.>

**Existing fix.** <What is already addressed, the gap left and the source or search tried.>

**Financial impact.** <Cited loss or cash tied up, currency and period. If unknown, say so.>

**Ask.** <One question that could change the recommendation.>

## Hypotheses to test

### <Question about a possible bottleneck>

**Signal.** <Company-specific observation with citation.>

**Possible explanation.** <How friction might arise, why it would matter and a plausible alternative.>

**What we checked.** <Evidence for or against, including any existing fix.>

**Deciding test.** <Question or record to inspect, contrasting outcomes and what to do in each case.>

## Other findings

- **<Issue>.** <Cited observation and why it is lower priority, already addressed or outside the scope of automation.>

## How the opportunities rank

| Finding | Money | Testimony | Persistence | Fit | Total |
|---|---:|---:|---:|---:|---:|
| <Short name> | <n> | <n> | <n> | <n> | <n>/12 |

<Explain the deciding difference or tie-break in one sentence.>

## Evidence gaps

- <What remains unknown, where you looked and which decision depends on it.>

## Sources

| ID | Publisher and document | Published |
|---|---|---|
| S1 | [<Publisher> — <document title>](<original URL>) | <Date or undated> |
````

## Editorial checks

- Include the recommendations section even for a single supported pitch. If none qualifies, omit it and lead with the deciding question or reason to hold off. Never turn a hypothesis into a pitch to fill the section.
- Present up to three leading solutions in priority order. Put the strongest first. Combine findings served by the same build into one recommendation and reference each finding by number. Keep supporting detail in the findings. Give any additional qualified opportunities one line each with their proposed build under Other findings.
- Rank all scored findings individually. For a single finding, put its four component scores and total under it and skip the ranking table.
- Explain the score as an internal priority out of 12, with up to three points each for financial impact, witness support, recurrence and workflow fit. Check the arithmetic and order against step 6. Keep hypotheses outside the ranking.
- Distinguish losses, cash tied up and process size. If only process size is known, write *Loss unknown* and put the scale in the evidence paragraph. Show inputs and arithmetic for derived figures, labeled *our calculation*. Never translate exposure into promised savings.
- Use short paragraphs and concrete verbs. Cut generic introductions, repeated conclusions and sales language. Explain unfamiliar abbreviations. Include a quote only when the wording matters. Use the pilot guidance in [AUTOMATIONS.md](AUTOMATIONS.md) in natural prose and justify added complexity when relevant.
- Cite paginated sources as `[S1 p.12]` using the original PDF page or the corresponding saved page when using the optional checker. For unpaginated sources use `[S4]` and name the section, timestamp or review date in the prose or quote attribution. Never invent page numbers. Keep figures and citations together in the same sentence or table cell. Reserve double quotation marks and blockquotes for exact source words. Mark omissions with … and keep the attribution inside the same blockquote.
- List every cited ID once, with its original link. Keep search logs in research notes. Check the rendered structure for broken tables, stray placeholders, unsupported claims and duplicate sections. The evidence checker cannot assess these.
