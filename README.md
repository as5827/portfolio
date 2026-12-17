# 张晨 · AI 产品运营作品集

公开链接：**https://as5827.github.io/portfolio/**

- 作品集 PDF：https://as5827.github.io/portfolio/assets/portfolio.pdf
- 简历 PDF：https://as5827.github.io/portfolio/assets/resume.pdf
- 源码仓库：https://github.com/as5827/portfolio

## 这一版

- 单页交互网站：开场、滚动叙事、AI 协作现场、项目弹层、作品集 PDF 预览。
- 无外部依赖：不加载 CDN、不引入前端框架；字体已做子集化并随站点发布。
- 移动端适配；`prefers-reduced-motion` 下关闭主要动效。
- 页面设置 `noindex,nofollow`，并增加 `robots.txt`，不希望被搜索引擎收录。
- 作品集 PDF 重排为 4 页：封面 / 内容运营 / AI 协作实录 / AI 项目 + 联系。

## 页面结构

| 区域 | 内容 |
| --- | --- |
| 开场 / 首屏 | 姓名、定位、关键数字、项目预览卡 |
| 00 关于 | 个人介绍、经历、工具 |
| 01 内容运营 | 微信公众号推文节选、工作流程、抖音短视频帧 |
| 02 AI 协作实录 | 4 个真实协作现场（规则 / 计算 / 边界 / 证据）+ 协作方法 |
| 03 AI 内容与数据项目 | 一城一味、低卡轻食、抖音电商用户分层、MirrorOS |
| 04 岗位匹配 | 内容生产 / 校园增长 / 用户洞察 / AI 工具 |
| 05 完整作品集 | 4 页 PDF 预览、下载简历 |
| 联系 | 电话、邮箱、GitHub、到岗时间 |

## 文件

- `index.html`：交互网站
- `assets/portfolio.pdf`：4 页作品集 PDF（由 `print.html` 生成）
- `assets/page-1.webp` … `page-4.webp`：PDF 页面预览
- `assets/resume.pdf`：AI 产品运营实习生定向简历
- `assets/shots/*.webp`：项目截图与视频帧
- `assets/print/*.jpg`：PDF 使用的压缩图
- `assets/fonts/zc-serif.woff2`：站内标题字体子集
- `assets/og.jpg`：社交分享图
- `assets/favicon.svg`：站点图标
- `print.html`：作品集 PDF 源文件
- `og.html`：社交分享图源文件
- `tools/`：素材压缩、字体子集、PDF/预览图渲染、截图与自查脚本
- `.nojekyll`、`robots.txt`：GitHub Pages 配置

## 截图来源

- 一城一味 v0.5：`yicheng-yiwei-miniprogram` 当前 GitHub 版本（6 个主包 + 18 个分包）与本地运行截图。
- 低卡轻食：`dika-light-meal-miniprogram` 仓库截图（演示数据）。
- MirrorOS：`mirror-os` 仓库与本地运行的界面截图。
- 抖音电商用户分层：`douyin-ecommerce-user-analysis` 仓库图表。
- 公众号推文：节选自己确认参与的学院公众号推文《返校集结号吹响啦！新学期等你归来～》，按原文重排为阅读卡片，不是伪造截图。
- 抖音短视频：作品集 docx 中使用的真实视频帧。
- AI 协作对话：传智杯项目的真实对话截图，裁掉左侧个人会话栏后使用。

## 本地预览

```powershell
cd D:\Y\portfolio_site
python -m http.server 8791 --bind 127.0.0.1
# 打开 http://127.0.0.1:8791/index.html
```

## 重新生成

> 需要本机 Python + Pillow、Playwright（当前脚本引用 `D:/Y/birthday/site/node_modules/playwright`，使用 Edge 浏览器）。路径不同时改脚本里的路径。

```powershell
# 1) 压缩截图
python tools\build_assets.py

# 2) 子集化标题字体（需要 fonttools + brotli，路径见 .pyfont）
python tools\build_font.py

# 3) 重新排版 4 页作品集 PDF，并生成 page-N.png 预览
node tools\render_print.js

# 4) 把 page-N.png 转成 webp（或用你自己的方式）
python -c "from PIL import Image; from pathlib import Path; root=Path('assets'); [Image.open(root/f'page-{i}.png').convert('RGB').save(root/f'page-{i}.webp','WEBP',quality=86,method=6) for i in range(1,5)]"

# 5) 生成社交分享图
node tools\render_og.js

# 6) 自查（需先启动本地服务器）
node tools\verify_site.js
```

## 更新方式

改完 `index.html` / `print.html` / 素材后，提交并推送到 `main`；GitHub Pages 会自动重新构建。

```bash
git add .
git commit -m "update portfolio"
git push
```

## 边界

- 抖音电商分析为 **500 条模拟数据**，不是真实抖音用户；明确标注在页面、PDF 与 README。
- 低卡轻食项目为传智杯参赛作品，本地跑通、尚未公网上线（小程序主体与支付资质未办理）。
- MirrorOS 为个人自用工具，不是心理治疗或医疗建议。
- 简历、联系方式如不想公开，可在 GitHub 仓库中改为仅内链或不放。
