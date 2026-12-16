#!/usr/bin/env -S uv run -q --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["pymupdf", "beautifulsoup4", "google-play-scraper"]
# ///
"""Collect, search and verify public evidence about a company.

  listed  NAME                     Indian listed company: filings, transcripts, rating notes, ratio trends
  peers   [PATH]                   Indian listed companies by industry (no PATH lists the industries)
  links   URL [--match REGEX]      list a page's links (investor pages, complaint searches)
  fetch   URL --title T --dir D    save a PDF or page as page-numbered text, as source S1, S2, ...
  reviews NAME --dir D             save 1-3 star app reviews (no APP id: lists matching apps)
  scan    --dir D [--source S1]    rank sentences that sound like an admission of pain
  find    REGEX --dir D            search the sources, with page numbers and surrounding words
  page    S1 12-15 --dir D         print pages of a source
  check   BRIEF.md --dir D         verify every quote and cited number against the saved sources
"""
import argparse, datetime, html, json, pathlib, re, shutil, sys, time, urllib.error, urllib.parse, urllib.request

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
SCREENER = "https://www.screener.in"


def get(url):
    url = urllib.parse.quote(html.unescape(url), safe=":/?&=%#+,;@()~!*'$")
    req = urllib.request.Request(url, headers={"User-Agent": "research-script/1.0" if ".sec.gov/" in url else UA, "Accept": "*/*", "Accept-Language": "en"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read(), r.headers.get("Content-Type", "")
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            sys.exit(f"UNREACHABLE: HTTP {e.code} for {url}\nRecord it as a gap and use another source.")
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if attempt == 2:
                sys.exit(f"UNREACHABLE: {e} for {url}\nRecord it as a gap and use another source.")
            time.sleep(2)


def soup(raw):
    from bs4 import BeautifulSoup
    return BeautifulSoup(raw, "html.parser")


def squash(s):
    return re.sub(r"\s+", " ", s).strip()


# ---------- store ----------
def index(d):
    f = pathlib.Path(d) / "index.json"
    return json.loads(f.read_text()) if f.exists() else {}


def save(d, title, url, pages):
    d = pathlib.Path(d)
    d.mkdir(parents=True, exist_ok=True)
    idx = index(d)
    for sid, meta in idx.items():
        if meta["url"] == url and meta["title"] == title:
            break
    else:
        sid = f"S{len(idx) + 1}"
    body = "".join(f"\n=== page {i} ===\n{p}\n" for i, p in enumerate(pages, 1))
    (d / f"{sid}.txt").write_text(body)
    idx[sid] = {"title": title, "url": url, "pages": len(pages), "chars": len(body),
                "fetched": datetime.date.today().isoformat()}
    (d / "index.json").write_text(json.dumps(idx, indent=1, ensure_ascii=False))
    print(f"{sid}  {title}  ({len(pages)} pages, {len(body):,} chars)  {d / (sid + '.txt')}")
    if len(body) < 600 * max(1, len(pages)) / 4 or len(body) < 800:
        print("WARNING: very little text. Scanned PDF or script-rendered page; open it another way or record a gap.")


def pages_of(d, sid):
    f = pathlib.Path(d) / f"{sid}.txt"
    if not f.exists():
        return {}
    parts = re.split(r"\n=== page (\d+) ===\n", f.read_text())
    return {int(parts[i]): parts[i + 1] for i in range(1, len(parts), 2)}


# ---------- commands ----------
def cmd_listed(a):
    hits = json.loads(get(f"{SCREENER}/api/company/search/?q={urllib.parse.quote(a.name)}")[0])
    hits = [h for h in hits if h.get("id")]
    if not hits:
        sys.exit("No listed match. Treat the company as unlisted.")
    print("Matches:", "; ".join(f"{h['name']} {h['url']}" for h in hits[:6]))
    s = soup(get(SCREENER + hits[0]["url"])[0])
    print(f"\n# {hits[0]['name']}  {SCREENER + hits[0]['url']}")
    ratios = s.find("ul", id="top-ratios")
    if ratios:
        print(" | ".join(squash(li.get_text(" ")) for li in ratios.find_all("li")))
    for sec, label in (("quarters", "Quarterly results"), ("profit-loss", "Yearly results"), ("ratios", "Ratio trends")):
        t = s.select_one(f"section#{sec} table")
        if t:
            print(f"\n## {label} (Rs crore, days or %)")
            for tr in t.find_all("tr"):
                c = [squash(x.get_text(" ")) for x in tr.find_all(["th", "td"])]
                if any(c[1:]):
                    print(" | ".join([c[0]] + c[-8:]))
    docs = s.find("section", id="documents")
    for h in docs.find_all("h3") if docs else []:
        box = h.find_next("ul", class_="list-links")
        if not box:
            continue
        print(f"\n## {squash(h.get_text())}")
        for li in box.find_all("li")[: a.limit]:
            first = li.find("div")
            when = squash(first.get_text()) if first and not first.find_parent("a") else ""
            for link in li.find_all("a", href=True):
                print(f"- {when} {squash(link.get_text(' '))}: {link['href']}")


def cmd_peers(a):
    s = soup(get(SCREENER + (a.path or "/market/"))[0])
    if not a.path:
        for link in s.select('a[href^="/market/"]'):
            if squash(link.get_text()):
                print(f"{squash(link.get_text())}: {link['href']}")
        return
    for tr in s.select("table tr"):
        c = [squash(x.get_text(" ")) for x in tr.find_all(["th", "td"])]
        link = tr.select_one('a[href^="/company/"]')
        if c:
            print(" | ".join(c) + (f" | {link['href']}" if link else ""))
    more = sorted({x["href"] for x in s.select('a[href*="page="]')})
    if more:
        print("More pages:", " ".join(more))


def cmd_links(a):
    seen = set()
    for x in soup(get(a.url)[0]).find_all("a", href=True):
        href, text = urllib.parse.urljoin(a.url, x["href"]), squash(x.get_text(" "))
        if href not in seen and re.search(a.match, f"{text} {href}", re.I):
            seen.add(href)
            print(f"{text[:120]}: {href}")
    print(f"{len(seen)} links")


def cmd_fetch(a):
    raw, ctype = get(a.url)
    viewer = re.search(rb'data-pdf-url="([^"]+)"', raw[:2_000_000]) if raw[:5] != b"%PDF-" else None
    if viewer:
        raw, ctype = get(urllib.parse.urljoin(a.url, viewer[1].decode()))
    if raw[:5] == b"%PDF-" or "pdf" in ctype:
        import pymupdf
        doc = pymupdf.open(stream=raw, filetype="pdf")
        pages = [p.get_text() for p in doc]
        scanned = [i for i, t in enumerate(pages) if len(t.strip()) < 50 and doc[i].get_images()]
        if scanned and shutil.which("tesseract"):
            print(f"Reading {len(scanned)} scanned pages by OCR, a few seconds each...", flush=True)
            for i in scanned:
                try:
                    pg = doc[i]
                    ocr = pg.get_textpage_ocr(dpi=200, full=True)
                    pages[i] = pg.get_text(textpage=ocr)
                except Exception as e:
                    print(f"OCR failed on page {i + 1}: {e}")
            a.title += " (scanned, read by OCR)"
    else:
        s = soup(raw)
        for t in s(["script", "style", "noscript", "svg", "nav", "footer"]):
            t.decompose()
        text = re.sub(r"[ \t\xa0]+", " ", s.get_text("\n"))
        pages = [re.sub(r"\n\s*\n+", "\n", text)]
    save(a.dir, a.title, a.url, pages)


def cmd_reviews(a):
    from google_play_scraper import Sort, reviews, search
    if not (a.play or a.ios):
        for r in search(a.name, lang="en", country=a.country, n_hits=5):
            print(f"--play {r['appId']}   {r['title']}  by {r['developer']}  score {r.get('score')}  installs {r.get('installs')}")
        q = urllib.parse.quote(a.name)
        for r in json.loads(get(f"https://itunes.apple.com/search?term={q}&country={a.country}&entity=software&limit=5")[0])["results"]:
            print(f"--ios {r['trackId']}   {r['trackName']}  by {r['sellerName']}  score {r.get('averageUserRating')}  ratings {r.get('userRatingCount')}")
        print("Pick the app whose developer is the company, then rerun with its id.")
        return
    since = (datetime.date.today() - datetime.timedelta(days=30 * a.months)).isoformat()
    for store in [x for x in ("play", "ios") if getattr(a, x)]:
        rows = []
        if store == "play":
            for star in (1, 2, 3):
                got, _ = reviews(a.play, lang="en", country=a.country, sort=Sort.NEWEST, count=a.count, filter_score_with=star)
                rows += [(r["at"].date().isoformat(), star, squash(r["content"] or ""),
                          re.sub(r"^(Hi|Hello|Dear|Hey)\b[^,.!:]{0,40}[,.!:]", r"\1,", squash(r["replyContent"] or ""))) for r in got]
            url, title = f"https://play.google.com/store/apps/details?id={a.play}", f"Google Play reviews, {a.name}"
        else:
            for n in range(1, 11):
                raw = get(f"https://itunes.apple.com/{a.country}/rss/customerreviews/page={n}/id={a.ios}/sortby=mostrecent/json")[0]
                entries = json.loads(raw)["feed"].get("entry", [])
                if isinstance(entries, dict) or not entries:
                    break
                rows += [(e["updated"]["label"][:10], int(e["im:rating"]["label"]), squash(e["title"]["label"] + ". " + e["content"]["label"]), "")
                         for e in entries if int(e["im:rating"]["label"]) <= 3]
            url, title = f"https://apps.apple.com/{a.country}/app/id{a.ios}", f"App Store reviews, {a.name}"
        rows = sorted({r for r in rows if len(r[2]) > 30 and r[0] >= since}, reverse=True)
        if not rows:
            print(f"{title}: no low-star reviews with text in the last {a.months} months. Record a gap.")
            continue
        for star in (1, 2, 3):
            ds = [r[0] for r in rows if r[1] == star]
            if ds:
                print(f"{title}: {len(ds)} at {star} star, {min(ds)} to {max(ds)}")
        lines = [f"[{d}] {st}* {t}" + (f"\n   Company reply: {reply}" if reply else "") for d, st, t, reply in rows]
        save(a.dir, title, url, ["\n".join(lines[i:i + 40]) for i in range(0, len(lines), 40)])


PAIN = {
    3: r"fail(?:ed|ure|s)?|shortfall|penalt(?:y|ies)|written.?off|write.?offs?|leakage|pilferage|breakdowns?|manual(?:ly)?|"
       r"bottleneck|backlog|mismatch(?:es)?|discrepanc(?:y|ies)|rework|reject(?:ed|ions?)|non.?complian(?:ce|t)|show.?cause|"
       r"not (?:been )?(?:reconciled|received|recovered|up to|satisf)|unreconciled|overdue|disputed|downgrad\w+|stretched|elongat\w+|"
       r"attrition|under.?utili[sz]\w+|missed|fraud|misappropriat\w+|material weakness|qualified opinion",
    2: r"delay(?:s|ed)?|declin(?:e|ed|ing)|challeng(?:e|es|ing)|impacted|adversely|pressure|loss(?:es)?|shortages?|disrupt\w*|"
       r"constrain\w*|moderat(?:ed|ion)|deteriorat\w+|slow(?:er|down)?|struggl\w+|difficult\w*|weak(?:er|ness)?|inefficien\w+|"
       r"complaints?|grievances?|returns?|wastage|idle|provision(?:s|ed)?|concern|lower than|drop(?:ped)?|fell|erosion|unfortunately",
    1: r"higher|increase in|cost|receivables?|inventory|working capital|debtors?|manpower|turnaround|utili[sz]ation|collection",
}
ADMIT = r"\b(we|our|us|the company|company's|management)\b"
ACTUAL = r"\b(was|were|has|have|had|did|due to|because|owing to|on account of|led to|resulted)\b"
BOILER = (r"expected credit loss|impairment loss(?:es)? (?:is|are)|other comprehensive|recogni[sz]ed in the statement|"
          r"fair value|right.of.use|hereinafter|pursuant to|regulation \d+|section \d+|shall be|true and fair|"
          r"\bDIN\b|companies act|\bLODR\b|shareholders?|postal ballot|independent director|secretarial|whistle|"
          r"if any|principle \d|indicators?|"
          r"material misstatement|\bIND AS\b|forward.looking|actuarial|deferred tax|profit or loss|profit and loss")


NEGATED = r"\b(no|nil|not|never|without|any)\s+(?:\w+\s+){0,4}(?:instances?|delays?|defaults?|complaints?|grievances?|penalt|fraud|non.?compliance|loss|shortage|overdue|material|discrepanc)"
SECTIONS = {
    "Leadership letter": r"(chairman|chairperson|managing director|ceo|md)[\w&,'’ ]{0,30}(message|letter|statement|speech|desk)|dear (share|stake)holders|dear members",
    "Management discussion": r"management.{0,3}s? discussion (and|&) analysis",
    "Weaknesses and concerns": r"(risks? (and|&) concerns|weakness|threats)",
    "Key audit matters": r"key audit matters?",
    "CARO annexure": r"(auditor.{0,3}s report\) order|slow moving|statutory dues)",
    "Receivables ageing": r"(less than 6 months|6 months ?- ?1 year)",
    "Complaints table (BRSR)": r"(complaints.{0,200}pending (resolution|at)|consumer complaints in respect|complaints/ ?grievances on any)",
    "Ratios with explanations": r"(current ratio.{0,600}debt.{0,5}equity ratio|reasons? for (variance|change|movement))",
    "Working capital needs (prospectus)": r"(working capital requirements?.{0,400}holding (level|period)|holding (level|period)s?.{0,200}(inventor|receivable))",
    "Staff turnover table (BRSR)": r"turnover rate for permanent",
    "Disputes and contingent liabilities": r"(claims against the company not acknowledged|contingent liabilit)",
    "Technology already in place": r"(technology absorption|digital transformation|artificial intelligence|automation)",
}


def sentences(text):
    text = re.sub(r"-\n(?=[a-z])", "", text)
    return [x for x in (squash(p) for p in re.split(r"(?<=[.!?])\s+(?=[A-Z\"“(\[])|\n\s*\n", text)) if 40 <= len(x) <= 700]


def cmd_scan(a):
    idx = index(a.dir)
    for sid in [a.source] if a.source else idx:
        rows, where = [], {}
        for n, text in pages_of(a.dir, sid).items():
            for name, rx in SECTIONS.items():
                if re.search(rx, squash(text), re.I):
                    where.setdefault(name, []).append(n)
            for s in sentences(text):
                hits = {w: {m.lower() for m in re.findall(rf"\b(?:{rx})\b", s, re.I)} for w, rx in PAIN.items()}
                if not (hits[3] or hits[2]):
                    continue
                score = sum(w * len(h) for w, h in hits.items())
                score += 2 * bool(re.search(ADMIT, s, re.I)) + 2 * bool(re.search(ACTUAL, s, re.I)) + bool(re.search(r"\d", s))
                score -= 5 * len(re.findall(BOILER, s, re.I)) + 5 * bool(re.search(NEGATED, s, re.I)) + 3 * bool(re.search(r"\b(may|could|might)\b", s, re.I))
                rows.append((score, n, s))
        rows.sort(key=lambda r: -r[0])
        top = a.top or (20 if idx[sid]["pages"] > 40 else 40)
        kept = sorted(rows[:top], key=lambda r: r[1])
        print(f"\n##### {sid} {idx[sid]['title']}: top {len(kept)} of {len(rows)} candidate sentences")
        if idx[sid]["pages"] > 40:
            for name, ns in where.items():
                print(f"  section: {name}: p.{', '.join(map(str, ns[:14]))}")
        for score, n, s in kept:
            print(f"p.{n} ({score}) {s}")


def cmd_find(a):
    for sid in [a.source] if a.source else index(a.dir):
        for n, text in pages_of(a.dir, sid).items():
            flat = squash(text)
            for k, m in enumerate(re.finditer(a.regex, flat, re.I)):
                if k == 3:
                    print(f"{sid} p.{n}: more on this page")
                    break
                print(f"{sid} p.{n}: ...{flat[max(0, m.start() - a.context):m.end() + a.context]}...")


def cmd_page(a):
    pages = pages_of(a.dir, a.source)
    for n in page_list(a.number):
        print(f"=== {a.source} page {n} ===\n{pages.get(n, 'No such page or source.')}")


def norm(s):
    s = html.unescape(s).replace("­", "")
    s = re.sub(r"-\s*\n\s*", "", s)
    return re.sub(r"[^a-z0-9%]+", "", s.lower())


CITE = re.compile(r"\[(S\d+)(?:\s+p\.?\s*([\d,\s–-]+))?\]")


def page_list(spec):
    out = []
    for part in re.split(r",", spec or ""):
        m = re.findall(r"\d+", part)
        if len(m) == 2:
            out += range(int(m[0]), int(m[1]) + 1)
        elif m:
            out.append(int(m[0]))
    return out


def cmd_check(a):
    lines = pathlib.Path(a.brief).read_text().splitlines()
    idx, bad, warn, ok = index(a.dir), [], [], 0
    i = 0
    while i < len(lines):
        if not lines[i].startswith(">"):
            i += 1
            continue
        start, block = i, []
        while i < len(lines) and lines[i].startswith(">"):
            block.append(lines[i].lstrip("> ").rstrip())
            i += 1
        block = [b for b in block if b]
        attr = next((k for k, b in enumerate(block) if re.match(r"[—–-]\s", b)), None)
        where = f"line {start + 1}"
        if attr is None:
            bad.append(f"{where}: quote has no '— speaker ...' line")
            continue
        quote, cite = " ".join(block[:attr]), CITE.search(" ".join(block[attr:]))
        if not cite or not cite[2]:
            bad.append(f"{where}: attribution needs [S1 p.12]")
            continue
        sid, pg = cite[1], page_list(cite[2])
        pages = pages_of(a.dir, sid)
        if sid not in idx or not pages:
            bad.append(f"{where}: {sid} is not a saved source")
            continue
        hay = norm("\n".join(pages.get(p, "") for p in range(min(pg), max(pg) + 2)))
        miss, pos = None, 0
        for frag in re.split(r"…|\.\.\.|\[[^\]]*\]", quote):
            n = norm(frag)
            if len(n) < 4:
                continue
            at = hay.find(n, pos)
            if at < 0:
                miss = frag.strip()
                break
            pos = at + len(n)
        if miss:
            found = [p for p, t in pages.items() if norm(miss) in norm(t)]
            bad.append(f"{where}: not on {sid} p.{cite[2].strip()}: \"{miss[:110]}\"" + (f" (it is on p.{found})" if found else " (nowhere in the source)"))
        else:
            ok += 1
    for k, line in enumerate(lines, 1):
        if line.startswith((">", "#")):
            continue
        for m in re.finditer(r"[\"“]([^\"“”]{15,})[\"”]([^\"“”.]{0,160}?)(\[S\d+[^\]]*\])", line):
            cite = CITE.search(m[3])
            if not cite or len(m[1].split()) < 4:
                continue
            pages = pages_of(a.dir, cite[1])
            want = page_list(cite[2]) or list(pages)
            hay = norm("\n".join(pages.get(n, "") for n in want))
            if all(norm(x) in hay for x in re.split(r"…|\.\.\.|\[[^\]]*\]", m[1])):
                ok += 1
            else:
                bad.append(f"line {k}: inline quote not at {m[3]}: \"{m[1][:110]}\"")
        for cell in re.split(r"(?<=\])\s*[;|.]|\|", line):
            cites = CITE.findall(cell)
            if not cites or re.search(r"our (calculation|estimate|count|conversion)", cell, re.I):
                continue
            text = ""
            for sid, spec in cites:
                pages = pages_of(a.dir, sid)
                if sid not in idx:
                    bad.append(f"line {k}: {sid} is not a saved source")
                text += "\n".join(pages.get(p, "") for p in page_list(spec)) if spec else "\n".join(pages.values())
            flat = text.replace(",", "")
            body = re.sub(r"\b(?:FY|Q[1-4]|H[12])\s*\d*(?:[-–]\d+)?|\b(?:19|20)\d\d(?:[-–]\d{2,4})?\b|\b\d{1,2}/\d{1,2}\b|\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b", " ", CITE.sub("", cell))
            for num in re.findall(r"\d[\d,]*(?:\.\d+)?", body):
                v = num.replace(",", "").rstrip(".")
                if "." in v or len(v) > 2:
                    scaled = {f"{float(v) * k:.{d}f}" for k in (10, 100) for d in (0, 1, 2)}
                    approx = any(round(float(x) / k, len(v.split(".")[1]) if "." in v else 0) == float(v)
                                 for k in (10, 100) for x in re.findall(r"\d+(?:\.\d+)?", flat))
                    if approx or any(x in flat for x in scaled):
                        continue
                if len(v) > 1 and not re.search(rf"(?<![\d.]){re.escape(v)}(?![\d]|\.\d)", flat):
                    warn.append(f"line {k}: {num} is not on the cited page(s)")
    print(f"{ok} quotes verified, {len(bad)} failures, {len(warn)} number warnings")
    for b in bad:
        print("FAIL", b)
    for w in warn:
        print("WARN", w)
    sys.exit(1 if bad else 0)


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sub = p.add_subparsers(dest="cmd", required=True)
c = sub.add_parser("listed"); c.add_argument("name"); c.add_argument("--limit", type=int, default=6)
c = sub.add_parser("peers"); c.add_argument("path", nargs="?")
c = sub.add_parser("links"); c.add_argument("url"); c.add_argument("--match", default=".")
c = sub.add_parser("fetch"); c.add_argument("url"); c.add_argument("--title", required=True); c.add_argument("--dir", required=True)
c = sub.add_parser("reviews"); c.add_argument("name"); c.add_argument("--play"); c.add_argument("--ios"); c.add_argument("--country", default="in"); c.add_argument("--months", type=int, default=24); c.add_argument("--count", type=int, default=600, help="newest reviews per star rating"); c.add_argument("--dir")
c = sub.add_parser("scan"); c.add_argument("--dir", required=True); c.add_argument("--source"); c.add_argument("--top", type=int)
c = sub.add_parser("find"); c.add_argument("regex"); c.add_argument("--dir", required=True); c.add_argument("--source"); c.add_argument("--context", type=int, default=150)
c = sub.add_parser("page"); c.add_argument("source"); c.add_argument("number", help="12 or 12-15"); c.add_argument("--dir", required=True)
c = sub.add_parser("check"); c.add_argument("brief"); c.add_argument("--dir", required=True)
a = p.parse_args()
if a.cmd == "reviews" and (a.play or a.ios) and not a.dir:
    p.error("reviews needs --dir")
globals()[f"cmd_{a.cmd}"](a)
