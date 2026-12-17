# -*- coding: utf-8 -*-
"""Build optimized web assets for the portfolio site.

Sources are the real screenshots already on disk (and mirrored on GitHub).
Outputs go to assets/shots/*.webp.
"""
from pathlib import Path
from PIL import Image
import json
import sys

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(r"D:\Y\portfolio_site")
OUT = ROOT / "assets" / "shots"
OUT.mkdir(parents=True, exist_ok=True)

# name: (source path, max width, crop box (left, top, right, bottom) or None)
ITEMS = {
    # ---- 一城一味 v0.5 ----
    "ycyw-home": (r"D:\Y\ycyw-ui-refresh-shots\01-home.png", 760, None),
    "ycyw-overview": (r"D:\Y\ycyw-ui-refresh-shots\00-overview.png", 1100, None),
    "ycyw-ask": (r"D:\Y\ycyw-mp\shots\run-current\14-ask-answer.png", 750, None),
    "ycyw-offscope": (r"D:\Y\ycyw-mp\shots\run-current\15-ask-offscope.png", 750, None),
    "ycyw-city": (r"D:\Y\ycyw-mp\shots\run-current\02-city.png", 750, None),
    "ycyw-about": (r"D:\Y\ycyw-ui-refresh-shots\05-about.png", 780, None),
    "ycyw-community": (r"D:\Y\ycyw-ui-refresh-shots\02-community.png", 780, None),
    "ycyw-user": (r"D:\Y\ycyw-mp\shots\run-current\05-user.png", 750, None),
    # ---- 低卡轻食 ----
    "dika-menu": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\menu.png", 430, None),
    "dika-plan": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\plan.png", 430, None),
    "dika-admin": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\admin-orders.png", 1100, None),
    "dika-tracking": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\tracking.png", 430, None),
    "dika-nl": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\nl-order.png", 430, None),
    # ---- AI 协作对话（裁掉左侧个人会话栏） ----
    "dika-rule": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\dialogs\01-规则调研与赛项确认.png", 1240, (420, 140, 1660, 790)),
    "dika-score": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\dialogs\02-评分维度与扣分项.png", 1240, (420, 140, 1660, 730)),
    "dika-calc": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\dialogs\04-推荐引擎手算核对.png", 1240, (420, 140, 1660, 700)),
    "dika-repo": (r"D:\DarkRoom\dika-light-meal\docs\screenshots\dialogs\06-仓库状态核验.png", 1240, (430, 140, 1941, 1010)),
    # ---- MirrorOS ----
    "mirror-chat": (r"D:\Y\mirror\docs\chat.png", 800, (20, 420, 840, 1620)),
    "mirror-dashboard": (r"D:\Y\mirror\docs\dashboard.png", 800, (0, 0, 860, 1480)),
    "mirror-decision": (r"D:\Y\mirror\_shots_preview\08-decision-detail.png", 800, None),
    # ---- 个人照片 ----
    "portrait": (r"D:\Y\resume_task\portrait.jpg", 600, None),
    # ---- 抖音电商用户分层 ----
    "douyin-segments": (r"D:\Y\douyin-ecommerce-user-analysis\assets\charts\09_customer_segments.png", 1000, None),
    "douyin-lifecycle": (r"D:\Y\douyin-ecommerce-user-analysis\assets\charts\10_lifecycle_donut.png", 900, None),
    "douyin-age": (r"D:\Y\douyin-ecommerce-user-analysis\assets\charts\01_age_distribution.png", 900, None),
    "douyin-frequency": (r"D:\Y\douyin-ecommerce-user-analysis\assets\charts\08_frequency_spending.png", 900, None),
    # ---- 抖音短视频 / 活动拍摄 视频帧 ----
    "video-1": (r"D:\Y\resume_task\frames\00029.jpg", 1500, None),
    "video-2": (r"D:\Y\resume_task\frames\0914.jpg", 1500, None),
}

manifest = {}
for name, (src, maxw, crop) in ITEMS.items():
    p = Path(src)
    if not p.exists():
        print("MISSING", name, src)
        continue
    im = Image.open(p)
    if crop:
        im = im.crop(crop)
    im = im.convert("RGB")
    if im.width > maxw:
        h = round(im.height * maxw / im.width)
        im = im.resize((maxw, h), Image.LANCZOS)
    dst = OUT / f"{name}.webp"
    im.save(dst, "WEBP", quality=82, method=6)
    manifest[name] = {"file": f"assets/shots/{name}.webp", "width": im.width, "height": im.height, "bytes": dst.stat().st_size}
    print(f"{name:20s} {im.width}x{im.height}  {dst.stat().st_size/1024:6.1f} KB")

(ROOT / "tools" / "asset_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
print("total", round(sum(v["bytes"] for v in manifest.values()) / 1024), "KB")
