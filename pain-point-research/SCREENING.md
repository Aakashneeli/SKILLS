# Screening an industry or region

Goal: a shortlist of companies whose pain is visible, operational and big enough to pay for a fix. Shortlist three unless the user gave a number.

## 1. Longlist

Use the user's size, region and listing limits. With no size given, aim for Rs 100 to 5,000 crore revenue: large enough to pay, small enough to lack an in-house automation team.

- **Listed, India**: use exchange sector lists, industry directories or a peer screener. The optional `evidence.py peers` command can help identify companies.
- **Unlisted, India**: search for rating notes: the industry, the city or state, "private limited", "rating rationale", and a pain phrase such as "elongated operating cycle", "stretched liquidity", "high receivables" or "rating downgraded". Vary the phrase and the agency.
- **Elsewhere**: industry association members, exchange listings, trade press.

**Done:** at least ten companies, each with size, location and source.

## 2. Triage

For initial triage, review the latest rating note if unlisted, or recent results and a call or leadership letter if listed. Use comparable public material where these are unavailable. Record one line each.

| Company | Revenue | Strongest observation | Possible cause or open question | Public material |
|---|---|---|---|---|

During triage, apply the brief business-critical check in step 5 of [SKILL.md](SKILL.md). Follow strong signals and prioritize substantiated critical problems among otherwise qualified prospects. Ordinary operational problems still qualify.

Before dropping a company for lack of explicit testimony, consider whether the way it operates suggests a specific bottleneck. Check that lead against another source if available. Keep promising cases as labeled discovery prospects, ranked separately after evidenced opportunities. Apply the financial checks in step 3 of [SKILL.md](SKILL.md) before ranking. Keep credible operational problems even when the amount is uncertain.

Drop a company when its pain is only market or strategic, when it is insolvent or in default (it cannot pay), or when there is too little to read.

**Done:** every longlisted company has a line and a keep or drop reason.

## 3. Shortlist

Rank companies with established pains by how clear the operational pain is, then by its size against revenue where figures are reliable and comparable, then by how much there is to read. Save the triage table, reasons and sources as `<screening-run-dir>/shortlist.md` in the dedicated dated screening directory defined in [SKILL.md](SKILL.md). Use `~/worksmith-tech/pain-briefs/` unless the user specifies another destination. Assign each company a separate dated company directory and pass its absolute path to the assigned researcher. Link completed briefs from the shortlist.

Write up as many as the user asked for; by default, all of the shortlist. Where you can start subagents, give each shortlisted company to one, telling it to use this skill on that company; otherwise take them in rank order.
