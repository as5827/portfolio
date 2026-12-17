# -*- coding: utf-8 -*-
"""Subset the heavy display serif to the characters used by the site/PDF."""
from pathlib import Path
import sys
import re

ROOT = Path(r"D:\Y\portfolio_site")
sys.path.insert(0, str(ROOT / ".pyfont"))
from fontTools.ttLib import TTFont
from fontTools import subset

SRC = Path(r"C:\Windows\Fonts\Source Han Serif SC Heavy (TrueType).ttf")
OUT = ROOT / "assets" / "fonts" / "zc-serif.woff2"
OUT.parent.mkdir(parents=True, exist_ok=True)

sources = [ROOT / "index.html", ROOT / "print.html", ROOT / "og.html"]
chars = set()
for p in sources:
    if p.exists():
        text = p.read_text(encoding="utf-8")
        # strip style/script blocks is not necessary; extra glyphs are harmless
        chars.update(text)
# always include basic printable ASCII and common punctuation
chars.update(chr(c) for c in range(0x20, 0x7F))
chars.update("，。；：！？、（）《》【】「」『』—…·×÷→←↑↓↗↘✦●○≥≤±％￥")

text = "".join(sorted(c for c in chars if ord(c) >= 0x20 and c not in "\ufeff"))
(ROOT / "tools" / "font-chars.txt").write_text(text, encoding="utf-8")

font = TTFont(str(SRC))
options = subset.Options()
options.flavor = "woff2"
options.layout_features = ["*"]
options.name_IDs = ["*"]
options.notdef_outline = True
options.recommended_glyphs = True
subsetter = subset.Subsetter(options=options)
subsetter.populate(text=text)
subsetter.subset(font)
font.flavor = "woff2"
font.save(str(OUT))
print("glyphs requested:", len(set(text)), "file:", OUT.stat().st_size // 1024, "KB")
