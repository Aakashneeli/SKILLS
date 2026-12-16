# Sources and routes

Use any available research tools. If one route fails, try another and record consequential gaps. All script examples are optional.

## Route table

Choose routes relevant to the company and follow promising leads beyond this table.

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

Look for filings, results, calls and investor decks on company and exchange websites. Optionally use `evidence.py listed "<name>"` to locate them. Confirm the entity and cite figures from the original filing.

Where the pain sits in an Indian annual report:

- **Leadership letter and management discussion**: look for "Weaknesses", "Risks and concerns", and explanations of segments that fell
- **Business responsibility report (BRSR)**: the complaints table gives consumer complaints filed and pending, two years side by side. Turnover rates and fines are here too
- **CARO annexure** to the auditor's report: stock differences, gaps between bank returns and books, statutory dues paid late
- **Key audit matters**: what the auditor found hardest to trust
- **Notes**: receivables ageing, provisions, stock written down, contingent liabilities, ratio changes over 25% with the company's own explanation

## India, unlisted

Check for an IPO filing first (search `"<legal name>" DRHP`): a draft prospectus beats everything else, with working capital days, ratio explanations, litigation and customer concentration in one document.

Otherwise the best witness is usually a **rating note**. Agencies publish a reasoned note, with "key weaknesses" and figures, for private firms that borrow from banks.

Search for `"<legal name>" rating rationale` with CRISIL, ICRA, CARE, Acuite, Infomerics or Brickwork. Open the original note and check the age of the figures, especially if the issuer is uncooperative. If unavailable, try interviews, press and customer accounts.

## Scanned reports

Read the page image directly or use OCR. Verify extracted figures and quotes against the image.

## US and global

For US companies, open the latest 10-K and 10-Q in SEC EDGAR. Compare management discussion and actual developments. For UK firms use Companies House strategic reports. Elsewhere, start with investor relations.

## Customers

- **Apps**: inspect store reviews directly or use `evidence.py reviews`. Confirm the developer and date range. Low-star reviews reveal complaint themes but cannot establish prevalence.
- **Complaint sites**: search by company name and read individual complaints before counting themes.
- For sites that block automated collection, use available browser access or seek another source.

Count complaint themes over the whole sample and quote the typical one, not the angriest. Give the sample size and dates. Leave out names, phone numbers and order numbers of private people.

## Press

Search the company name with each of: loss, delay, penalty, recall, shortage, strike, complaint, GST demand, store closures, layoffs. Trace a story back to the filing or order it reports and cite that where you can reach it.
