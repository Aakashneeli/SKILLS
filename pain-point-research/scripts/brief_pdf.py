#!/usr/bin/env -S uv run -q --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["weasyprint==70.0", "markdown-it-py>=3,<5", "pymupdf>=1.24,<2"]
# ///
"""Render ordered company Markdown files into a bookmarked PDF."""
import argparse
from datetime import date
from html import escape
from pathlib import Path

import pymupdf
from markdown_it import MarkdownIt
from weasyprint import HTML

CSS = """
@page {
  size: A4; margin: 23mm 18mm 20mm;
  @top-left {content:"WORKSMITH    /    COMPANY RESEARCH"; color:#00695f;
    font: bold 9pt sans-serif; letter-spacing:1pt}
  @top-right {content:REPORT_DATE; font:9pt sans-serif}
  @bottom-left {content:string(company); color:#475968; font:9pt sans-serif}
  @bottom-right {content:"INTERNAL     /     COMPANY PAGE " counter(page) " of " counter(pages);
    color:#475968; font:8pt sans-serif}
}
body {font:11pt/1.43 'DejaVu Sans',sans-serif; color:#21354a; margin:0;
      border-top:3pt solid #00786b; overflow-wrap:anywhere}
h1 {string-set:company content(); font-size:25pt; line-height:1.15; margin:13pt 0 7pt}
h1+p {font-size:12pt; color:#355267; margin-bottom:16pt}
h2 {font-size:15pt; line-height:1.2; margin:16pt 0 7pt;
    border-top:1px solid #c4d5d9; padding-top:10pt}
h2.critical {color:#923b22}
h3 {font-size:12pt}
p,ul {margin:5pt 0; orphans:2; widows:2}
ul {padding-left:16pt}
li {margin-bottom:3pt}
a {color:#00665d; text-decoration:underline}
strong {color:#163953}
p.label {break-after:avoid; margin-top:9pt}
p.solution {background:#e7f5f1; padding:5pt 8pt; border-left:2pt solid #00786b}
h1,h2,h3 {break-after:avoid}
li,section {break-inside:avoid}
"""
COMPACT = """
body {font-size:10pt; line-height:1.32}
h1 {font-size:22pt} h1+p {font-size:11pt; margin-bottom:8pt}
h2 {font-size:13pt; margin:10pt 0 5pt; padding-top:7pt}
p,ul {margin:3pt 0} p.label {margin-top:6pt}
"""


def render(path):
    source = path.read_text(encoding="utf-8-sig").strip()
    md = MarkdownIt("commonmark", {"html": False}).disable("image")
    tokens = md.parse(source)
    if not source.startswith("# ") or sum(t.type == "heading_open" and t.tag == "h1"
                                         for t in tokens) != 1 or len(tokens) <= 3:
        raise ValueError(f"{path}: expected one company title followed by content")
    title = source.splitlines()[0][2:].strip()
    for i, token in enumerate(tokens):
        if token.type not in ("paragraph_open", "heading_open"):
            continue
        line = tokens[i + 1].content
        if line.startswith("Business-critical"):
            token.attrSet("class", "critical")
        if line.startswith("**") and line.endswith("**"):
            token.attrSet("class", "label solution" if "Proposed solution" in line else "label")
    # Keep a problem, its source and the associated pitch together when possible.
    starts = [i for i, t in enumerate(tokens) if t.type == "heading_open" and t.tag == "h2"]
    boundaries = [0, *starts, len(tokens)]
    parts = [md.renderer.render(tokens[a:b], md.options, {})
             for a, b in zip(boundaries, boundaries[1:])]
    body = parts[0] + "".join(f"<section>{part}</section>" for part in parts[1:])
    css = CSS.replace("REPORT_DATE", date.today().strftime('"%d %b %Y"'))
    for style in (css, css + COMPACT):
        html = f"<title>{escape(title)}</title><style>{style}</style>{body}"
        doc = HTML(string=html).render()
        if len(doc.pages) == 1:
            break
    return title, pymupdf.open(stream=doc.write_pdf(), filetype="pdf")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("briefs", type=Path, nargs="+")
    args = parser.parse_args()
    if args.output.suffix.lower() != ".pdf" or args.output.resolve() in {
            p.resolve() for p in args.briefs}:
        parser.error("choose a separate .pdf output")
    if len({p.resolve() for p in args.briefs}) != len(args.briefs):
        parser.error("duplicate input path")
    result = pymupdf.open()
    toc = []
    for path in args.briefs:
        title, pages = render(path)
        with pages:
            toc.append([1, title, len(result) + 1])
            result.insert_pdf(pages)
            print(f"{title}: starts at {toc[-1][2]}, {len(pages)} page(s)")
    result.set_toc(toc)
    result.set_metadata({"title": toc[0][1] if len(toc) == 1 else "Company research",
                         "author": "Worksmith"})
    args.output.parent.mkdir(parents=True, exist_ok=True)
    result.save(args.output, garbage=4, deflate=True)


if __name__ == "__main__":
    main()
