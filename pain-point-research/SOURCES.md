# Sources and routes

Reachability was tested from a script in December 2026. Where a route fails, record the gap and move on.

## Route table

Copy this into your notes and fill in a source ID or a gap for every row that applies.

| Bench | Source | Applies to |
|---|---|---|
| Leadership | Latest annual report | listed |
| Leadership | Previous annual report (leadership letter, management discussion, complaints table) | listed |
| Leadership | Last three earnings call transcripts | listed |
| Leadership | Latest investor deck or results release | listed |
| Leadership | IPO prospectus (DRHP/RHP/S-1) | listed in the last two years, or about to list |
| Leadership | Interviews, founder posts, podcasts, company blog | all; the main leadership route for unlisted |
| Outside | Latest rating note, and the one before it | all in India with bank debt |
| Outside | Regulator and court orders, recalls, tax demands | all |
| Outside | Press from the last 24 months | all |
| Customers | App reviews | has an app |
| Customers | Complaint sites and forums | sells to consumers or small businesses |
| Customers | Case studies, tenders and disputes naming the company | sells to businesses |

## India, listed

`evidence.py listed "<name>"` prints quarterly and yearly results, debtor and inventory days, and direct links to annual reports, call transcripts, decks and rating notes. It shows the first match: check the name, and search the full legal name if it is wrong. Cite figures from the filing itself; the printed tables only tell you where to look.

Where the pain sits in an Indian annual report:

- **Leadership letter and management discussion**: look for "Weaknesses", "Risks and concerns", and explanations of segments that fell
- **Business responsibility report (BRSR)**: the complaints table gives consumer complaints filed and pending, two years side by side. Turnover rates and fines are here too
- **CARO annexure** to the auditor's report: stock differences, gaps between bank returns and books, statutory dues paid late
- **Key audit matters**: what the auditor found hardest to trust
- **Notes**: receivables ageing, provisions, stock written down, contingent liabilities, ratio changes over 25% with the company's own explanation

## India, unlisted

Check for an IPO filing first (search `"<legal name>" DRHP`): a draft prospectus beats everything else, with working capital days, ratio explanations, litigation and customer concentration in one document.

Otherwise the best witness is usually a **rating note**. Agencies publish a reasoned note, with "key weaknesses" and figures, for private firms that borrow from banks.

Search the web for `"<legal name>" rating rationale` plus CRISIL, ICRA, CARE, Acuite, Infomerics or Brickwork, then `fetch` the PDF or page. CARE PDFs (careratings.com/upload/CompanyFiles/PR/), CRISIL pages (crisil.com .../RatingDocs/) and ICRA notes (icra.in/Rationale/ShowRationaleReport) all fetch cleanly. "Issuer not cooperating" in a note means its figures are old. A company with no bank debt has no note: record that and lean on press, interviews and customers.

## Scanned reports

`fetch` reads scanned pages by OCR when `tesseract` is installed and marks the title. OCR misreads digits: confirm any figure or quote you use from one against the page image.

## US and global

SEC filings fetch from `www.sec.gov` (`links` on the EDGAR filing index, then `fetch` the document). Read the 10-K's management discussion and the 10-Q's changes; its risk factors section is mostly boilerplate, so keep only risks stated as having happened. For UK firms use Companies House strategic reports. Elsewhere, start at the company's investor page with `links --match "pdf|annual|quarter"`.

## Customers

- **Apps**: `evidence.py reviews "<name>"` lists apps; check the developer is the company, then rerun with `--play` or `--ios`. It keeps 1 to 3 star reviews from the last 24 months, so it shows what complaints are about, never how common they are. It prints the dates covered for each star rating: for a big app the newest 600 may span only days, so raise `--count` before claiming a trend.
- **Complaint sites**: `links "https://www.consumercomplaints.in/?search=<name>" --match "<name>.*-c\d+"`, then `fetch` up to ten recent complaints. Read matches before counting them: a keyword count overstates a theme.
- Mouthshut, Trustpilot, Reddit and India Ratings refuse scripts. If the user asks for them, the `kimi-webbridge` skill can read them in the user's own browser.

Count complaint themes over the whole sample and quote the typical one, not the angriest. Give the sample size and dates. Leave out names, phone numbers and order numbers of private people.

## Press

Search the company name with each of: loss, delay, penalty, recall, shortage, strike, complaint, GST demand, store closures, layoffs. Trace a story back to the filing or order it reports and cite that where you can reach it.
