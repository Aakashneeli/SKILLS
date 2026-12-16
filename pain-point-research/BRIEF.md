# Company brief

Write the editable draft as `<company-run-dir>/<Company> - pain brief.md`. Use the dedicated dated company directory assigned in [SKILL.md](SKILL.md). The output root defaults to `~/worksmith-tech/pain-briefs/` unless the user specifies another destination. Write for someone preparing a sales conversation. Use one short section per problem so the reader can see the evidence, proposed fix and people to approach together. Start with the strongest case. Aim for one A4 page per company, usually one or two concise cases. Use plain company names as titles and full HTTPS links. Keep important details if a continuation is needed. The coordinator or solo researcher exports the final PDF using [DELIVERY.md](DELIVERY.md).

## Markdown pattern

````markdown
# <Company name>

<One sentence on what to discuss first and why. Correct any mistaken premise here.>

## <Specific problem in plain language>

<What is going wrong, who it affects and the observed consequence.> [S1 p.12]

[<Publisher> — <document, date and page or section>](<direct source URL>)

**Proposed solution · <Automation, Business process automation (BPA) or AI agent>**

<Give the solution a descriptive name. Explain what triggers it, what it does with which records, and who approves sensitive actions.>

**Who to contact**

- [<Current name>](<public evidence of role>) — <title>. <Why start with this person?>
- <Suggested role, if unverified> — <What this additional person could validate or approve.>

**First step.** <A useful opening question or a small pilot and the outcome to measure.>

## Questions worth testing

- <Company-specific question prompted by a linked observation. What would confirm or rule it out?>
````

## Keep it short

- Repeat the problem section as needed. If several problems share one solution, group them and cite each. If the same problem calls for different solutions, pair each with its own contacts. Write the actual role after *Suggested role* when a name is unverified. Omit unnecessary contacts.
- For a verified business-critical problem only, start the heading with **Business-critical —** and lead with the concrete consequence. Mention any workaround and why exposure remains. Use ordinary headings for everything else. No empty critical section or generic disclaimer.
- Put a descriptive clickable link immediately beside or below every factual claim, including evidence for urgency. Give dates and page, section, timestamp or review date as appropriate. When using saved sources, also keep the matching ID in the claim sentence, e.g. `[S1 p.12]` or `[S4]` for unpaginated material. Use saved page numbers for the optional checker. Omit IDs without a local index. Prefer paraphrase.
- Include financial amounts only when useful. Distinguish loss, overdue cash and process size. State scope, period and units. Explain material uncertainty in one sentence. Label derived amounts *our calculation* and show the inputs. Never promise savings.
- Keep scores, research logs, generic company profiles and implementation detail in working notes. Use the guidance in [AUTOMATIONS.md](AUTOMATIONS.md) to design the proposal. Keep the reader-facing explanation short.
- Include **Questions worth testing** only for useful unresolved ideas. When there is no supported pitch, say why, give the best linked observation and a discovery question if useful. If a real pain has no suitable build, explain the limit briefly. Never invent a solution or contact to complete the layout.
- Before saving, remove placeholders, sample citations, unused headings and code fences. Open the links and check that each supports the nearby claim or role.
