# -*- coding: utf-8 -*-
"""Publish the portfolio site to as5827/portfolio via the GitHub API.

Uses the authenticated gh CLI. Only the files needed by the site are uploaded;
old page-N.png previews and local working folders are intentionally omitted.
"""
from pathlib import Path
import base64
import json
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(r"D:\Y\portfolio_site")
REPO = "as5827/portfolio"
BRANCH = "main"


def gh(args, payload=None):
    cmd = ["gh", "api"] + args
    p = subprocess.run(
        cmd,
        input=(json.dumps(payload).encode("utf-8") if payload is not None else None),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if p.returncode != 0:
        print("ERR", " ".join(cmd))
        print(p.stderr.decode("utf-8", "ignore")[:2000])
        sys.exit(1)
    return p.stdout.decode("utf-8", "ignore")


root_files = [
    ".nojekyll", ".gitignore", "README.md", "robots.txt",
    "index.html", "print.html", "og.html",
]
asset_files = [
    "assets/portfolio.pdf", "assets/resume.pdf", "assets/og.jpg", "assets/favicon.svg",
    "assets/page-1.webp", "assets/page-2.webp", "assets/page-3.webp", "assets/page-4.webp",
    "assets/fonts/zc-serif.woff2",
]
tool_files = [
    "tools/build_assets.py", "tools/build_font.py", "tools/render_print.js",
    "tools/render_og.js", "tools/shot_site.js", "tools/verify_site.js",
    "tools/verify_ai.js", "tools/deploy_site.py",
]
files = root_files + asset_files + tool_files
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "assets" / "shots").glob("*.webp"))
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "assets" / "print").glob("*.jpg"))

missing = [f for f in files if not (ROOT / f).exists()]
if missing:
    print("MISSING", missing)
    sys.exit(1)

ref = json.loads(gh([f"repos/{REPO}/git/ref/heads/{BRANCH}"]))["object"]["sha"]
print("parent", ref[:8], "files", len(files))

tree = []
total = 0
for rel in files:
    data = (ROOT / rel).read_bytes()
    total += len(data)
    out = gh(
        ["--method", "POST", f"repos/{REPO}/git/blobs", "--input", "-"],
        {"content": base64.b64encode(data).decode("ascii"), "encoding": "base64"},
    )
    sha = json.loads(out)["sha"]
    tree.append({"path": rel, "mode": "100644", "type": "blob", "sha": sha})
    print(f"  {rel:42s} {len(data)/1024:8.1f} KB")

out = gh(
    ["--method", "POST", f"repos/{REPO}/git/trees", "--input", "-"],
    {"tree": tree},
)
tree_sha = json.loads(out)["sha"]
print("tree", tree_sha[:8], "total", round(total / 1024 / 1024, 2), "MB")

message = "Redesign portfolio site: AI collaboration scrollytelling, project modals, new 4-page PDF"
out = gh(
    ["--method", "POST", f"repos/{REPO}/git/commits", "--input", "-"],
    {"message": message, "tree": tree_sha, "parents": [ref]},
)
commit = json.loads(out)["sha"]
print("commit", commit[:8])

gh(
    ["--method", "PATCH", f"repos/{REPO}/git/refs/heads/{BRANCH}", "--input", "-"],
    {"sha": commit},
)
print("ref updated")
