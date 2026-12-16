# Single and batch delivery

## Plan the research

- Use the output root from step 1. For one company, research it directly. For named lists, cover every requested company, including private companies and those with sparse evidence. Screening limits apply only to open-ended prospect searches.
- Read all provided lists, sheets and relevant columns. Preserve list names, row order, URLs, geography and user notes. Maintain a working manifest with original list and row, resolved entity, unique folder, assignment, status, brief path and final page. Resolve aliases before combining. Research a duplicate entity once at its first position and preserve all list memberships. Distinguish subsidiaries and similarly named companies. Flag unresolved identities rather than guessing.
- For multiple companies, use subagents when available. Give each free worker one company at a time in bounded waves within the agent limit. Keep the queue moving as workers finish. For very large inputs, assign disjoint small groups if helpful. If delegation is unavailable, run the same queue sequentially.
- Give workers this skill's absolute path, entity context, relevant user instructions and their assigned absolute output folders. Ask them to complete steps 1–7 for their assignments, verify links and write only their own Markdown and research materials. Workers return paths, key evidence and gaps. They must not delegate further or assemble the PDF. The coordinator owns the manifest, shared files and final delivery.
- Check results as they arrive. Retry incomplete assignments or finish them yourself. Resume interrupted batches from verified entries. Reconcile every row before delivery. Include an honest short status page for unresolved companies or insufficient evidence. Distinguish research failures from a finding of no current opportunity. Never silently skip an entry.

## Produce the PDF

Use [BRIEF.md](BRIEF.md) for content. For a single company save the PDF beside its Markdown with the same base name. For batches default to one bookmarked PDF at `<batch-or-screening-run-dir>/<batch-slug> - company briefs.pdf` in the dedicated dated directory from step 1, in first-seen order across lists. If the user requests separate PDFs per list, reuse the verified briefs in each list's original order. Use an unambiguous batch name. Avoid overwriting unrelated reports.

From the skill directory run the following with absolute paths. Supply one or more verified drafts in final order. Use the manifest to build arguments programmatically for large batches. Do not glob unrelated files.

```sh
uv run --script scripts/brief_pdf.py "$output_pdf" "$first_md" "$second_md"
```

Omit the second input for a single company. The renderer uses WeasyPrint with system fonts and Pango. It starts every company on a fresh A4 page, tries a compact layout for overflow, then allows continuation pages. Footer counts are per company. If this tool is unavailable, use another local PDF exporter with equivalent layout, bookmarks and clickable links. Keep raw HTML, images and complex tables out of the drafts.

## Verify and deliver

- Open the PDF. Check company names, order and bookmark destinations against the manifest. Check source and contact links survived export. Verify text is selectable. Inspect the first, last, longest and any unusual pages for clipping, missing glyphs, orphaned headings and unreadable type. For long batches also inspect a sample across lists.
- Aim for one page per company. Edit repetition and redundant background first. Keep evidence, uncertainty, relevant contacts and distinct solutions. Allow extra pages when needed. Never truncate content or shrink body text below 10 pt.
- Link the PDF as the primary deliverable. For batches, report counts of unique companies, duplicates and unresolved entries, noting any exceptions. Retain Markdown as working files. If PDF generation genuinely fails after fallback, disclose the blocker and provide available drafts as partial work.
