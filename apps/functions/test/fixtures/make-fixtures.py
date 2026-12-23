"""Builds the test fixtures of apps/functions from the exports of the corpus: 12 articles, their nodes, their communities.

Usage: python -I make-fixtures.py <folder of command.json and nodes.json> <mva-documents> <apps/functions/test/fixtures>
(command.json: publish_site.py --json; nodes.json: sync_rag.py --all --json).
"""
import json, sys
from pathlib import Path

scratch, corpus, target = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
sys.path.insert(0, str(corpus / "scripts"))
import os; os.chdir(corpus)
from community_model import load_reports, to_payload

CODES = ["buee-voiture", "camping-sauvage", "chaussettes-pare-soleil", "choisir-glaciere", "dormir-sous-la-pluie",
         "douche-voiture-amenagee", "installer-occultants", "rideau-separation", "se-chauffer-en-hiver",
         "toilettes-voiture-amenagee", "premiere-nuit-en-voiture", "gestion-eau"]
command = json.loads((scratch / "command.json").read_text(encoding="utf-8"))
command["articles"] = [a for a in command["articles"] if a["code"] in CODES]
for article in command["articles"]:
    article["related"] = [code for code in article["related"] if code in CODES]
    # Links and product sheets outside the fixtures become plain text and null, so that the publication stays valid
    # (PUB-05).
    import re
    for chapter in article["chapters"]:
        chapter["content"] = re.sub(r"\[([^\]]+)\]\(/([a-z0-9-]+)\)", lambda m: m.group(0) if m.group(2) in CODES else m.group(1), chapter["content"])
        for block in chapter["blocks"]:
            if block["type"] == "product" and block["sheet"] not in CODES:
                block["sheet"] = None
used = {a["category"] for a in command["articles"]}
command["categories"] = [c for c in command["categories"] if c["code"] in used]
nodes = json.loads((scratch / "nodes.json").read_text(encoding="utf-8"))
by_code = {n["code"]: n for n in nodes}
selected = set(CODES)
for code in CODES:
    selected |= {e["target"] for e in by_code[code]["edges"] if e["target"] in by_code and by_code[e["target"]]["type"] == "product"}
fixture_nodes = [by_code[c] for c in sorted(selected)]
reports, _ = load_reports()
payloads = [to_payload(r) for r in reports]
fixture_communities = [p for p in payloads if p["level"] == 0 and set(p["nodeCodes"]) & set(CODES)]
for p in fixture_communities:
    p["parentId"] = None
(target / "articles.json").write_text(json.dumps(command, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(target / "nodes.json").write_text(json.dumps(fixture_nodes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(target / "communities.json").write_text(json.dumps({"communities": fixture_communities}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(len(command["articles"]), "articles", len(fixture_nodes), "nodes", len(fixture_communities), "communities")
